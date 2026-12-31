import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import type { UiStrings } from '../data/uiStrings';

interface StoryTourBarProps {
  active: boolean;
  paused: boolean;
  currentNumber: string;
  currentLabel: string;
  index: number;
  total: number;
  speedSec: number;
  strings: UiStrings;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onCycleSpeed: () => void;
  onClose: () => void;
}

export function StoryTourBar({
  active,
  paused,
  currentNumber,
  currentLabel,
  index,
  total,
  speedSec,
  strings,
  onTogglePause,
  onPrev,
  onNext,
  onCycleSpeed,
  onClose,
}: StoryTourBarProps) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          data-ui-modal="true"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35 }}
          className="fixed bottom-[max(8rem,calc(env(safe-area-inset-bottom)+7.25rem))] md:bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[46] w-[calc(100%-1.5rem)] max-w-md rounded-full px-2.5 sm:px-3 py-2 flex items-center justify-between gap-1.5 sm:gap-2"
          style={{
            background: 'rgba(10, 11, 28, 0.96)',
            border: '1px solid rgba(246, 220, 166, 0.42)',
            boxShadow: '0 18px 46px -14px rgba(0,0,0,0.92)',
          }}
        >
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              aria-label={strings.tourPrev}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#e8dce3] hover:text-[#f6dca6] hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={paused ? strings.tourPlay : strings.tourPause}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center bg-gradient-to-br from-[#d88394] to-[#7f57a8] text-[#fffaf7] cursor-pointer"
            >
              {paused ? (
                <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label={strings.tourNext}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#e8dce3] hover:text-[#f6dca6] hover:bg-white/10 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-w-0 flex-1 text-center px-1">
            <p className="text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-[#f6dca6] truncate">
              {strings.tourChapter} {currentNumber} · {index + 1}/{total}
            </p>
            <p className="text-xs text-[#fff8f4] truncate">{currentLabel}</p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onCycleSpeed}
              title="Change auto-scroll speed"
              className="px-2 py-1 rounded-full border border-white/16 text-[10px] font-mono-tabular text-[#f6dca6] hover:bg-white/10 cursor-pointer"
            >
              {speedSec}s
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={strings.tourClose}
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[#d6c8d2] hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
