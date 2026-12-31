import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';

interface FireworksSectionProps {
  headline: string;
  lines: string[];
  cta: string;
  onCelebrate: (style: 'classic' | 'heart' | 'finale') => void;
}

export function FireworksSection({
  headline,
  lines,
  cta,
  onCelebrate,
}: FireworksSectionProps) {
  const [style, setStyle] = useState<'classic' | 'heart' | 'finale'>('finale');

  return (
    <section
      id="fireworks"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-between text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl mx-auto px-6 py-5 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(5,5,16,0.72) 0%, rgba(5,5,16,0) 76%)',
        }}
      >
        <p className="text-xs tracking-[0.28em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          Click Anywhere in the Sky to Launch
        </p>
        <h2 className="font-display text-[clamp(2.4rem,9vw,7rem)] leading-[0.98] font-normal tracking-wide text-[#fffaf7] mt-3 text-shadow-hero">
          {headline}
        </h2>
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3 text-sm sm:text-base tracking-[0.12em] uppercase text-[#ffe4e8] text-shadow-soft">
          {lines.map((line, i) => (
            <span key={line} className="inline-flex items-center gap-3">
              {i > 0 && (
                <span className="hidden sm:inline text-[#f6dca6]/75" aria-hidden="true">
                  ·
                </span>
              )}
              <span>{line}</span>
            </span>
          ))}
        </div>
      </motion.div>

      {/* Unobstructed full-bleed 3D city skyline + fireworks stage */}
      <div className="h-[22vh] sm:h-[30vh] md:h-[34vh]" aria-hidden="true" />

      <div className="flex flex-col items-center gap-4 w-full max-w-full">
        <div className="glass-panel-subtle inline-flex flex-wrap justify-center items-center gap-1 p-1 rounded-2xl sm:rounded-full max-w-full">
          {(
            [
              { id: 'finale', label: 'Grand Finale' },
              { id: 'heart', label: 'Heart Bursts' },
              { id: 'classic', label: 'Gold & Rose' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStyle(opt.id)}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                style === opt.id
                  ? 'bg-[#f0b6ad]/30 text-[#fffaf7] border border-[#f6dca6]/45 font-medium'
                  : 'text-[#e5d9e2] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onCelebrate(style)}
          className="glass-btn-primary inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-sm font-medium tracking-[0.12em] uppercase cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
        >
          {style === 'heart' ? (
            <Heart className="w-4 h-4 fill-[#fff6f2]" aria-hidden="true" />
          ) : (
            <Sparkles className="w-4 h-4 text-[#f6dca6]" aria-hidden="true" />
          )}
          <span>{cta}</span>
        </button>
      </div>
    </section>
  );
}
