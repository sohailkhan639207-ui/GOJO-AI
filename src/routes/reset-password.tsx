import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { completeAuthNavigation, withAuthTimeout } from "@/lib/auth-navigation";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset password — GOJO AI" }, { name: "description", content: "Set a new password for your GOJO AI account." }, { property: "og:title", content: "Reset password — GOJO AI" }, { property: "og:description", content: "Securely recover your GOJO AI account." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const [validRecovery, setValidRecovery] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const recoveryLink = params.get("type") === "recovery";
    async function verifyRecovery() {
      try {
        const code = new URLSearchParams(window.location.search).get("code");
        if (code) {
          const { error } = await withAuthTimeout(supabase.auth.exchangeCodeForSession(code));
          if (error) throw error;
        }
        const { data, error } = await withAuthTimeout(supabase.auth.getUser());
        if (active) setValidRecovery(!error && Boolean(data.user) && (recoveryLink || sessionStorage.getItem("gojo-recovery") === "active"));
      } catch (error) {
        if (active) { setValidRecovery(false); setErrorMessage(error instanceof Error ? error.message : "Recovery verification failed."); }
      }
    }
    void verifyRecovery();
    return () => { active = false; };
  }, []);
  async function updatePassword(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) { toast.error("Use at least 8 characters."); return; }
    setBusy(true);
    setErrorMessage("");
    try {
      const { error } = await withAuthTimeout(supabase.auth.updateUser({ password }));
      if (error) throw error;
      sessionStorage.removeItem("gojo-recovery");
      await completeAuthNavigation({ verify: () => supabase.auth.getUser(), invalidate: () => router.invalidate(), navigate: destination => navigate({ to: destination, replace: true }) });
      toast.success("Password updated. Your workspace is ready.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Password update failed. Try again.");
    } finally { setBusy(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-background px-4"><section className="panel-premium w-full max-w-md rounded-3xl border border-primary/20 p-8"><BrandMark />{errorMessage && <p role="alert" className="mt-5 break-words text-sm text-destructive">{errorMessage}</p>}{validRecovery === null ? <p className="mt-6 text-sm text-muted-foreground">Checking recovery link…</p> : validRecovery ? <><h1 className="mt-6 font-display text-4xl">Choose a new password.</h1><p className="mt-2 text-sm text-muted-foreground">This recovery session lets you set a new password without the current one.</p><form onSubmit={updatePassword} className="mt-6 space-y-4"><div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" /></div><Button type="submit" className="w-full" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button></form></> : <><h1 className="mt-6 font-display text-3xl">Recovery link required.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Open the password recovery link from your email, or request a new one.</p><Button asChild className="mt-6"><Link to="/auth" search={{ redirect: undefined }}>Request a new link</Link></Button></>}</section></main>;
}