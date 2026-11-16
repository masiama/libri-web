import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      tailwindcss(),
      tanstackRouter({ target: "react", autoCodeSplitting: true }),
      viteReact(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png"],
        manifest: {
          name: "Libri",
          short_name: "Libri",
          description: "Scan a book and see if you already own it.",
          display: "standalone",
          id: "/",
          start_url: "/",
          scope: "/",
          background_color: "#14111C",
          theme_color: "#14111C",
          icons: [
            { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
            { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
            {
              src: "maskable-icon-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: { navigateFallbackDenylist: [/^\/api\//] },
        devOptions: { enabled: true },
        pwaAssets: { config: true, injectThemeColor: false },
      }),
      {
        // The assets plugin links its source image (icon.svg, with the books) as a tab icon.
        // The tab keeps the simpler dino from favicon.svg.
        name: "tab-icon",
        enforce: "post",
        transformIndexHtml: {
          order: "post",
          handler: (html: string) =>
            html.replace(/<link rel="icon" href="\/icon\.svg"[^>]*>\s*/, ""),
        },
      },
    ],
    server: {
      port: 3001,
      open: true,
      allowedHosts: [".ts.net"],
      proxy: {
        "/api/v1": {
          target: env.VITE_API_BASE,
          changeOrigin: true,
        },
      },
    },
    preview: {
      port: 3001,
      open: true,
      allowedHosts: [".ts.net"],
    },
  };
});
