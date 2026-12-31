import { AnimatePresence, motion } from 'framer-motion';
import { Flower2 } from 'lucide-react';
import { GardenBlossom } from '../config/universeConfig';

interface GardenSectionProps {
  title: string;
  subtitle: string;
  blossoms: GardenBlossom[];
  activeBlossomIndex: number;
  onSelectBlossom: (index: number) => void;
}

export function GardenSection({
  title,
  subtitle,
  blossoms,
  activeBlossomIndex,
  onSelectBlossom,
}: GardenSectionProps) {
  const active = activeBlossomIndex >= 0 ? blossoms[activeBlossomIndex] : null;

  return (
    <section
      id="garden"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-between"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-2xl mx-auto px-4 py-3 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          Interactive 3D Sanctuary
        </p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.1] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          {title}
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#f0e4eb] leading-relaxed text-shadow-soft">
          {subtitle}
        </p>
      </motion.div>

      {/* Open unobstructed viewport showcasing the moonlit 3D cherry blossom trees, lake & clickable glowing flowers */}
      <div className="min-h-[24vh] sm:min-h-[34vh] flex items-center justify-center w-full py-6 sm:py-8">
        <AnimatePresence mode="wait">
          {active && (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-2xl px-5 sm:px-7 py-4 sm:py-5 max-w-md w-full text-center"
            >
              <p
                className="text-xs font-mono-tabular font-medium tracking-[0.18em] uppercase"
                style={{ color: active.color }}
              >
                {active.name}
              </p>
              <p className="font-display italic text-2xl sm:text-3xl text-[#fffaf7] mt-2 leading-snug">
                &ldquo;{active.message}&rdquo;
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* High-contrast accessible Blossom Selector dock */}
      <div className="w-full max-w-3xl glass-panel rounded-2xl p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {blossoms.map((b, idx) => {
            const selected = idx === activeBlossomIndex;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBlossom(idx)}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] ${
                  selected
                    ? 'bg-[#f0b6ad]/28 text-[#fffaf7] border border-[#f6dca6]/75 font-medium'
                    : 'bg-[#13142d]/88 text-[#eee3ea] border border-white/20 hover:border-[#f0b6ad]/55 hover:text-white'
                }`}
              >
                <Flower2 className="w-3.5 h-3.5" style={{ color: b.color }} aria-hidden="true" />
                <span>{b.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
