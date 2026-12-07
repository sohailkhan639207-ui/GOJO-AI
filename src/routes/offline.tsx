import { createFileRoute, Link } from "@tanstack/react-router";
import { WifiOff } from "lucide-react";
import { BrandLockup } from "@/components/brand";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/offline")({
  head: () => ({
    meta: [
      { title: "Offline — GOJO AI" },
      { name: "description", content: "GOJO AI offline shell and reconnection guidance." },
      { property: "og:title", content: "Offline — GOJO AI" },
      { property: "og:description", content: "Reconnect to access your private GOJO AI workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OfflinePage,
});

function OfflinePage() {
  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-10"><div className="fine-grid pointer-events-none absolute inset-0 opacity-40" /><section className="panel-premium relative w-full max-w-lg rounded-3xl border border-primary/20 p-7 text-center shadow-gold sm:p-10"><div className="flex justify-center"><BrandLockup /></div><div className="mx-auto mt-10 grid size-14 place-items-center rounded-2xl border border-primary/25 bg-primary/5"><WifiOff className="size-6 text-primary" /></div><h1 className="mt-6 font-display text-4xl">You’re offline.</h1><p className="mt-4 text-sm leading-7 text-muted-foreground">The public app shell is available. Your private workspace, saved records, sign-in, and all actions require an internet connection.</p><Button className="mt-7" asChild><Link to="/">Try GOJO AI again</Link></Button></section></main>;
}