import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { Toaster } from "@/components/ui/sonner";
import { deferAuthWork } from "@/lib/auth-navigation";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="font-display text-8xl text-primary">404</div>
        <h1 className="mt-4 text-xl font-semibold text-foreground">This command is outside the grid.</h1>
        <p className="mt-2 text-sm text-muted-foreground">The page you requested does not exist or has moved.</p>
        <Link to="/" className="mt-6 inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Return to GOJO AI</Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl text-foreground">This page didn’t load</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Your records are unchanged. Try again or return to the command center.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { void router.invalidate(); reset(); }} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Try again</button>
          <a href="/" className="rounded-md border border-input px-4 py-2 text-sm font-medium">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "GOJO AI — Social Command Center" },
      { name: "description", content: "Human-approved social media automation with 30 specialized agents." },
      { name: "author", content: "GOJO AI" },
      { name: "theme-color", content: "#c9a84c" },
      { property: "og:title", content: "GOJO AI — Social Command Center" },
      { property: "og:description", content: "A premium, human-approved social production workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/icons/gojo-192.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400;500;600;700;800&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return <html lang="en" className="dark"><head><HeadContent /></head><body>{children}<Scripts /></body></html>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    const pending = new Set<ReturnType<typeof setTimeout>>();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        sessionStorage.setItem("gojo-recovery", "active");
        return;
      }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const timer = deferAuthWork(() => {
        pending.delete(timer);
        void router.invalidate();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
        if (event === "SIGNED_OUT") sessionStorage.removeItem("gojo-recovery");
      });
      pending.add(timer);
    });
    void import("@/lib/pwa-register").then(({ registerGojoPWA }) => registerGojoPWA());
    return () => { subscription.unsubscribe(); pending.forEach(clearTimeout); };
  }, [queryClient, router]);

  return <QueryClientProvider client={queryClient}><Outlet /><Toaster position="top-right" closeButton /></QueryClientProvider>;
}