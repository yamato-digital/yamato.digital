import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  getPageDocument,
  markdownPathForPage,
  pagePathFromRequestPath,
  SITE_URL,
} from "@/lib/agent-content";
import { getPostRedirect } from "@/lib/blog";

const MARKDOWN_TYPE = "text/markdown; charset=utf-8";
const TEXT_TYPE = "text/plain; charset=utf-8";

function acceptList(request: Request): string {
  return (request.headers.get("accept") ?? "").toLowerCase();
}

export function prefersMarkdown(request: Request): boolean {
  const accept = acceptList(request);
  const markdownIndex = accept.indexOf("text/markdown");
  if (markdownIndex === -1) return false;
  const htmlIndex = accept.indexOf("text/html");
  if (htmlIndex === -1) return true;
  return markdownIndex < htmlIndex;
}

function prefersJson(request: Request): boolean {
  const accept = acceptList(request);
  const jsonIndex = accept.indexOf("application/json");
  if (jsonIndex === -1) return false;
  const htmlIndex = accept.indexOf("text/html");
  if (htmlIndex === -1) return true;
  return jsonIndex < htmlIndex;
}

/**
 * Las URLs de página devuelven HTML o Markdown según la cabecera Accept. Sin
 * `Vary: Accept`, la caché de Vercel guarda la primera versión que ve y se la da a
 * todos: un agente pedía la portada en Markdown y los navegadores recibían Markdown.
 */
function withVaryAccept(headers: Headers): void {
  const vary = headers.get("Vary");
  if (!vary) headers.set("Vary", "Accept");
  else if (!/(^|,)\s*(accept|\*)\s*(,|$)/i.test(vary)) headers.set("Vary", `${vary}, Accept`);
}

function tokenCount(text: string): string {
  return String(text.trim().split(/\s+/).filter(Boolean).length);
}

function withDiscoveryLink(headers: Headers, pagePath: string): void {
  const existing = headers.get("Link") ?? "";
  if (existing.includes("/llms.txt")) return;
  const mdPath = markdownPathForPage(pagePath);
  const links = [
    `</llms.txt>; rel="describedby"; type="text/plain"`,
    `</sitemap.xml>; rel="sitemap"`,
    `<${mdPath}>; rel="alternate"; type="text/markdown"`,
  ];
  headers.set("Link", existing ? `${existing}, ${links.join(", ")}` : links.join(", "));
}

function textResponse(
  body: string,
  contentType: string,
  pagePath: string,
  extraHeaders?: HeadersInit,
): Response {
  const headers = new Headers(extraHeaders);
  headers.set("Content-Type", contentType);
  headers.set("Cache-Control", "public, max-age=3600");
  if (contentType.startsWith("text/markdown")) {
    headers.set("x-markdown-tokens", tokenCount(body));
  }
  withDiscoveryLink(headers, pagePath);
  withVaryAccept(headers);
  return new Response(body, { status: 200, headers });
}

function markdownForPath(pathname: string, origin: string): Response | null {
  const pagePath = pagePathFromRequestPath(pathname);
  if (!pagePath) return null;
  if (pagePath.startsWith("/blog/")) {
    const target = getPostRedirect(pagePath.slice("/blog/".length));
    if (target) return Response.redirect(new URL(markdownPathForPage(target), origin).toString(), 301);
  }
  const doc = getPageDocument(pagePath);
  if (!doc) return null;
  // La versión Markdown es para agentes; la canónica es la página HTML. Sin esto,
  // Google puede tratar /blog/x/index.md y /blog/x.md como duplicados del post.
  const canonical = pagePath === "/" ? SITE_URL : `${SITE_URL}${pagePath}`;
  return textResponse(doc.markdown, MARKDOWN_TYPE, pagePath, {
    Link: `<${canonical}>; rel="canonical"`,
  });
}

/**
 * Cuerpo del 404 para agentes que piden Markdown: explica el error y les da por
 * dónde seguir (llms.txt, sitemap, portada) en vez de un "Not found" a secas.
 */
export function notFoundMarkdown(pathname: string): string {
  // La ruta va entre backticks: se quitan los que traiga para no romper el Markdown.
  const shown = pathname.replace(/`/g, "").slice(0, 200);
  return `# 404: página no encontrada

La URL \`${shown}\` no existe en yamato.digital. Puede que se haya movido o que nunca existiera.

Por dónde seguir:

- [llms.txt](${SITE_URL}/llms.txt): índice del sitio para agentes, con todas las páginas en Markdown.
- [Sitemap](${SITE_URL}/sitemap.xml): todas las URLs públicas.
- [Portada](${SITE_URL}/index.md): qué es YAMATO, en Markdown.
- [Contacto](${SITE_URL}/contacto/index.md): si buscabas algo concreto, escríbenos a hola@yamato.digital.
`;
}

/**
 * Serve agent-facing documents before SSR.
 * Also returns a clean 404 for unknown /.well-known/* so Accept: application/json
 * does not fall through the HTML renderer and 500.
 */
export function handleAgentRequest(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const url = new URL(request.url);
  const pathname = url.pathname;

  if (pathname === "/llms.txt") {
    return textResponse(buildLlmsTxt(), TEXT_TYPE, "/");
  }
  if (pathname === "/llms-full.txt") {
    return textResponse(buildLlmsFullTxt(), TEXT_TYPE, "/");
  }

  const isMarkdownPath = pathname.endsWith(".md");
  if (isMarkdownPath || prefersMarkdown(request)) {
    const md = markdownForPath(pathname, url.origin);
    if (md) return md;
    const body = notFoundMarkdown(pathname);
    return new Response(request.method === "HEAD" ? null : body, {
      status: 404,
      headers: {
        "Content-Type": MARKDOWN_TYPE,
        "Cache-Control": "no-store",
        "x-markdown-tokens": tokenCount(body),
        Link: `</llms.txt>; rel="describedby"; type="text/plain", </sitemap.xml>; rel="sitemap"`,
        Vary: "Accept",
      },
    });
  }

  if (pathname.startsWith("/.well-known/")) {
    if (prefersJson(request)) {
      return new Response(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }
    return new Response("Not found\n", {
      status: 404,
      headers: { "Content-Type": TEXT_TYPE },
    });
  }

  return null;
}

export function withDiscoveryHeaders(request: Request, response: Response): Response {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) return response;

  const pagePath = pagePathFromRequestPath(new URL(request.url).pathname) ?? "/";
  const headers = new Headers(response.headers);
  withDiscoveryLink(headers, pagePath);
  withVaryAccept(headers);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
