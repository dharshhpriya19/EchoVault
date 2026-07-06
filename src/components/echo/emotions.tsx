export const emotionMeta = {
  happy:    { emoji: "😊", label: "Happy",    color: "oklch(0.8 0.18 95)" },
  sad:      { emoji: "😔", label: "Sad",      color: "oklch(0.6 0.15 250)" },
  calm:     { emoji: "😌", label: "Calm",     color: "oklch(0.78 0.16 200)" },
  stressed: { emoji: "😣", label: "Stressed", color: "oklch(0.65 0.25 25)" },
  anxious:  { emoji: "😟", label: "Anxious",  color: "oklch(0.72 0.2 60)" },
  neutral:  { emoji: "😐", label: "Neutral",  color: "oklch(0.7 0.04 280)" },
} as const;
export type EmotionKey = keyof typeof emotionMeta;

export function EmotionPill({ emotion }: { emotion: EmotionKey }) {
  const m = emotionMeta[emotion];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border"
      style={{
        borderColor: m.color, color: m.color,
        boxShadow: `0 0 20px ${m.color}55`,
        background: `color-mix(in oklab, ${m.color} 12%, transparent)`,
      }}
    >
      <span>{m.emoji}</span>{m.label}
    </span>
  );
}