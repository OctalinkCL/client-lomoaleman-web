// @ts-check
import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import vercel from "@astrojs/vercel";

// https://astro.build/config
export default defineConfig({
  output: "static",
  adapter: vercel(),
  integrations: [tailwind()],
  redirects: {
    "/locales/menu-ruta-litoral": "/carta",
    // La carta antigua (PDF) ya no existe: sus direcciones llevan a la nueva
    "/menu": { status: 302, destination: "/carta" },
    "/img/menu.pdf": { status: 302, destination: "/carta" },
    "/wordpress/wp-content/uploads/2023/12/carta_colon.pdf": {
      status: 302,
      destination: "/carta?sucursal=colon",
    },
    "/wp-content/uploads/2023/12/carta_colon.pdf": {
      status: 302,
      destination: "/carta?sucursal=colon",
    },
  },
  build: {
    assets: "_astro",
    // Los estilos van dentro de cada página: se ahorra una descarga antes de pintar
    inlineStylesheets: "always",
  },
});
