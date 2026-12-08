import { describe, expect, it } from "vitest";
import { handleMcpRequest } from "@/lib/mcp";
import { handleAgentRequest } from "@/lib/agent-request";
import { MCP_TOOL_DEFS } from "@/lib/mcp-tools";

const URL_MCP = "https://yamato.digital/mcp";
const get = (accept?: string) =>
  new Request(URL_MCP, { headers: accept ? { Accept: accept } : {} });

describe("GET /mcp", () => {
  // Navegadores, agentes y crawlers (Googlebot manda HTML; Bingbot y AhrefsSiteAudit,
  // */*): /mcp está en el sitemap y tiene que dar la página.
  it.each([
    "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "text/markdown",
    "*/*",
    undefined,
  ])("con Accept %s deja pasar la petición hacia la documentación", async (accept) => {
    expect(await handleMcpRequest(get(accept))).toBeNull();
  });

  // Clientes MCP: stream SSE o solo JSON.
  it.each([
    "application/json",
    "text/event-stream",
    "application/json, text/event-stream",
    "text/html, text/event-stream",
  ])("con Accept %s sigue devolviendo 405 con Vary: Accept", async (accept) => {
    const res = await handleMcpRequest(get(accept));
    expect(res!.status).toBe(405);
    expect(res!.headers.get("allow")).toBe("POST, OPTIONS");
    expect(res!.headers.get("vary")).toBe("Accept");
  });

  it("DELETE sigue devolviendo 405", async () => {
    const res = await handleMcpRequest(
      new Request(URL_MCP, { method: "DELETE", headers: { Accept: "text/html" } }),
    );
    expect(res!.status).toBe(405);
  });
});

describe("POST /mcp", () => {
  it("tools/list sigue funcionando", async () => {
    const res = await handleMcpRequest(
      new Request(URL_MCP, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      }),
    );
    expect(res!.status).toBe(200);
    const json = (await res!.json()) as { result: { tools: { name: string }[] } };
    expect(json.result.tools.map((t) => t.name)).toEqual(MCP_TOOL_DEFS.map((t) => t.name));
  });
});

describe("documentación MCP en Markdown", () => {
  it("lista el endpoint y todas las herramientas", async () => {
    const res = handleAgentRequest(new Request(URL_MCP, { headers: { Accept: "text/markdown" } }));
    expect(res!.status).toBe(200);
    const body = await res!.text();
    expect(body).toContain("# Servidor MCP de YAMATO");
    expect(body).toContain("`https://yamato.digital/mcp`");
    for (const t of MCP_TOOL_DEFS) expect(body).toContain(`\`${t.name}\``);
  });
});

describe("SEO de la página /mcp", () => {
  it("title y description dentro de los límites del agente SEO", async () => {
    const { MCP_DOCS_TITLE, MCP_DOCS_DESCRIPTION } = await import("@/lib/mcp-docs");
    expect(MCP_DOCS_TITLE.endsWith(" | YAMATO")).toBe(true);
    expect(MCP_DOCS_TITLE.replace(" | YAMATO", "").length).toBeLessThanOrEqual(55);
    expect(MCP_DOCS_DESCRIPTION.length).toBeGreaterThanOrEqual(140);
    expect(MCP_DOCS_DESCRIPTION.length).toBeLessThanOrEqual(155);
  });
});
