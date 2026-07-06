import { createFileRoute, Link, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/components/echo/AuthProvider";
import { BookOpen, Mic, Users, Hourglass, Wind, LogOut, Sparkles, Home } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/_app")({
  component: AppShell,
});

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/journal", label: "Journal", icon: BookOpen },
  { to: "/vault", label: "Voice Vault", icon: Mic },
  { to: "/community", label: "Community", icon: Users },
  { to: "/capsule", label: "Future Capsule", icon: Hourglass },
  { to: "/calm", label: "Calm Mode", icon: Wind },
] as const;

function AppShell() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="relative min-h-screen flex">
      <div className="floating-orb float-slow w-[500px] h-[500px] -top-32 -left-32" style={{ background: "var(--neon-violet)" }} />
      <div className="floating-orb float-slow w-[400px] h-[400px] bottom-0 right-0" style={{ background: "var(--neon-cyan)", animationDelay: "4s" }} />

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 flex-col p-4 sticky top-0 h-screen z-20">
        <div className="glass-strong rounded-3xl flex-1 p-5 flex flex-col">
          <Link to="/dashboard" className="flex items-center gap-2 px-2 py-3 mb-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, var(--neon-violet), var(--neon-cyan))" }}>
              <Sparkles className="w-4 h-4 text-background" />
            </div>
            <span className="font-semibold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>EchoVault</span>
          </Link>
          <nav className="flex-1 space-y-1">
            {nav.map((item) => {
              const active = path === item.to;
              return (
                <Link key={item.to} to={item.to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                    active ? "bg-primary/15 text-foreground neon-border" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <button onClick={() => signOut()} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 transition">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 relative z-10 px-4 md:px-8 pt-6 pb-28 md:pb-12 max-w-6xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div key={path}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-30 glass-strong rounded-2xl p-2 flex items-center justify-around">
        {nav.slice(0, 5).map((item) => {
          const active = path === item.to;
          return (
            <Link key={item.to} to={item.to}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-[10px] transition ${
                active ? "text-accent" : "text-muted-foreground"
              }`}>
              <item.icon className="w-5 h-5" />
              {item.label.split(" ")[0]}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}