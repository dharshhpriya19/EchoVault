import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { CloudRain, Music2, Pause, Play } from "lucide-react";

export const Route = createFileRoute("/_app/calm")({
  head: () => ({ meta: [{ title: "Calm Mode — EchoVault" }] }),
  component: CalmPage,
});

const quotes = [
  "You are allowed to feel. You are allowed to rest.",
  "This breath. Then the next. That's enough.",
  "Soft is not weak. Soft is enduring.",
  "Your nervous system deserves a slow Sunday.",
  "You've survived 100% of your hardest days.",
];

const RAIN = "https://cdn.pixabay.com/download/audio/2022/03/09/audio_270f49b84d.mp3?filename=light-rain-109591.mp3";
const LOFI = "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3";

function CalmPage() {
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [quote, setQuote] = useState(quotes[0]);
  const rainRef = useRef<HTMLAudioElement | null>(null);
  const lofiRef = useRef<HTMLAudioElement | null>(null);
  const [rainOn, setRainOn] = useState(false);
  const [lofiOn, setLofiOn] = useState(false);

  useEffect(() => {
    rainRef.current = new Audio(RAIN); rainRef.current.loop = true; rainRef.current.volume = 0.4;
    lofiRef.current = new Audio(LOFI); lofiRef.current.loop = true; lofiRef.current.volume = 0.4;
    return () => { rainRef.current?.pause(); lofiRef.current?.pause(); };
  }, []);
  useEffect(() => {
    const t = setInterval(() => setPhase((p) => (p === "in" ? "out" : "in")), 4000);
    const q = setInterval(() => setQuote(quotes[Math.floor(Math.random() * quotes.length)]), 8000);
    return () => { clearInterval(t); clearInterval(q); };
  }, []);

  function toggle(kind: "rain" | "lofi") {
    const ref = kind === "rain" ? rainRef.current : lofiRef.current;
    const on = kind === "rain" ? rainOn : lofiOn;
    if (!ref) return;
    if (on) ref.pause(); else ref.play().catch(() => {});
    if (kind === "rain") setRainOn(!on); else setLofiOn(!on);
  }

  return (
    <div className="relative min-h-[calc(100vh-100px)] flex flex-col items-center justify-center">
      <div className="floating-orb float-slow w-[600px] h-[600px] top-0 left-1/2 -translate-x-1/2" style={{ background: "var(--neon-cyan)", opacity: 0.25 }} />

      <div className="relative z-10 flex flex-col items-center gap-8">
        <motion.div
          animate={{ scale: phase === "in" ? 1.4 : 1 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="w-56 h-56 md:w-72 md:h-72 rounded-full flex items-center justify-center text-xl font-medium"
          style={{
            background: "radial-gradient(circle, oklch(0.7 0.25 305 / 30%), transparent 70%)",
            boxShadow: "0 0 80px oklch(0.7 0.25 305 / 50%), inset 0 0 40px oklch(0.82 0.18 200 / 30%)",
            border: "1px solid oklch(1 0 0 / 20%)",
          }}
        >
          <span className="neon-text" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {phase === "in" ? "Inhale" : "Exhale"}
          </span>
        </motion.div>

        <motion.p key={quote} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
          className="text-center text-muted-foreground italic max-w-md px-6">
          “{quote}”
        </motion.p>

        <div className="flex gap-3">
          <button onClick={() => toggle("rain")} className={`px-4 py-2 rounded-full glass flex items-center gap-2 text-sm transition ${rainOn ? "cyan-border" : ""}`}>
            <CloudRain className="w-4 h-4" /> Rain {rainOn ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
          <button onClick={() => toggle("lofi")} className={`px-4 py-2 rounded-full glass flex items-center gap-2 text-sm transition ${lofiOn ? "neon-border" : ""}`}>
            <Music2 className="w-4 h-4" /> Lo-fi {lofiOn ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-w-2xl px-4 text-xs text-center">
          {["Take a 2-minute walk", "Sip warm water slowly", "Stretch your shoulders", "Look at something green", "Text someone you love", "Step outside for a moment"].map((s) => (
            <span key={s} className="glass rounded-full px-3 py-2 text-muted-foreground">{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}