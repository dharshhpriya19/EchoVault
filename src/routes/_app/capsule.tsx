import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Hourglass, Lock, Unlock, Trash2, Loader2, Image as ImageIcon, FileText } from "lucide-react";

export const Route = createFileRoute("/_app/capsule")({
  head: () => ({ meta: [{ title: "Future Capsule — EchoVault" }] }),
  component: CapsulePage,
});

type Capsule = {
  id: string; title: string; message: string | null;
  media_path: string | null; media_type: string | null;
  unlock_at: string; created_at: string;
};

function CapsulePage() {
  const [items, setItems] = useState<Capsule[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [unlock, setUnlock] = useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() + 6); return d.toISOString().slice(0, 16);
  });
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);

  async function load() {
    const { data } = await supabase.from("future_capsules").select("*").order("unlock_at", { ascending: true });
    setItems((data ?? []) as Capsule[]);
  }
  useEffect(() => { load(); }, []);

  async function create() {
    if (!title.trim()) return;
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      let media_path: string | null = null;
      let media_type: string | null = null;
      if (file) {
        const path = `${user!.id}/${Date.now()}-${file.name}`;
        const { error } = await supabase.storage.from("capsule-media").upload(path, file);
        if (error) throw error;
        media_path = path;
        media_type = file.type.startsWith("image") ? "image" : file.type.startsWith("audio") ? "audio" : "file";
      }
      const { error } = await supabase.from("future_capsules").insert({
        user_id: user!.id, title, message: message || null, media_path, media_type,
        unlock_at: new Date(unlock).toISOString(),
      });
      if (error) throw error;
      toast.success("Capsule sealed for the future");
      setTitle(""); setMessage(""); setFile(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally { setBusy(false); }
  }

  async function openMedia(c: Capsule) {
    if (!c.media_path) return;
    const { data } = await supabase.storage.from("capsule-media").createSignedUrl(c.media_path, 3600);
    if (data) window.open(data.signedUrl, "_blank");
  }

  async function remove(c: Capsule) {
    if (c.media_path) await supabase.storage.from("capsule-media").remove([c.media_path]);
    await supabase.from("future_capsules").delete().eq("id", c.id);
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Future Capsule</h1>
        <p className="text-sm text-muted-foreground mt-1">Send memories forward in time.</p>
      </div>

      <div className="glass rounded-2xl p-5 space-y-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Capsule title"
          className="w-full px-4 py-2.5 rounded-xl bg-input border border-border focus:outline-none focus:border-primary" />
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="A message for your future self..."
          className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:outline-none focus:border-primary resize-none" />
        <div className="grid md:grid-cols-2 gap-3">
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-input border border-border cursor-pointer hover:border-primary transition">
            <ImageIcon className="w-4 h-4" />
            <span className="text-sm flex-1 truncate">{file ? file.name : "Add photo / audio (optional)"}</span>
            <input type="file" hidden accept="image/*,audio/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          <input type="datetime-local" value={unlock} onChange={(e) => setUnlock(e.target.value)} min={new Date().toISOString().slice(0, 16)}
            className="px-4 py-2.5 rounded-xl bg-input border border-border focus:outline-none focus:border-primary" />
        </div>
        <button onClick={create} disabled={busy || !title.trim()}
          className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium neon-border hover:scale-[1.01] disabled:opacity-50 transition flex items-center justify-center gap-2">
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} Seal capsule
        </button>
      </div>

      <div className="relative">
        <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-primary via-accent to-transparent" />
        <div className="space-y-4">
          {items.length === 0 && <p className="text-sm text-muted-foreground pl-10">No capsules yet.</p>}
          {items.map((c, i) => {
            const unlocked = new Date(c.unlock_at).getTime() <= now;
            return (
              <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                className="relative pl-10">
                <div className={`absolute left-2 top-5 w-5 h-5 rounded-full flex items-center justify-center ${unlocked ? "bg-accent cyan-border" : "bg-muted"}`}>
                  {unlocked ? <Unlock className="w-3 h-3 text-background" /> : <Lock className="w-3 h-3 text-muted-foreground" />}
                </div>
                <div className={`glass rounded-2xl p-5 ${unlocked ? "cyan-border" : ""}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold flex items-center gap-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                        <Hourglass className="w-4 h-4 text-accent" /> {c.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {unlocked ? "Unlocked " : "Unlocks "}{new Date(c.unlock_at).toLocaleString()}
                      </p>
                      {unlocked ? (
                        <>
                          {c.message && <p className="text-sm whitespace-pre-wrap mt-3">{c.message}</p>}
                          {c.media_path && (
                            <button onClick={() => openMedia(c)} className="mt-3 text-sm text-accent hover:underline inline-flex items-center gap-1">
                              <FileText className="w-4 h-4" /> Open {c.media_type}
                            </button>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground italic mt-2">Locked until the time comes.</p>
                      )}
                    </div>
                    <button onClick={() => remove(c)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}