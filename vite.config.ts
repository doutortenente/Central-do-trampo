// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // O padrão do template é Cloudflare Workers, onde o driver do MongoDB não roda
  // (precisa de socket TCP do Node). NITRO_PRESET escolhe o alvo:
  //   vercel  -> Vercel        node-server -> qualquer VPS/Docker
  //   netlify -> Netlify       (vazio)     -> detecta sozinho, abaixo
  //
  // Sem detecção, o build na Vercel caía no preset `node-server`, que escreve
  // em `.output/` — e a Vercel procura `.vercel/output` ou `dist`, não acha
  // nenhum dos dois e o deploy morre com "No Output Directory named dist".
  // A própria Vercel exporta VERCEL=1 durante o build; NETLIFY faz o mesmo.
  nitro: {
    preset:
      process.env.NITRO_PRESET ||
      (process.env.VERCEL ? "vercel" : process.env.NETLIFY ? "netlify" : "node-server"),
  },
});
