import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface OpeningOverlayProps {
  visible: boolean;
  isLoading: boolean;
  lineOne: string;
  lineTwo: string;
  prompt: string;
  cta: string;
  onEnter: () => void;
}

export function OpeningOverlay({
  visible,
  isLoading,
  lineOne,
  prompt,
  cta,
  onEnter,
}: OpeningOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="opening-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 h-[100dvh] overflow-y-auto flex flex-col items-center justify-between px-4 sm:px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] md:py-16 pointer-events-auto"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(16,13,36,0.16) 0%, rgba(5,5,16,0.68) 62%, rgba(5,5,16,0.94) 100%)',
          }}
        >
          {/* Top quiet date line */}
          <motion.p
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.9 }}
            className="text-[11px] sm:text-xs tracking-[0.24em] sm:tracking-[0.28em] uppercase text-[#f4d4a2] font-mono-tabular text-shadow-soft shrink-0"
          >
            New Year&apos;s Eve · 2027
          </motion.p>

          {/* Center framing leaves the floating 3D crystal heart glowing unobstructed */}
          <div className="flex-1 min-h-[10vh] max-h-[30vh]" aria-hidden="true" />

          {/* Bottom poetic invitation with strong soft legibility halo */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center max-w-2xl w-full px-3 sm:px-4 py-4 sm:py-5 rounded-3xl shrink-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 76%)',
            }}
          >
            <h1 className="font-display text-[clamp(1.85rem,7.2vw,3.5rem)] leading-[1.14] font-normal text-[#fff9f6] [text-wrap:balance] text-shadow-hero">
              <span className="block">{lineOne}</span>
            </h1>

            <p className="mt-3.5 sm:mt-5 text-sm sm:text-base text-[#ece0e7] tracking-wide text-shadow-soft">
              {prompt}
            </p>

            <button
              type="button"
              onClick={onEnter}
              disabled={isLoading}
              className="glass-btn-primary mt-5 sm:mt-8 inline-flex items-center gap-2.5 sm:gap-3 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
            >
              <span>{isLoading ? 'Preparing Stars...' : cta}</span>
              <Heart className="w-4 h-4 fill-[#fff6f2] text-[#fff6f2]" aria-hidden="true" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
