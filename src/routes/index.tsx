import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { BrandLockup } from "@/components/brand";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GOJO AI — Human-approved social automation" },
      { name: "description", content: "Command 30 specialized agents across research, production, approval, publishing, and analytics." },
      { property: "og:title", content: "GOJO AI — Human-approved social automation" },
      { property: "og:description", content: "A private social media command center with an enforced human approval gate." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setSignedIn(Boolean(data.user)); });
    return () => { active = false; };
  }, []);
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div className="fine-grid pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-primary/10 blur-[140px]" />
      <header className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <BrandLockup />
        <Button asChild variant="outline"><Link to={signedIn ? "/overview" : "/auth"} search={{ redirect: undefined }}>{signedIn ? "Open workspace" : "Sign in"} <ArrowRight /></Link></Button>
      </header>
      <section className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.25fr_.75fr] lg:items-center lg:pt-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><ShieldCheck className="size-3.5" /> Human approval is non-negotiable</div>
          <h1 className="text-balance font-display text-5xl leading-[1.04] tracking-tight text-foreground sm:text-7xl lg:text-[84px]">Your social operation.<br /><span className="bg-gold-sheen bg-clip-text text-transparent">One command.</span></h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">Research, scripts, video production, approvals, publishing, and analytics—organized into one private workspace with 30 specialized agents.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-7 shadow-gold"><Link to="/auth" search={{ redirect: undefined }}>Enter command center <ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="h-12"><Link to="/auth" search={{ redirect: undefined }}>Create your workspace</Link></Button>
          </div>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">Demo-first by default. No paid provider calls, social connections, or fabricated analytics.</p>
        </div>
        <div className="panel-premium rounded-3xl border border-primary/20 p-6 shadow-gold sm:p-8">
          <div className="flex items-center justify-between border-b pb-5"><span className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Operating system</span><span className="size-2 rounded-full bg-success shadow-[0_0_16px_var(--success)]" /></div>
          <div className="mt-6 space-y-6">
            {[["30", "Specialized agents"], ["6", "Focused departments"], ["1", "Required human approval"]].map(([value, label]) => <div key={label} className="flex items-end justify-between gap-4"><span className="font-display text-5xl text-primary">{value}</span><span className="pb-1 text-right text-sm text-muted-foreground">{label}</span></div>)}
          </div>
          <div className="mt-8 space-y-3 border-t pt-6 text-sm text-muted-foreground">{["Private, owner-scoped workspace", "Installable Android app shell", "Official adapters stay disconnected until configured"].map((item) => <div key={item} className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{item}</div>)}</div>
        </div>
      </section>
    </main>
  );
}