import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { EmotionPill, emotionMeta, type EmotionKey } from "@/components/echo/emotions";
import { toast } from "sonner";
import { Loader2, Search, Trash2, Sparkles } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

export const Route = createFileRoute("/_app/journal")({
  head: () => ({ meta: [{ title: "Journal — EchoVault" }] }),
  component: JournalPage,
});

type Entry = {
  id: string; title: string | null; content: string;
  emotion: string | null; ai_reflection: string | null;
  created_at: string;
};

function JournalPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");

  async function load() {
    const { data } = await supabase.from("journals").select("*").order("created_at", { ascending: false });
    setEntries((data ?? []) as Entry[]);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!content.trim()) return;
    setBusy(true);
    try {
      const history = entries.slice(0, 5).map((e) => e.emotion).filter(Boolean);
      const { data: ai, error: aiErr } = await supabase.functions.invoke("analyze-emotion", {
        body: { content, history },
      });
      if (aiErr) throw aiErr;
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from("journals").insert({
        user_id: user!.id, title: title || null, content,
        emotion: ai?.emotion ?? null, emotion_score: ai?.score ?? null, ai_reflection: ai?.reflection ?? null,
      });
      if (error) throw error;
      setContent(""); setTitle("");
      toast.success(`Logged as ${ai?.emotion ?? "entry"}`);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally { setBusy(false); }
  }

  async function remove(id: string) {
    await supabase.from("journals").delete().eq("id", id);
    load();
  }

  const filtered = q ? entries.filter((e) =>
    (e.content + " " + (e.title ?? "") + " " + (e.emotion ?? "")).toLowerCase().includes(q.toLowerCase())
  ) : entries;

  // Chart: last 14 entries score per emotion intensity (sad=-1, happy=1...)
  const intensity: Record<string, number> = { happy: 1, calm: 0.6, neutral: 0, anxious: -0.5, stressed: -0.8, sad: -0.7 };
  const chartData = [...entries].slice(0, 14).reverse().map((e, i) => ({
    i: i + 1, mood: e.emotion ? intensity[e.emotion] ?? 0 : 0,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Journal</h1>
        <p className="text-sm text-muted-foreground mt-1">Write freely. AI will gently classify how you feel.</p>
      </div>

      <div className="glass rounded-2xl p-5">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)"
          className="w-full px-4 py-2 rounded-xl bg-input border border-border focus:outline-none focus:border-primary mb-3" />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={5}
          placeholder="What are you carrying today?"
          className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:outline-none focus:border-primary resize-none" />
        <div className="flex justify-between items-center mt-3">
          <span className="text-xs text-muted-foreground inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-accent" /> Emotion auto-detected on save
          </span>
          <button onClick={save} disabled={busy || !content.trim()}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium neon-border hover:scale-[1.02] disabled:opacity-50 transition flex items-center gap-2">
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} Save entry
          </button>
        </div>
      </div>

      {chartData.length > 1 && (
        <div className="glass rounded-2xl p-5">
          <h2 className="font-semibold mb-3">Mood trend</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="i" stroke="oklch(0.5 0 0)" fontSize={11} />
                <YAxis domain={[-1, 1]} stroke="oklch(0.5 0 0)" fontSize={11} />
                <Tooltip contentStyle={{ background: "oklch(0.18 0.03 280)", border: "1px solid oklch(1 0 0 / 10%)", borderRadius: 12 }} />
                <Line type="monotone" dataKey="mood" stroke="oklch(0.7 0.25 305)" strokeWidth={2.5} dot={{ fill: "oklch(0.82 0.18 200)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search entries..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-input border border-border focus:outline-none focus:border-primary" />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && <p className="text-sm text-muted-foreground">No entries match.</p>}
        {filtered.map((e, i) => (
          <motion.div key={e.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="glass rounded-2xl p-5 hover:neon-border transition group">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {e.emotion && <EmotionPill emotion={e.emotion as EmotionKey} />}
                  <span className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString()}</span>
                </div>
                {e.title && <h3 className="font-semibold mb-1">{e.title}</h3>}
                <p className="text-sm whitespace-pre-wrap">{e.content}</p>
                {e.ai_reflection && (
                  <p className="mt-3 text-sm text-accent/90 italic border-l-2 pl-3 ml-1" style={{ borderColor: "var(--neon-cyan)" }}>
                    {emotionMeta[e.emotion as EmotionKey]?.emoji} {e.ai_reflection}
                  </p>
                )}
              </div>
              <button onClick={() => remove(e.id)} className="opacity-0 group-hover:opacity-100 transition text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}