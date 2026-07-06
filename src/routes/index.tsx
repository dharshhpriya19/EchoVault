import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { Sparkles, Mic, MessageSquareHeart, Hourglass, Wind, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/echo/AuthProvider";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EchoVault — AI Powered Emotional Journal" },
      { name: "description", content: "Capture emotions, lock voice memories, send messages to your future self." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Sparkles, title: "AI Mood Journal", desc: "Daily entries decoded into emotion tags & gentle reflections." },
  { icon: Mic, title: "Voice Memory Vault", desc: "Lock your voice today. Unlock the feeling tomorrow." },
  { icon: MessageSquareHeart, title: "Emotional Community", desc: "A calm, anonymous-friendly space to feel together." },
  { icon: Hourglass, title: "Future Capsule", desc: "Send messages, photos, and voice notes forward in time." },
  { icon: Wind, title: "Calm Mode", desc: "Breathing rituals, ambient sound, and quiet quotes." },
];

function Landing() {
  const { user, loading } = useAuth();
  const nav = useNavigate();
  useEffect(() => { if (!loading && user) nav({ to: "/dashboard" }); }, [user, loading, nav]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="floating-orb float-slow w-[500px] h-[500px] -top-40 -left-40" style={{ background: "var(--neon-violet)" }} />
      <div className="floating-orb float-slow w-[420px] h-[420px] top-1/3 -right-32" style={{ background: "var(--neon-cyan)", animationDelay: "3s" }} />

      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl glass flex items-center justify-center neon-border">
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <span className="font-semibold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>EchoVault</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground transition">Sign in</Link>
          <Link to="/auth" search={{ mode: "signup" } as never} className="text-sm px-4 py-2 rounded-full glass hover:cyan-border transition">
            Get started
          </Link>
        </div>
      </header>

      <section className="relative z-10 px-6 md:px-12 pt-12 md:pt-24 pb-20 max-w-6xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full glass text-accent mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" /> Powered by Lovable AI
          </span>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.05]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Your emotions,
            <br />
            <span className="neon-text">decoded by AI.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            EchoVault is a futuristic journal that listens. Track moods, record voice memories, capsule messages to your future self, and breathe in Calm Mode.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link to="/auth" search={{ mode: "signup" } as never} className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium neon-border hover:scale-105 transition">
              Start journaling <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>
            <Link to="/auth" className="px-6 py-3 rounded-full glass hover:cyan-border transition">Sign in</Link>
          </div>
        </motion.div>
      </section>

      <section className="relative z-10 px-6 md:px-12 pb-24 max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f, i) => (
          <motion.div key={f.title}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="glass rounded-2xl p-6 hover:neon-border transition-all hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: "linear-gradient(135deg, var(--neon-violet), var(--neon-cyan))" }}>
              <f.icon className="w-5 h-5 text-background" />
            </div>
            <h3 className="font-semibold tracking-tight mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{f.title}</h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </section>

      <footer className="relative z-10 px-6 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} EchoVault. Feel forward.
      </footer>
    </div>
  );
}