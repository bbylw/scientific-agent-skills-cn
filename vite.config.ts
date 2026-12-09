import { defineConfig, type PluginOption } from "vite-plus";
import tailwindcss from "@tailwindcss/vite";
import { ssgPlugin } from "./src/ssg";
import { BASE } from "./src/lib/site";

export default defineConfig({
  base: BASE,
  plugins: [ssgPlugin(), tailwindcss()] as unknown as PluginOption[],
  build: {
    target: "es2022",
    cssTarget: "chrome110",
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 900,
  },
  server: {
    port: 5173,
    host: true,
  },
});
