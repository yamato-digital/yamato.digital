import { describe, expect, it } from "vitest";
import { handleAgentRequest, notFoundMarkdown } from "@/lib/agent-request";
import { buildLlmsTxt } from "@/lib/agent-content";

const BASE = "https://yamato.digital";
const md = (path: string, method = "GET") =>
  new Request(`${BASE}${path}`, { method, headers: { Accept: "text/markdown" } });

describe("404 en Markdown", () => {
  it("devuelve 404 con un cuerpo Markdown que explica el error y enlaza llms.txt y el sitemap", async () => {
    const res = handleAgentRequest(md("/__ora-404-probe-qct27q9b"));
    expect(res).not.toBeNull();
    expect(res!.status).toBe(404);
    expect(res!.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(res!.headers.get("vary")).toContain("Accept");
    const body = await res!.text();
    expect(body.length).toBeGreaterThanOrEqual(20);
    expect(body).toContain("404");
    expect(body).toContain("/__ora-404-probe-qct27q9b");
    expect(body).toContain("](https://yamato.digital/llms.txt)");
    expect(body).toContain("](https://yamato.digital/sitemap.xml)");
  });

  it("también para rutas .md que no existen", async () => {
    const res = handleAgentRequest(new Request(`${BASE}/no-existe/index.md`));
    expect(res!.status).toBe(404);
    expect(await res!.text()).toContain("llms.txt");
  });

  it("HEAD no lleva cuerpo", async () => {
    const res = handleAgentRequest(md("/no-existe", "HEAD"));
    expect(res!.status).toBe(404);
    expect(await res!.text()).toBe("");
  });

  it("no rompe el Markdown con backticks en la ruta", () => {
    expect(notFoundMarkdown("/a`b")).toContain("`/ab`");
  });

  it("las páginas que sí existen siguen dando 200", () => {
    expect(handleAgentRequest(md("/contacto"))!.status).toBe(200);
  });
});

describe("política de privacidad en Markdown", () => {
  it("se sirve con Accept: text/markdown y en /index.md, con más de 500 caracteres", async () => {
    for (const req of [
      md("/politica-privacidad"),
      new Request(`${BASE}/politica-privacidad/index.md`),
    ]) {
      const res = handleAgentRequest(req);
      expect(res!.status).toBe(200);
      expect(res!.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
      const body = await res!.text();
      expect(body.length).toBeGreaterThan(500);
      expect(body).toContain("# Política de privacidad");
    }
  });
});

describe("llms.txt", () => {
  const txt = buildLlmsTxt();
  it("sigue el formato: H1, resumen en cita y secciones H2 con listas de enlaces", () => {
    expect(txt.startsWith("# YAMATO\n\n> ")).toBe(true);
    expect(txt).toMatch(/^## Pages$/m);
  });
  it("enlaza la política de privacidad y la documentación MCP", () => {
    expect(txt).toContain("(https://yamato.digital/politica-privacidad/index.md)");
    expect(txt).toContain("[Servidor MCP de YAMATO](https://yamato.digital/mcp/index.md)");
  });
});
