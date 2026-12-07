// @lovable.dev/vite-tanstack-config already includes the core plugin stack.
// Only GOJO AI's installable offline shell is added here.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      VitePWA({
        strategies: "generateSW",
        registerType: "autoUpdate",
        injectRegister: null,
        devOptions: { enabled: false },
        outDir: "dist/client",
        filename: "sw.js",
        manifest: false,
        includeAssets: ["favicon.png", "icons/gojo-192.png", "icons/gojo-512.png"],
        workbox: {
          navigateFallback: null,
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              urlPattern: ({ request, url }) =>
                request.mode === "navigate" &&
                url.origin === new URL(request.url).origin &&
                !url.pathname.startsWith("/~oauth") &&
                !url.pathname.startsWith("/api"),
              handler: "NetworkFirst",
              options: {},
            },
            {
              urlPattern: ({ request, url }) =>
                url.origin === new URL(request.url).origin &&
                request.destination !== "document" &&
                /\/(assets|icons)\//.test(url.pathname),
              handler: "CacheFirst",
              options: {
                cacheName: "gojo-static-assets",
                expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
          ],
        },
      }),
    ],
  },
});