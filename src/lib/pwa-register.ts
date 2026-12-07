/// <reference types="vite-plugin-pwa/client" />

import { registerSW } from "virtual:pwa-register";

function shouldRefuseRegistration(): boolean {
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  const hostname = window.location.hostname.toLowerCase();
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  if (hostname === "id-preview--f87fd28e-b9c8-4f12-b82c-2a75d4eb83f8.lovable.app") return true;
  if (hostname === "project--f87fd28e-b9c8-4f12-b82c-2a75d4eb83f8-dev.lovable.app") return true;
  if (["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"].some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) return true;
  if (["lovable.app", "gpt-eng.com", "gptengineer.run"].some((domain) => hostname.endsWith(`.${domain}`))) {
    const firstLabel = hostname.split(".")[0] ?? "";
    if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(firstLabel)) return true;
    if (firstLabel === "project--f87fd28e-b9c8-4f12-b82c-2a75d4eb83f8-dev") return true;
  }
  return false;
}

async function unregisterGojoWorker(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.filter((registration) => registration.active?.scriptURL.endsWith("/sw.js") || registration.installing?.scriptURL.endsWith("/sw.js") || registration.waiting?.scriptURL.endsWith("/sw.js")).map((registration) => registration.unregister()));
}

export async function clearGojoNavigationCache(): Promise<void> {
  if (!("caches" in window) || !("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  if (registration) await caches.delete(`workbox-runtime-${registration.scope}`);
}

export function registerGojoPWA(): void {
  if (shouldRefuseRegistration()) {
    void unregisterGojoWorker().catch(() => undefined);
    return;
  }
  const updateSW = registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration || !("caches" in window)) return;
      const cacheName = `workbox-runtime-${registration.scope}`;
      void caches.open(cacheName).then(async (cache) => {
        const currentPath = window.location.pathname;
        const paths = new Set(["/", "/offline"]);
        if (!currentPath.startsWith("/auth") && currentPath !== "/reset-password" && !currentPath.startsWith("/api")) paths.add(currentPath);
        await Promise.allSettled([...paths].map(async (path) => {
          if (!(await cache.match(path))) await cache.add(path);
        }));
      }).catch(() => undefined);
    },
  });
  void updateSW;
}