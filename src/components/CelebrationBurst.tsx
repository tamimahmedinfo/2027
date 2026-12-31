import { useEffect, useState } from 'react';

export interface BurstEvent {
  id: number;
  kind: 'hearts' | 'petals' | 'stars' | 'kisses';
}

interface Particle {
  id: string;
  left: number;
  delay: number;
  duration: number;
  size: number;
  drift: number;
  symbol: string;
  color: string;
}

const SYMBOLS: Record<BurstEvent['kind'], string[]> = {
  hearts: ['♥', '♡', '❤', '✦'],
  petals: ['❀', '✿', '♡', '✧'],
  stars: ['✦', '✧', '★', '♡'],
  kisses: ['♥', '💋', '♡', '✨'],
};

const COLORS = ['#fad7de', '#f6dca6', '#f0b6ad', '#d8b4fe', '#fff6f0', '#ffb3c6'];

export function CelebrationBurst({
  event,
  reducedMotion,
}: {
  event: BurstEvent | null;
  reducedMotion: boolean;
}) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!event || reducedMotion) return;
    const count = 28;
    const glyphList = SYMBOLS[event.kind];
    const batch: Particle[] = Array.from({ length: count }, (_, idx) => ({
      id: `${event.id}-${idx}`,
      left: 6 + Math.random() * 88,
      delay: Math.random() * 0.45,
      duration: 2.1 + Math.random() * 1.4,
      size: 16 + Math.random() * 18,
      drift: (Math.random() - 0.5) * 140,
      symbol: glyphList[idx % glyphList.length],
      color: COLORS[idx % COLORS.length],
    }));
    setParticles((prev) => [...prev.slice(-40), ...batch]);

    const timer = window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !p.id.startsWith(`${event.id}-`)));
    }, 3900);
    return () => window.clearTimeout(timer);
  }, [event, reducedMotion]);

  if (particles.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="floating-celebration-glyph absolute bottom-[-30px] select-none"
          style={
            {
              left: `${p.left}%`,
              fontSize: `${p.size}px`,
              color: p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              '--glyph-drift': `${p.drift}px`,
            } as React.CSSProperties
          }
        >
          {p.symbol}
        </span>
      ))}
    </div>
  );
}
