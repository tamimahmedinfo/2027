import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';

interface MessageInBottleProps {
  message: string;
  partnerOne: string;
  partnerTwo: string;
  onBurst: (kind: 'hearts' | 'petals' | 'stars' | 'kisses') => void;
  onPlayChime: (freq?: number) => void;
}

export function MessageInBottle({
  message,
  partnerOne,
  partnerTwo,
  onBurst,
  onPlayChime,
}: MessageInBottleProps) {
  const [opened, setOpened] = useState(false);

  const handleOpenBottle = () => {
    setOpened(true);
    onBurst('stars');
    onPlayChime(659.25);
  };

  return (
    <div className="space-y-5">
      <div className="text-center max-w-xl mx-auto">
        <h3 className="font-display text-3xl text-[#fff9f6]">Message in a Bottle</h3>
        <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
          A tiny glowing bottle drifts across the moonlit sea carrying a secret note written just
          for you. Tap the bottle to uncork it.
        </p>
      </div>

      {/* Animated Moonlit Ocean Scene */}
      <div className="relative mx-auto w-full max-w-2xl h-[270px] sm:h-[330px] rounded-3xl overflow-hidden border border-[#f6dca6]/35 bg-gradient-to-b from-[#0a0f2c] via-[#131842] to-[#081632] shadow-[0_26px_70px_-18px_rgba(0,0,0,0.85)]">
        {/* Glowing moon & reflection */}
        <div
          className="absolute top-6 right-10 w-16 h-16 rounded-full"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #fff8e6, #f0d7a8 65%, #c5a373 100%)',
            boxShadow: '0 0 46px rgba(246, 220, 166, 0.55)',
          }}
        />
        <div
          className="absolute bottom-[82px] right-8 w-20 h-20 rounded-full opacity-35 blur-md"
          style={{ background: 'radial-gradient(ellipse, #f6dca6, transparent 70%)' }}
        />

        {/* Twinkling stars */}
        {[
          { left: '12%', top: '16%' },
          { left: '26%', top: '28%' },
          { left: '42%', top: '12%' },
          { left: '58%', top: '22%' },
          { left: '72%', top: '14%' },
          { left: '18%', top: '42%' },
          { left: '64%', top: '38%' },
        ].map((st, idx) => (
          <span
            key={idx}
            className="absolute text-[#fff4d8] text-xs opacity-80"
            style={{ left: st.left, top: st.top }}
          >
            ✦
          </span>
        ))}

        {/* Drifting & Bobbing Bottle Button */}
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.button
              key="bottle-floating"
              type="button"
              onClick={handleOpenBottle}
              initial={{ opacity: 0, x: -90 }}
              animate={{
                opacity: 1,
                x: 0,
                y: [0, -10, 0, -6, 0],
                rotate: [-8, -2, -9, -3, -8],
              }}
              exit={{ opacity: 0, scale: 1.2, y: -50 }}
              transition={{
                x: { duration: 1.4, ease: [0.16, 1, 0.3, 1] },
                y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="absolute bottom-[74px] left-1/2 -translate-x-1/2 z-10 flex flex-col items-center cursor-pointer focus-visible:outline-none"
            >
              <div className="relative flex flex-col items-center">
                {/* Cork */}
                <div className="w-6 h-4 rounded-t-md bg-gradient-to-b from-[#d8a774] to-[#9b683e] border border-[#f6dca6]/45" />
                {/* Neck */}
                <div className="w-7 h-6 bg-[#cbe9ff]/28 border-x border-[#e5f4ff]/55" />
                {/* Body containing rolled glowing letter */}
                <div
                  className="relative w-20 h-28 rounded-t-[28px] rounded-b-[18px] border border-[#e5f4ff]/65 flex items-center justify-center overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(190,226,255,0.4) 0%, rgba(120,175,235,0.22) 55%, rgba(246,220,166,0.22) 100%)',
                    boxShadow:
                      '0 0 28px rgba(185,222,255,0.45), inset 0 2px 12px rgba(255,255,255,0.35)',
                  }}
                >
                  {/* Rolled parchment inside */}
                  <div className="w-6 h-16 rounded-md bg-gradient-to-b from-[#fff6e5] to-[#e9cfb0] rotate-12 border border-[#b88b62]/60 shadow-[0_0_12px_rgba(246,220,166,0.7)] flex items-center justify-center">
                    <span className="w-full h-1.5 bg-[#c96f85]" />
                  </div>
                </div>
              </div>
              <span className="mt-2 px-3.5 py-1 rounded-full bg-[#070a1c]/85 border border-[#f6dca6]/45 text-[11px] font-mono-tabular text-[#f6dca6] whitespace-nowrap">
                Tap Bottle to Open
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="bottle-letter"
              initial={{ opacity: 0, scale: 0.86, y: 26 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-3 sm:inset-x-10 top-4 sm:top-6 bottom-10 sm:bottom-12 z-20 rounded-2xl p-4 sm:p-7 flex flex-col justify-between text-[#2a1a2e] shadow-[0_24px_65px_-12px_rgba(0,0,0,0.85)] overflow-y-auto"
              style={{
                background: 'linear-gradient(155deg, #fffaf2 0%, #f7ebd8 65%, #efe0cb 100%)',
                border: '1px solid rgba(226, 178, 128, 0.78)',
              }}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#8f4c63]">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Found Across the Sea</span>
                </span>
                <span>For {partnerTwo}</span>
              </div>

              <p className="font-display italic text-xl sm:text-2xl leading-relaxed text-[#2b1a2e] my-3">
                &ldquo;{message}&rdquo;
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#8f4c63]/20">
                <span className="font-display text-lg text-[#8f4c63]">
                  — Always yours, {partnerOne} ♥
                </span>
                <button
                  type="button"
                  onClick={() => setOpened(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2b1a2e]/10 hover:bg-[#2b1a2e]/20 text-[11px] text-[#2b1a2e] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Float Again</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated SVG Moonlit Ocean Waves */}
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 right-0 w-full h-[98px] pointer-events-none"
        >
          <motion.path
            d="M0,45 C180,85 360,15 540,52 C720,88 940,18 1200,48 L1200,120 L0,120 Z"
            fill="rgba(26, 52, 108, 0.72)"
            animate={{ x: [0, -24, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M0,62 C210,30 420,96 680,58 C900,26 1050,82 1200,60 L1200,120 L0,120 Z"
            fill="rgba(14, 34, 78, 0.88)"
            animate={{ x: [0, 22, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path
            d="M0,84 C260,64 520,104 780,80 C980,62 1100,90 1200,82 L1200,120 L0,120 Z"
            fill="rgba(9, 22, 54, 0.96)"
          />
        </svg>
      </div>
    </div>
  );
}
