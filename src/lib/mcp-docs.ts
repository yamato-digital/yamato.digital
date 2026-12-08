// Página de documentación del servidor MCP (/mcp). La misma fuente sirve la
// página HTML (src/routes/mcp.tsx) y la versión Markdown para agentes. Las
// herramientas salen de MCP_TOOL_DEFS, así que no se desincroniza del servidor.
import { MCP_TOOL_DEFS } from "@/lib/mcp-tools";

const SITE_URL = "https://yamato.digital";
const MCP_URL = `${SITE_URL}/mcp`;

// Title ≤ 55 caracteres antes de « | YAMATO» y description de 140–155 (criterios del agente SEO).
export const MCP_DOCS_TITLE = "Servidor MCP para agentes de IA | YAMATO";
export const MCP_DOCS_H1 = "Servidor MCP de YAMATO";
export const MCP_DOCS_DESCRIPTION =
  "Conecta Claude, ChatGPT o cualquier cliente MCP a YAMATO: servicios, precio orientativo, blog y cómo reservar una llamada. Público y de solo lectura.";

function toolLine(t: (typeof MCP_TOOL_DEFS)[number]): string {
  const props = (t.inputSchema.properties ?? {}) as Record<string, { description?: string }>;
  const required = new Set((t.inputSchema.required as string[] | undefined) ?? []);
  const params = Object.entries(props)
    .map(([name, def]) => `\`${name}\`${required.has(name) ? " (obligatorio)" : ""}`)
    .join(", ");
  return `- **\`${t.name}\`** — ${t.description}${params ? ` Parámetros: ${params}.` : ""}`;
}

/** Cuerpo sin H1: la página HTML pone su propio título. */
export const MCP_DOCS_BODY = `${MCP_DOCS_DESCRIPTION}

Sin login, sin claves y sin datos privados: expone lo mismo que ya es público en yamato.digital.

## Conexión

- **Endpoint:** \`${MCP_URL}\`
- **Transporte:** Streamable HTTP, sin estado (solo \`POST\` con JSON-RPC 2.0).
- **Autenticación:** ninguna.
- **Versiones del protocolo:** 2025-11-25, 2025-06-18 y 2025-03-26.

En Claude, ChatGPT o cualquier cliente compatible, añade un conector MCP remoto con la URL \`${MCP_URL}\`.

## Herramientas

${MCP_TOOL_DEFS.map(toolLine).join("\n")}

Todas son de solo lectura: el servidor no reserva, no envía ni guarda nada.

## Descubrimiento

- [Server Card](${MCP_URL}/server-card)
- [AI Catalog](${SITE_URL}/.well-known/ai-catalog.json)
- [Agent Skills](${SITE_URL}/.well-known/agent-skills/index.json)
- [llms.txt](${SITE_URL}/llms.txt)

## Ejemplo

\`\`\`bash
curl -s ${MCP_URL} \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
\`\`\`
`;

export const MCP_DOCS_MARKDOWN = `# ${MCP_DOCS_H1}\n\n${MCP_DOCS_BODY}`;
