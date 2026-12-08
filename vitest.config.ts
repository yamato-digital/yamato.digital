import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Config propia para tests: solo resuelve el alias "@/"; no carga TanStack Start ni Nitro.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
