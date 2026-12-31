import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Heart, Palette, Sparkles, Star, Wand2, X } from 'lucide-react';
import { type SkyMood } from '../three/UniverseEngine';

interface MagicSurpriseBarProps {
  mood: SkyMood;
  onChangeMood: (mood: SkyMood) => void;
  onSendKissShower: () => void;
  onReleaseLantern: () => void;
  onShootingStars: () => void;
  onRandomCompliment: () => void;
}

const MOODS: { id: SkyMood; label: string; dot: string }[] = [
  { id: 'blush', label: 'Rose Dusk', dot: '#f0b6ad' },
  { id: 'champagne', label: 'Champagne Gold', dot: '#f6dca6' },
  { id: 'aurora', label: 'Lavender Aurora', dot: '#b4a5ff' },
];

export function MagicSurpriseBar({
  mood,
  onChangeMood,
  onSendKissShower,
  onReleaseLantern,
  onShootingStars,
  onRandomCompliment,
}: MagicSurpriseBarProps) {
  const [open, setOpen] = useState(false);

  return (
    <div
      data-ui-modal="true"
      className="fixed bottom-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.75rem))] right-[max(0.75rem,env(safe-area-inset-right))] sm:right-4 z-40 flex flex-col items-end gap-2.5"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel w-[min(268px,calc(100vw-1.5rem))] max-h-[60dvh] overflow-y-auto rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-lg text-[#f6dca6]">Little Magic Box</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close magic box"
                className="p-1 text-[#d6c8d2] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={onSendKissShower}
                className="glass-btn-secondary w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs text-[#fff8f4] cursor-pointer text-left"
              >
                <Heart className="w-3.5 h-3.5 text-[#f6a9bc] fill-[#f6a9bc]/60 shrink-0" />
                <span>Shower Hearts &amp; Kisses</span>
              </button>

              <button
                type="button"
                onClick={onReleaseLantern}
                className="glass-btn-secondary w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs text-[#fff8f4] cursor-pointer text-left"
              >
                <Flame className="w-3.5 h-3.5 text-[#f6dca6] shrink-0" />
                <span>Release 3D Wish Lantern</span>
              </button>

              <button
                type="button"
                onClick={onShootingStars}
                className="glass-btn-secondary w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs text-[#fff8f4] cursor-pointer text-left"
              >
                <Star className="w-3.5 h-3.5 text-[#c7d5ff] shrink-0" />
                <span>Wish on Shooting Stars</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onRandomCompliment();
                  setOpen(false);
                }}
                className="glass-btn-secondary w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs text-[#fff8f4] cursor-pointer text-left"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#fad7de] shrink-0" />
                <span>Pop a Sweet Note</span>
              </button>
            </div>

            <div className="pt-2 border-t border-white/12 space-y-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular uppercase tracking-[0.12em] text-[#d6c8d2]">
                <Palette className="w-3 h-3" />
                <span>Sky Mood</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeMood(m.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] border transition-colors cursor-pointer ${
                      mood === m.id
                        ? 'border-[#f6dca6]/65 bg-[#f6dca6]/18 text-[#fff9f5]'
                        : 'border-white/14 bg-[#0b0c1e] text-[#d6c8d2] hover:text-white'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: m.dot }}
                    />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="glass-btn-primary inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs font-medium tracking-[0.04em] cursor-pointer whitespace-nowrap shrink-0"
      >
        <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Surprises</span>
      </button>
    </div>
  );
}
