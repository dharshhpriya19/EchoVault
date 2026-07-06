import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Mic, Square, Lock, Unlock, Play, Trash2, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_app/vault")({
  head: () => ({ meta: [{ title: "Voice Vault — EchoVault" }] }),
  component: VaultPage,
});

type Memory = { id: string; title: string | null; description: string | null; audio_path: string; unlock_at: string; created_at: string };

function VaultPage() {
  const [items, setItems] = useState<Memory[]>([]);
  const [recording, setRecording] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [title, setTitle] = useState("");
  const [unlock, setUnlock] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().slice(0, 16);
  });
  const [busy, setBusy] = useState(false);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  async function load() {
    const { data } = await supabase.from("voice_memories").select("*").order("created_at", { ascending: false });
    setItems((data ?? []) as Memory[]);
  }
  useEffect(() => { load(); }, []);

  async function startRec() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => chunks.current.push(e.data);
      mr.onstop = () => {
        setBlob(new Blob(chunks.current, { type: "audio/webm" }));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      recRef.current = mr;
      setRecording(true);
    } catch {
      toast.error("Microphone access denied");
    }
  }
  function stopRec() { recRef.current?.stop(); setRecording(false); }

  async function save() {
    if (!blob) return;
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const path = `${user!.id}/${Date.now()}.webm`;
      const { error: upErr } = await supabase.storage.from("voice-memories").upload(path, blob, { contentType: "audio/webm" });
      if (upErr) throw upErr;
      const { error } = await supabase.from("voice_memories").insert({
        user_id: user!.id, title: title || "Voice memory", audio_path: path, unlock_at: new Date(unlock).toISOString(),
      });
      if (error) throw error;
      toast.success("Sealed in the vault");
      setBlob(null); setTitle("");
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally { setBusy(false); }
  }

  async function play(path: string) {
    const { data, error } = await supabase.storage.from("voice-memories").createSignedUrl(path, 3600);
    if (error || !data) return toast.error("Couldn't load audio");
    new Audio(data.signedUrl).play();
  }
  async function remove(item: Memory) {
    await supabase.storage.from("voice-memories").remove([item.audio_path]);
    await supabase.from("voice_memories").delete().eq("id", item.id);
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Voice Vault</h1>
        <p className="text-sm text-muted-foreground mt-1">Lock a feeling now. Hear how you've grown later.</p>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-4">
          {!recording && !blob && (
            <button onClick={startRec} className="w-16 h-16 rounded-full bg-primary text-primary-foreground neon-border flex items-center justify-center hover:scale-105 transition">
              <Mic className="w-6 h-6" />
            </button>
          )}
          {recording && (
            <button onClick={stopRec} className="w-16 h-16 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center animate-pulse">
              <Square className="w-6 h-6" />
            </button>
          )}
          {blob && (
            <div className="flex items-center gap-2">
              <button onClick={() => new Audio(URL.createObjectURL(blob)).play()} className="w-12 h-12 rounded-full glass cyan-border flex items-center justify-center">
                <Play className="w-5 h-5" />
              </button>
              <button onClick={() => setBlob(null)} className="text-sm text-muted-foreground hover:text-destructive">Discard</button>
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm font-medium">{recording ? "Recording…" : blob ? "Ready to seal" : "Tap to record"}</p>
            <div className="flex gap-1 mt-2 h-6 items-center">
              {Array.from({ length: 32 }).map((_, i) => (
                <span key={i} className="w-1 rounded-full transition-all" style={{
                  height: recording ? `${20 + Math.random() * 80}%` : "20%",
                  background: i % 2 ? "var(--neon-violet)" : "var(--neon-cyan)",
                  opacity: recording ? 1 : 0.3,
                }} />
              ))}
            </div>
          </div>
        </div>
        {blob && (
          <div className="grid md:grid-cols-2 gap-3 mt-4">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Memory title"
              className="px-4 py-2 rounded-xl bg-input border border-border focus:outline-none focus:border-primary" />
            <input type="datetime-local" value={unlock} onChange={(e) => setUnlock(e.target.value)} min={new Date().toISOString().slice(0, 16)}
              className="px-4 py-2 rounded-xl bg-input border border-border focus:outline-none focus:border-primary" />
            <button onClick={save} disabled={busy} className="md:col-span-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium neon-border hover:scale-[1.01] disabled:opacity-50 transition flex items-center justify-center gap-2">
              {busy && <Loader2 className="w-4 h-4 animate-spin" />} Seal in vault
            </button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {items.length === 0 && <p className="text-sm text-muted-foreground">No memories yet.</p>}
        {items.map((m, i) => {
          const unlocked = new Date(m.unlock_at).getTime() <= now;
          const remain = Math.max(0, new Date(m.unlock_at).getTime() - now);
          const days = Math.floor(remain / 86400000);
          const hours = Math.floor((remain % 86400000) / 3600000);
          const mins = Math.floor((remain % 3600000) / 60000);
          return (
            <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className={`glass rounded-2xl p-5 ${unlocked ? "cyan-border" : ""}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {unlocked ? <Unlock className="w-4 h-4 text-accent" /> : <Lock className="w-4 h-4 text-muted-foreground" />}
                  <h3 className="font-semibold">{m.title || "Voice memory"}</h3>
                </div>
                <button onClick={() => remove(m)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {unlocked ? (
                <>
                  <button onClick={() => play(m.audio_path)} className="px-4 py-2 rounded-xl glass cyan-border flex items-center gap-2 text-sm">
                    <Play className="w-4 h-4" /> Play
                  </button>
                  <p className="text-xs text-accent/80 mt-3 italic">You've grown since this was sealed. ✨</p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-mono neon-text" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {days}d {hours}h {mins}m
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Unlocks {new Date(m.unlock_at).toLocaleString()}</p>
                </>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}