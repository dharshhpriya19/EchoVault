import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Heart, MessageCircle, Send, Plus, X } from "lucide-react";
import { EmotionPill, emotionMeta, type EmotionKey } from "@/components/echo/emotions";

export const Route = createFileRoute("/_app/community")({
  head: () => ({ meta: [{ title: "Community — EchoVault" }] }),
  component: CommunityPage,
});

type Post = {
  id: string; user_id: string; content: string; emotion: string | null;
  is_anonymous: boolean; likes_count: number; created_at: string;
  profiles?: { username: string | null } | null;
  liked?: boolean;
};

function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [composing, setComposing] = useState(false);
  const [content, setContent] = useState("");
  const [emotion, setEmotion] = useState<EmotionKey>("calm");
  const [anon, setAnon] = useState(false);
  const [me, setMe] = useState<string | null>(null);

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();
    setMe(user?.id ?? null);
    const { data } = await supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    const userIds = Array.from(new Set((data ?? []).map((p) => p.user_id)));
    const { data: profs } = userIds.length
      ? await supabase.from("profiles").select("id, username").in("id", userIds)
      : { data: [] as Array<{ id: string; username: string | null }> };
    const profMap = new Map((profs ?? []).map((p) => [p.id, p.username]));
    const { data: liked } = await supabase.from("post_likes").select("post_id").eq("user_id", user!.id);
    const likedSet = new Set((liked ?? []).map((l) => l.post_id));
    setPosts((data ?? []).map((p) => ({
      ...p, liked: likedSet.has(p.id),
      profiles: { username: profMap.get(p.user_id) ?? null },
    })) as Post[]);
  }
  useEffect(() => { load(); }, []);

  async function publish() {
    if (!content.trim()) return;
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("community_posts").insert({
      user_id: user!.id, content, emotion, is_anonymous: anon,
    });
    if (error) return toast.error(error.message);
    setContent(""); setComposing(false);
    toast.success("Shared with the community");
    load();
  }

  async function toggleLike(p: Post) {
    if (p.liked) {
      await supabase.from("post_likes").delete().eq("post_id", p.id).eq("user_id", me!);
      await supabase.from("community_posts").update({ likes_count: Math.max(0, p.likes_count - 1) }).eq("id", p.id);
    } else {
      await supabase.from("post_likes").insert({ post_id: p.id, user_id: me! });
      await supabase.from("community_posts").update({ likes_count: p.likes_count + 1 }).eq("id", p.id);
    }
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Community</h1>
          <p className="text-sm text-muted-foreground mt-1">A safe room for honest emotions.</p>
        </div>
      </div>

      <div className="space-y-3">
        {posts.length === 0 && <p className="text-sm text-muted-foreground">No posts yet. Be the first to share.</p>}
        {posts.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="glass rounded-2xl p-5 hover:neon-border transition">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: "linear-gradient(135deg, var(--neon-violet), var(--neon-cyan))" }}>
                  {p.is_anonymous ? "?" : (p.profiles?.username ?? "U")[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{p.is_anonymous ? "Anonymous" : (p.profiles?.username ?? "Someone")}</p>
                  <p className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleString()}</p>
                </div>
              </div>
              {p.emotion && <EmotionPill emotion={p.emotion as EmotionKey} />}
            </div>
            <p className="text-sm whitespace-pre-wrap">{p.content}</p>
            <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
              <button onClick={() => toggleLike(p)} className={`flex items-center gap-1.5 hover:text-foreground transition ${p.liked ? "text-accent" : ""}`}>
                <Heart className={`w-4 h-4 ${p.liked ? "fill-current" : ""}`} /> {p.likes_count}
              </button>
              <span className="flex items-center gap-1.5"><MessageCircle className="w-4 h-4" /> 0</span>
            </div>
          </motion.div>
        ))}
      </div>

      {!composing && (
        <button onClick={() => setComposing(true)} className="fixed md:absolute bottom-20 md:bottom-6 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground neon-border flex items-center justify-center hover:scale-105 transition z-30">
          <Plus className="w-6 h-6" />
        </button>
      )}

      {composing && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm flex items-end md:items-center justify-center p-4">
          <motion.div initial={{ y: 40 }} animate={{ y: 0 }} className="glass-strong rounded-3xl p-6 w-full max-w-lg neon-border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Share an emotion</h2>
              <button onClick={() => setComposing(false)}><X className="w-5 h-5" /></button>
            </div>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4}
              placeholder="What do you want to say?"
              className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:outline-none focus:border-primary resize-none" />
            <div className="flex flex-wrap gap-2 mt-3">
              {(Object.keys(emotionMeta) as EmotionKey[]).map((k) => (
                <button key={k} onClick={() => setEmotion(k)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition ${emotion === k ? "neon-border border-primary" : "border-border opacity-70 hover:opacity-100"}`}>
                  {emotionMeta[k].emoji} {emotionMeta[k].label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
              <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} className="accent-primary" />
              Post anonymously
            </label>
            <button onClick={publish} disabled={!content.trim()}
              className="w-full mt-4 py-3 rounded-xl bg-primary text-primary-foreground font-medium neon-border hover:scale-[1.01] disabled:opacity-50 transition flex items-center justify-center gap-2">
              <Send className="w-4 h-4" /> Share
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}