import { createFileRoute } from "@tanstack/react-router";
import { marked } from "marked";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { MCP_DOCS_BODY, MCP_DOCS_DESCRIPTION, MCP_DOCS_H1, MCP_DOCS_TITLE } from "@/lib/mcp-docs";

// GET /mcp con Accept: text/html llega aquí; el resto de métodos y Accept los
// atiende el servidor MCP en src/lib/mcp.ts antes del SSR.
export const Route = createFileRoute("/mcp")({
  head: () => {
    const url = "https://yamato.digital/mcp";
    return {
      meta: [
        { title: MCP_DOCS_TITLE },
        { name: "description", content: MCP_DOCS_DESCRIPTION },
        { property: "og:title", content: MCP_DOCS_TITLE },
        { property: "og:description", content: MCP_DOCS_DESCRIPTION },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: McpDocsPage,
});

function McpDocsPage() {
  const html = marked.parse(MCP_DOCS_BODY, { async: false }) as string;

  return (
    <div className="bg-paper text-ink">
      <Nav />
      <main className="px-6 sm:px-10 lg:px-20 xl:px-28">
        <article className="mx-auto max-w-2xl pt-16 pb-24 md:pt-24 md:pb-32">
          <div className="text-xs uppercase tracking-[0.14em] text-muted-ink">
            Para agentes y desarrolladores
          </div>
          <h1 className="mt-4 font-serif text-[clamp(2rem,5vw,3.75rem)] leading-[1.05] tracking-[-0.01em]">
            {MCP_DOCS_H1}
          </h1>
          <div
            className="prose-blog mt-12 space-y-6 text-lg leading-relaxed text-ink [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-12 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:tracking-[-0.01em] [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_code]:break-all [&_code]:text-base [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-ink/5 [&_pre]:p-4 [&_pre_code]:break-normal [&_pre_code]:text-sm"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </article>
      </main>
      <Footer />
    </div>
  );
}
