import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/brand";
import { completeAuthNavigation, safeAuthDestination, withAuthTimeout } from "@/lib/auth-navigation";

export const Route = createFileRoute("/auth/callback")({
  validateSearch: (search: Record<string, unknown>): { next?: string | undefined; code?: string | undefined } => ({ next: typeof search["next"] === "string" ? search["next"] : undefined, code: typeof search["code"] === "string" ? search["code"] : undefined }),
  head: () => ({ meta: [{ title: "Confirming access — GOJO AI" }, { name: "description", content: "Confirming your secure GOJO AI session." }, { property: "og:title", content: "Confirming access — GOJO AI" }, { property: "og:description", content: "Confirming your GOJO AI account." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AuthCallback,
});

function AuthCallback() {
  const { next, code } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    async function complete() {
      try {
        if (code) {
          const { error } = await withAuthTimeout(supabase.auth.exchangeCodeForSession(code));
          if (error) throw error;
        }
        if (!active) return;
        await completeAuthNavigation({
          verify: () => supabase.auth.getUser(), invalidate: () => router.invalidate(),
          navigate: destination => active ? navigate({ to: destination, replace: true }) : Promise.resolve(), destination: next,
        });
      } catch {
        if (active) setFailed(true);
      }
    }
    void complete();
    return () => { active = false; };
  }, [code, navigate, next, router]);
  return <main className="grid min-h-screen place-items-center bg-background px-4"><div className="text-center"><BrandMark className="mx-auto" />{failed ? <><h1 className="mt-6 font-display text-3xl">We couldn’t confirm this link.</h1><p className="mt-3 text-sm text-muted-foreground">The link may be expired or already used. Return to sign in and request a fresh email.</p><Link to="/auth" search={{ redirect: safeAuthDestination(next) }} className="mt-6 inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Back to sign in</Link></> : <><LoaderCircle className="mx-auto mt-6 size-6 animate-spin text-primary" /><p className="mt-3 text-sm text-muted-foreground">Confirming your private workspace…</p></>}</div></main>;
}