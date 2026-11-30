// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import csp from "./integrations/csp.mjs";

export default defineConfig({
  site: "https://robertmaye.co.uk",
  output: "static",
  integrations: [csp()],
  vite: {
    plugins: [tailwindcss()],
  },
});
