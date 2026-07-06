import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/echo/AuthProvider";
import { motion } from "framer-motion";
import { BookOpen, Mic, Hourglass, Wind, Users, TrendingUp } from "lucide-react";
import { EmotionPill, emotionMeta, type EmotionKey } from "@/components/echo/emotions";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — EchoVault" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ journals: 0, voices: 0, capsules: 0 });
  const [recent, setRecent] = useState<Array<{ id: string; emotion: string | null; content: string; created_at: string }>>([]);
  const [topEmotion, setTopEmotion] = useState<EmotionKey | null>(null);

  useEffect(() => {
    (async () => {
      const [j, v, c] = await Promise.all([
        supabase.from("journals").select("id, emotion, content, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(5),
        supabase.from("voice_memories").select("id", { count: "exact", head: true }),
        supabase.from("future_capsules").select("id", { count: "exact", head: true }),
      ]);
      setCounts({ journals: j.count ?? 0, voices: v.count ?? 0, capsules: c.count ?? 0 });
      setRecent(j.data ?? []);
      const tally: Record<string, number> = {};
      (j.data ?? []).forEach((r) => { if (r.emotion) tally[r.emotion] = (tally[r.emotion] ?? 0) + 1; });
      const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0] as EmotionKey | undefined;
      setTopEmotion(top ?? null);
    })();
  }, []);

  const quick = [
    { to: "/journal", icon: BookOpen, label: "New entry", color: "var(--neon-violet)" },
    { to: "/vault", icon: Mic, label: "Record voice", color: "var(--neon-cyan)" },
    { to: "/capsule", icon: Hourglass, label: "Capsule", color: "oklch(0.7 0.2 50)" },
    { to: "/calm", icon: Wind, label: "Breathe", color: "oklch(0.7 0.2 160)" },
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-muted-foreground">Hello, {user?.user_metadata?.username ?? user?.email}</p>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          How are you feeling today?
        </h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quick.map((q) => (
          <Link key={q.to} to={q.to} className="glass rounded-2xl p-4 hover:neon-border transition group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: q.color }}>
              <q.icon className="w-4 h-4 text-background" />
            </div>
            <div className="text-sm font-medium">{q.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label: "Journal entries", value: counts.journals, icon: BookOpen },
          { label: "Voice memories", value: counts.voices, icon: Mic },
          { label: "Future capsules", value: counts.capsules, icon: Hourglass },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-3xl font-semibold mt-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{s.value}</p>
            </div>
            <s.icon className="w-8 h-8 text-accent opacity-60" />
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-6">
          <h2 className="font-semibold flex items-center gap-2 mb-4"><TrendingUp className="w-4 h-4 text-accent" /> Mood snapshot</h2>
          {topEmotion ? (
            <div className="flex items-center gap-4">
              <div className="text-5xl">{emotionMeta[topEmotion].emoji}</div>
              <div>
                <p className="text-sm text-muted-foreground">Most frequent recent emotion</p>
                <EmotionPill emotion={topEmotion} />
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Write your first entry to see insights.</p>
          )}
        </div>
        <Link to="/community" className="glass rounded-2xl p-6 hover:cyan-border transition">
          <h2 className="font-semibold flex items-center gap-2 mb-2"><Users className="w-4 h-4 text-accent" /> Community</h2>
          <p className="text-sm text-muted-foreground">Share an emotion with the EchoVault community →</p>
        </Link>
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="font-semibold mb-4">Recent entries</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground">No entries yet. <Link to="/journal" className="text-accent hover:underline">Write one</Link>.</p>
        ) : (
          <ul className="space-y-3">
            {recent.map((r) => (
              <li key={r.id} className="flex items-start gap-3 text-sm">
                {r.emotion && <span className="text-xl">{emotionMeta[r.emotion as EmotionKey]?.emoji}</span>}
                <div className="flex-1">
                  <p className="line-clamp-2">{r.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(r.created_at).toLocaleString()}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}