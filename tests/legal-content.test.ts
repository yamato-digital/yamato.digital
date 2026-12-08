import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PRIVACY_MARKDOWN } from "@/lib/legal-content";

// La política existe dos veces (TSX para la web, Markdown para agentes). Este test
// avisa si una cambia y la otra no.
const tsx = readFileSync(new URL("../src/routes/politica-privacidad.tsx", import.meta.url), "utf8");
const strip = (s: string) => s.replace(/\s+/g, " ").trim();

describe("política de privacidad: TSX y Markdown", () => {
  it("tienen los mismos apartados", () => {
    const tsxHeadings = [...tsx.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => strip(m[1]));
    const mdHeadings = [...PRIVACY_MARKDOWN.matchAll(/^## (.+)$/gm)].map((m) => strip(m[1]));
    expect(tsxHeadings.length).toBeGreaterThan(0);
    expect(mdHeadings).toEqual(tsxHeadings);
  });

  it("nombran los mismos encargados del tratamiento", () => {
    const tsxProcessors = [...tsx.matchAll(/<strong>([^<]+)<\/strong>:/g)].map((m) => strip(m[1]));
    for (const name of tsxProcessors) expect(PRIVACY_MARKDOWN).toContain(`**${name}**`);
  });

  it("tienen las mismas filas en la tabla de tratamientos", () => {
    const firstCells = [...tsx.matchAll(/<tr>\s*<td>([^<]+)<\/td>/g)].map((m) => strip(m[1]));
    expect(firstCells.length).toBe(5);
    for (const cell of firstCells) expect(PRIVACY_MARKDOWN).toContain(`| ${cell} |`);
  });
});
