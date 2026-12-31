import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import type { SpecialDateNote } from '../data/keepsakesStore';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface SpecialCalendarProps {
  dates: Record<string, SpecialDateNote>;
  onBurst: (kind: 'hearts' | 'petals' | 'stars' | 'kisses') => void;
  onPlayChime: (freq?: number) => void;
}

export function SpecialCalendar({ dates, onBurst, onPlayChime }: SpecialCalendarProps) {
  const [month, setMonth] = useState(0); // January 2027
  const [selectedKey, setSelectedKey] = useState<string>('2027-01-01');

  const firstDay = new Date(2027, month, 1).getDay();
  const daysInMonth = new Date(2027, month + 1, 0).getDate();

  const makeKey = (m: number, d: number) =>
    `2027-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const selectedEntry = dates[selectedKey];
  const [, selM, selD] = selectedKey.split('-');
  const selectedLabel = `${MONTHS[Number(selM) - 1]} ${Number(selD)}, 2027`;

  return (
    <div className="space-y-6">
      <div className="text-center max-w-xl mx-auto">
        <h3 className="font-display text-3xl text-[#fff9f6]">Our Special 2027 Calendar</h3>
        <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
          Glowing dates hold a memory or secret message. Click any marked day to reveal what waits inside.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6 items-start">
        {/* Calendar Grid */}
        <div className="rounded-2xl border border-white/14 bg-[#101128] p-3 sm:p-5 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setMonth((m) => (m - 1 + 12) % 12)}
              aria-label="Previous month"
              className="glass-btn-secondary w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <p className="font-display text-2xl text-[#f6dca6]">
              {MONTHS[month]} 2027
            </p>
            <button
              type="button"
              onClick={() => setMonth((m) => (m + 1) % 12)}
              aria-label="Next month"
              className="glass-btn-secondary w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center mb-2">
            {WEEKDAYS.map((w) => (
              <span key={w} className="text-[9px] sm:text-[10px] font-mono-tabular uppercase text-[#bfb0bd]">
                {w}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {Array.from({ length: firstDay }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const key = makeKey(month, day);
              const special = Boolean(dates[key]);
              const isSelected = selectedKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedKey(key);
                    if (special) {
                      onBurst('petals');
                      onPlayChime(659.25);
                    }
                  }}
                  className={`relative aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-mono-tabular transition-all cursor-pointer border ${
                    isSelected
                      ? 'border-[#f6dca6] bg-[#f6dca6]/22 text-white scale-105'
                      : special
                        ? 'border-[#f0b6ad]/55 bg-[#d98499]/22 text-[#fff8f4] hover:border-[#f6dca6]'
                        : 'border-white/8 bg-[#161734]/60 text-[#dfd3dc] hover:bg-white/10'
                  }`}
                >
                  <span>{day}</span>
                  {special && (
                    <span className="text-[9px] leading-none mt-0.5">{dates[key].emoji}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Viewer (Read-Only) */}
        <div className="rounded-2xl border border-[#f0b6ad]/30 bg-[#141330] p-5 space-y-4">
          <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#f6dca6]">
            {selectedLabel}
          </p>

          <AnimatePresence mode="wait">
            {selectedEntry ? (
              <motion.div
                key={`view-${selectedKey}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-3"
              >
                <h4 className="font-display text-2xl sm:text-3xl text-[#fff9f6] flex items-center gap-2">
                  <span>{selectedEntry.emoji}</span>
                  <span>{selectedEntry.title}</span>
                </h4>
                <p className="font-display italic text-xl text-[#fff4ee] leading-relaxed">
                  &ldquo;{selectedEntry.note}&rdquo;
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={`empty-${selectedKey}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="py-6 space-y-2"
              >
                <p className="text-xs text-[#d6c8d2] flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#f0b6ad]" />
                  <span>No special memory saved for this day.</span>
                </p>
                <p className="text-xs text-[#a998a8]">
                  Tap any glowing date marked with an icon to open its hidden note.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
