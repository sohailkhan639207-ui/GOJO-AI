import { useEffect, useState, type ReactNode } from "react";
import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Activity, BarChart3, Building2, CalendarDays, CheckCheck, ChevronLeft, ChevronRight, Clapperboard, Download, FileVideo2, FlaskConical, Github, Cable as IntegrationsIcon, LayoutDashboard, LogOut, Menu, PenTool, Search, Settings, Sparkles, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BrandLockup, BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const navigation = [
  { label: "Overview", href: "/overview", icon: LayoutDashboard, group: "Command" },
  { label: "30 Agents", href: "/agents", icon: Sparkles, group: "Studio" },
  { label: "Departments", href: "/departments", icon: Building2, group: "Studio" },
  { label: "Research", href: "/research", icon: Search, group: "Studio" },
  { label: "Competitors", href: "/competitors", icon: UsersRound, group: "Studio" },
  { label: "Scripts & Hooks", href: "/scripts", icon: PenTool, group: "Studio" },
  { label: "Video Studio", href: "/video-studio", icon: Clapperboard, group: "Studio" },
  { label: "Editor", href: "/editor", icon: FileVideo2, group: "Studio" },
  { label: "GitHub Agent", href: "/github-agent", icon: Github, group: "Studio" },
  { label: "Approval Queue", href: "/approvals", icon: CheckCheck, group: "Control" },
  { label: "Publishing Calendar", href: "/calendar", icon: CalendarDays, group: "Control" },
  { label: "Analytics", href: "/analytics", icon: BarChart3, group: "Control" },
  { label: "Integrations", href: "/integrations", icon: IntegrationsIcon, group: "System" },
  { label: "Settings", href: "/settings", icon: Settings, group: "System" },
  { label: "Activity Logs", href: "/activity", icon: Activity, group: "System" },
] as const;

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [email, setEmail] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
    const capture = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPromptEvent); };
    window.addEventListener("beforeinstallprompt", capture);
    return () => window.removeEventListener("beforeinstallprompt", capture);
  }, []);

  async function signOut() {
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      const { clearGojoNavigationCache } = await import("@/lib/pwa-register");
      await clearGojoNavigationCache();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      await navigate({ to: "/auth", search: { redirect: undefined }, replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign out could not be completed. Try again.");
    }
  }

  async function install() {
    try {
      if (!installPrompt) { setInstallOpen(true); return; }
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") toast.success("GOJO AI was added to your device.");
      setInstallPrompt(null);
    } catch {
      toast.error("Installation could not be opened. Use Chrome’s Add to Home screen command instead.");
    }
  }

  const current = navigation.find((item) => location.pathname === item.href || (item.href === "/agents" && location.pathname.startsWith("/agents/")));
  const navContent = (mobile = false) => (
    <>
      <div className={cn("flex h-20 items-center border-b border-sidebar-border px-5", collapsed && !mobile && "justify-center px-2")}>
        {collapsed && !mobile ? <BrandMark className="size-8 rounded-lg" /> : <BrandLockup />}
      </div>
      <nav className="scrollbar-subtle flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        {["Command", "Studio", "Control", "System"].map((group) => (
          <div key={group}>
            {(!collapsed || mobile) && <div className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.24em] text-muted-foreground">{group}</div>}
            <div className="space-y-1">
              {navigation.filter((item) => item.group === group).map((item) => {
                const active = location.pathname === item.href || (item.href === "/agents" && location.pathname.startsWith("/agents/"));
                return <Link key={item.href} to={item.href} title={collapsed && !mobile ? item.label : undefined} onClick={() => setMobileOpen(false)} className={cn("group flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground", active && "bg-sidebar-accent text-sidebar-primary shadow-[inset_2px_0_0_var(--sidebar-primary)]", collapsed && !mobile && "justify-center px-2")}><item.icon className={cn("size-[17px] shrink-0", active && "text-sidebar-primary")} />{(!collapsed || mobile) && <span>{item.label}</span>}</Link>;
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        {(!collapsed || mobile) && <div className="mb-3 rounded-xl border border-primary/15 bg-primary/5 p-3"><div className="flex items-center gap-2 text-xs font-semibold text-primary"><FlaskConical className="size-3.5" /> Demo-first mode</div><p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">No paid calls. No fabricated output.</p></div>}
        <button onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"} className={cn("hidden h-9 w-full items-center gap-3 rounded-lg px-3 text-xs text-muted-foreground hover:bg-sidebar-accent md:flex", collapsed && "justify-center px-2")}>{collapsed ? <ChevronRight className="size-4" /> : <><ChevronLeft className="size-4" /> Collapse navigation</>}</button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-sidebar-border bg-sidebar transition-[width] md:flex", collapsed ? "w-[76px]" : "w-[264px]")}>{navContent()}</aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}><SheetContent side="left" className="flex w-[290px] flex-col bg-sidebar p-0 text-sidebar-foreground"><SheetHeader className="sr-only"><SheetTitle>GOJO AI navigation</SheetTitle><SheetDescription>Open a command-center page.</SheetDescription></SheetHeader>{navContent(true)}</SheetContent></Sheet>
      <div className={cn("transition-[padding] md:pl-[264px]", collapsed && "md:pl-[76px]")}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3"><Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu /></Button><div className="min-w-0"><div className="truncate text-sm font-semibold">{current?.label ?? "Command Center"}</div><div className="hidden text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:block">GOJO AI / Private workspace</div></div></div>
          <div className="flex items-center gap-1.5 sm:gap-3"><Badge variant="outline" className="hidden border-primary/25 bg-primary/5 text-primary sm:inline-flex">Demo mode</Badge><Button variant="ghost" size="sm" onClick={() => void install()} aria-label="Install GOJO AI"><Download /> <span className="hidden sm:inline">Install app</span></Button><div className="hidden max-w-40 truncate text-xs text-muted-foreground lg:block">{email}</div><Button variant="ghost" size="icon" onClick={() => void signOut()} aria-label="Sign out" title="Sign out"><LogOut /></Button></div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
      <Dialog open={installOpen} onOpenChange={setInstallOpen}><DialogContent><DialogHeader><DialogTitle className="font-display text-3xl">Install GOJO AI on Android</DialogTitle><DialogDescription>Use Chrome’s install command for an app-icon experience.</DialogDescription></DialogHeader><ol className="space-y-4 text-sm leading-6 text-muted-foreground"><li><span className="font-semibold text-foreground">1.</span> Open GOJO AI in Chrome on your Android device.</li><li><span className="font-semibold text-foreground">2.</span> Tap the browser menu, then <span className="text-foreground">Add to Home screen</span> or <span className="text-foreground">Install app</span>.</li><li><span className="font-semibold text-foreground">3.</span> Confirm GOJO AI and launch from the gold G icon.</li></ol><div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs leading-5 text-muted-foreground">Offline support activates only in the published app. The public shell and offline page can reopen; private records, sign-in, and live actions always need a connection.</div><Button onClick={() => setInstallOpen(false)}>Got it</Button></DialogContent></Dialog>
    </div>
  );
}