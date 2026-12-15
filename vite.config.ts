import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig({
  // img-auto-parallax carga sus modelos/wasm por URL relativa: Vite no debe pre-empaquetarlo.
  optimizeDeps: { exclude: ["img-auto-parallax", "onnxruntime-web"] },
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    // Redirige la entrada SSR de TanStack Start a src/server.ts (nuestro wrapper de errores).
    tanstackStart({ server: { entry: "server" } }),
    // Nitro detecta Vercel en el build y usa su preset.
    nitro(),
    viteReact(),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-query"],
  },
});
