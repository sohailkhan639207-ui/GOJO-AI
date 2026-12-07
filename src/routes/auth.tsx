import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { BrandLockup } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { completeAuthNavigation, safeAuthDestination, withAuthTimeout } from "@/lib/auth-navigation";

type AuthMode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string | undefined } => ({ redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined }),
  head: () => ({
    meta: [
      { title: "Sign in — GOJO AI" },
      { name: "description", content: "Access your private GOJO AI social command center." },
      { property: "og:title", content: "Sign in — GOJO AI" },
      { property: "og:description", content: "Secure access to your human-approved social production workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function GoogleMark() {
  return <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>;
}

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [success, setSuccess] = useState("");
  const next = safeAuthDestination(redirect);

  useEffect(() => {
    let active = true;
    void withAuthTimeout(supabase.auth.getSession()).then(async ({ data, error }) => {
      if (error) throw error;
      if (active && data.session) await completeAuthNavigation({
        verify: () => supabase.auth.getUser(),
        invalidate: () => router.invalidate(),
        navigate: destination => active ? navigate({ to: destination, replace: true }) : Promise.resolve(),
        destination: next,
      });
    }).catch((error: unknown) => {
      if (active) setAuthError(error instanceof Error ? error.message : "Account verification failed. Try again.");
    }).finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, [navigate, next, router]);

  async function enterWorkspace() {
    await completeAuthNavigation({
      verify: () => supabase.auth.getUser(),
      invalidate: () => router.invalidate(),
      navigate: destination => navigate({ to: destination, replace: true }),
      destination: next,
    });
  }

  async function handlePasswordAuth(event: React.FormEvent) {
    event.preventDefault();
    if (busy || checkingSession) return;
    if (!email.includes("@")) { toast.error("Enter a valid email address."); return; }
    if (mode === "signup" && password.length < 8) { toast.error("Use at least 8 characters for your password."); return; }
    setBusy(true);
    setAuthError("");
    setSuccess("");
    try {
      if (mode === "forgot") {
        const { error } = await withAuthTimeout(supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` }));
        if (error) throw error;
        setSuccess("If the account exists, a password reset email is on its way. Open that link to choose a new password.");
        setMode("signin");
        return;
      }
      if (mode === "signup") {
        const { data, error } = await withAuthTimeout(supabase.auth.signUp({ email: email.trim(), password, options: { data: { display_name: displayName.trim() || email.split("@")[0] }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } }));
        if (error) throw error;
        if (!data.session) { setConfirmationSent(true); return; }
      } else {
        const { error } = await withAuthTimeout(supabase.auth.signInWithPassword({ email: email.trim(), password }));
        if (error) throw error;
      }
      await enterWorkspace();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Authentication failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSocial(provider: "google" | "lovable") {
    setBusy(true);
    setAuthError("");
    setSuccess("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` });
      if (result.error) throw result.error;
      if (!result.redirected) await enterWorkspace();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Social sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-background px-4 py-6">
      <div className="fine-grid pointer-events-none absolute inset-0 opacity-40" />
      <Link to="/" className="relative mx-auto block max-w-md"><BrandLockup /></Link>
      <section className="panel-premium relative mx-auto mt-16 max-w-md rounded-3xl border border-primary/20 p-6 shadow-gold sm:p-8">
        {checkingSession && <p role="status" className="mb-5 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Checking your session…</p>}
        {authError && <p role="alert" className="mb-5 break-words text-sm text-destructive">{authError}</p>}
        {success && <p role="status" className="mb-5 break-words text-sm text-success">{success}</p>}
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"><ArrowLeft className="size-3.5" /> Back to GOJO AI</Link>
        {confirmationSent ? (
          <div className="py-8 text-center"><div className="mx-auto grid size-14 place-items-center rounded-full border border-primary/30 bg-primary/10 font-display text-2xl text-primary">@</div><h1 className="mt-5 font-display text-3xl">Check your email</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Confirm <span className="text-foreground">{email}</span> to activate your workspace. You are not signed in yet.</p><Button className="mt-6" variant="outline" onClick={() => setConfirmationSent(false)}>Use another account</Button></div>
        ) : (
          <>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Private workspace</div>
            <h1 className="mt-2 font-display text-4xl">{mode === "signin" ? "Welcome back." : mode === "signup" ? "Create your command." : "Reset your password."}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{mode === "forgot" ? "We’ll send a secure recovery link to your email." : "Thirty agents. Six departments. Your explicit approval before publishing."}</p>
            <form className="mt-7 space-y-4" onSubmit={handlePasswordAuth}>
              {mode === "signup" && <div className="space-y-2"><Label htmlFor="display-name">Display name</Label><Input id="display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Your name" autoComplete="name" /></div>}
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" autoComplete="email" /></div>
              {mode !== "forgot" && <div className="space-y-2"><div className="flex items-center justify-between"><Label htmlFor="password">Password</Label>{mode === "signin" && <Button type="button" variant="link" size="sm" disabled={busy} onClick={() => setMode("forgot")} className="h-auto p-0 text-xs">Forgot password?</Button>}</div><Input id="password" type="password" required minLength={mode === "signup" ? 8 : 1} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} /></div>}
              <Button type="submit" className="h-11 w-full" disabled={busy || checkingSession}>{busy ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}{busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create workspace" : "Send recovery link"}</Button>
            </form>
            {mode !== "forgot" && <><div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground"><span className="h-px flex-1 bg-border" />or continue with<span className="h-px flex-1 bg-border" /></div><div className="grid gap-3 sm:grid-cols-2"><Button type="button" variant="outline" disabled={busy} onClick={() => void handleSocial("google")}><GoogleMark />Continue with Google</Button><Button type="button" variant="outline" disabled={busy} onClick={() => void handleSocial("lovable")}><LovableMark className="size-[18px]" />Continue with Lovable</Button></div></>}
            <div className="mt-6 text-center text-sm text-muted-foreground">{mode === "signin" ? <>New to GOJO AI? <Button variant="link" disabled={busy} className="h-auto p-0" onClick={() => { setMode("signup"); setAuthError(""); }}>Create an account</Button></> : <>Already have access? <Button variant="link" disabled={busy} className="h-auto p-0" onClick={() => { setMode("signin"); setAuthError(""); }}>Sign in</Button></>}</div>
          </>
        )}
      </section>
    </main>
  );
}