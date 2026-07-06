import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/echo/AuthProvider";
import { toast } from "sonner";
import { Sparkles, Loader2 } from "lucide-react";

type Search = { mode?: "login" | "signup" };

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    mode: s.mode === "signup" ? "signup" : "login",
  }),
  head: () => ({ meta: [{ title: "Sign in — EchoVault" }] }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const isSignup = mode === "signup";
  const { user } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) nav({ to: "/dashboard" }); }, [user, nav]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { username: username || email.split("@")[0] },
          },
        });
        if (error) throw error;
        toast.success("Account created! You're in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      <div className="floating-orb float-slow w-[500px] h-[500px] -top-20 -left-20" style={{ background: "var(--neon-violet)" }} />
      <div className="floating-orb float-slow w-[400px] h-[400px] bottom-0 -right-20" style={{ background: "var(--neon-cyan)", animationDelay: "2s" }} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md glass rounded-3xl p-8 neon-border">
        <Link to="/" className="flex items-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-xl glass flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <span className="font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>EchoVault</span>
        </Link>
        <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {isSignup ? "Create account" : "Welcome back"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1 mb-6">
          {isSignup ? "Begin your emotional archive." : "Continue your journey."}
        </p>

        <form onSubmit={submit} className="space-y-4">
          {isSignup && (
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username"
              className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:outline-none focus:border-primary transition" />
          )}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email"
            className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:outline-none focus:border-primary transition" />
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (6+ chars)"
            className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:outline-none focus:border-primary transition" />
          <button type="submit" disabled={busy}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium neon-border hover:scale-[1.02] disabled:opacity-50 transition flex items-center justify-center gap-2">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSignup ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="text-sm text-muted-foreground mt-6 text-center">
          {isSignup ? "Already have an account? " : "New to EchoVault? "}
          <Link to="/auth" search={{ mode: isSignup ? "login" : "signup" }} className="text-accent hover:underline">
            {isSignup ? "Sign in" : "Create one"}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}