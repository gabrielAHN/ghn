import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

// Every page is written out at build time, so the host only serves files.
export default defineConfig({
  plugins: [solidStart(), nitro()],
  nitro: {
    preset: "static",
    prerender: { routes: ["/", "/404.html"], crawlLinks: false },
  },
} as Parameters<typeof defineConfig>[0]);
