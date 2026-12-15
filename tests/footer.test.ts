import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// /mcp está en el sitemap: sin un enlace interno, Ahrefs la marca como huérfana.
describe("footer", () => {
  it("enlaza la página del servidor MCP", () => {
    const footer = readFileSync(new URL("../src/components/Footer.tsx", import.meta.url), "utf8");
    expect(footer).toContain('{ label: "Servidor MCP", to: "/mcp" }');
  });
});
