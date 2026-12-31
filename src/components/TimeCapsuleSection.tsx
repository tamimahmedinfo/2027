import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Hourglass, Lock, MailOpen, Sparkles } from 'lucide-react';
import type { TimeCapsuleData } from '../data/keepsakesStore';
import type { UiStrings } from '../data/uiStrings';
import type { BurstEvent } from './CelebrationBurst';

interface TimeCapsuleSectionProps {
  capsule: TimeCapsuleData;
  strings: UiStrings;
  onBurst: (kind: BurstEvent['kind']) => void;
  onPlayChime: (freq?: number) => void;
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export function TimeCapsuleSection({
  capsule,
  strings,
  onBurst,
  onPlayChime,
}: TimeCapsuleSectionProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = useMemo(() => {
    const parsed = new Date(capsule.unlockDateISO).getTime();
    return Number.isNaN(parsed) ? new Date('2028-01-01T00:00:00+06:00').getTime() : parsed;
  }, [capsule.unlockDateISO]);

  const diffMs = Math.max(0, targetMs - nowMs);
  const isUnlocked = diffMs === 0;

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  const seconds = Math.floor((diffMs / 1000) % 60);

  const formattedUnlockDate = useMemo(() => {
    return new Date(targetMs).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [targetMs]);

  const handleOpen = () => {
    if (!isUnlocked) return;
    setOpened(true);
    onBurst('petals');
    onPlayChime(659.25);
    window.setTimeout(() => onPlayChime(880), 180);
  };

  return (
    <section
      id="time-capsule"
      className="relative min-h-[100svh] w-full py-20 sm:py-24 px-4 sm:px-6 flex flex-col items-center justify-center"
    >
      <div className="w-full max-w-3xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-3"
        >
          <p className="inline-flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#f6dca6]">
            <Hourglass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isUnlocked ? strings.capsuleUnlockedBadge : strings.capsuleLockedBadge}</span>
          </p>
          <h2 className="font-display text-4xl sm:text-5xl text-[#fffaf7] leading-tight text-shadow-hero">
            {capsule.title}
          </h2>
          <p className="text-sm sm:text-base text-[#e6d8e1] max-w-xl mx-auto leading-relaxed">
            {capsule.subtitle}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!isUnlocked || !opened ? (
            <motion.div
              key="capsule-sealed"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45 }}
              className="glass-panel rounded-3xl p-5 sm:p-10 text-center space-y-5 sm:space-y-6 border-[#f6dca6]/35"
            >
              {/* Wax Seal */}
              <div className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-[#c96a82] via-[#9e476d] to-[#5e2a50] border-2 border-[#f6dca6]/65 flex flex-col items-center justify-center shadow-[0_18px_42px_-12px_rgba(201,106,130,0.65)]">
                {isUnlocked ? (
                  <MailOpen className="w-7 h-7 text-[#fff8f4]" aria-hidden="true" />
                ) : (
                  <Lock className="w-6 h-6 text-[#fff8f4]" aria-hidden="true" />
                )}
                <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#f6dca6] mt-1">
                  {capsule.sealLabel}
                </span>
              </div>

              {!isUnlocked ? (
                <>
                  <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-lg mx-auto">
                    {[
                      { label: strings.heroDays, val: String(days) },
                      { label: strings.heroHours, val: pad2(hours) },
                      { label: strings.heroMinutes, val: pad2(minutes) },
                      { label: strings.heroSeconds, val: pad2(seconds) },
                    ].map((seg) => (
                      <div
                        key={seg.label}
                        className="rounded-2xl border border-white/12 bg-[#0c0e23]/75 py-3 sm:py-3.5 px-1.5 sm:px-2 min-w-0"
                      >
                        <span className="block font-mono-tabular text-xl min-[400px]:text-2xl sm:text-3xl text-[#fff9f5]">
                          {seg.val}
                        </span>
                        <span className="block text-[9px] sm:text-[10px] font-mono-tabular uppercase tracking-[0.06em] sm:tracking-[0.16em] text-[#d6c8d2] mt-1 truncate">
                          {seg.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="font-display italic text-xl sm:text-2xl text-[#fad7de] leading-relaxed max-w-xl mx-auto">
                    &ldquo;{capsule.lockedMessage}&rdquo;
                  </p>

                  <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
                    {formattedUnlockDate} · {strings.capsuleTeaserNote}
                  </p>
                </>
              ) : (
                <div className="space-y-4">
                  <p className="font-display italic text-2xl text-[#f6dca6]">
                    The moment has finally arrived!
                  </p>
                  <button
                    type="button"
                    onClick={handleOpen}
                    className="glass-btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.12em] uppercase cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>{strings.capsuleOpenSeal}</span>
                  </button>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="capsule-opened"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-3xl p-6 sm:p-11 space-y-5 border-[#f6dca6]/55 bg-gradient-to-br from-[#23183b]/90 to-[#111026]/94"
            >
              <p className="text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#f6dca6]">
                {strings.capsuleSealOpened} · {formattedUnlockDate}
              </p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#fffaf7]">
                {capsule.letterTitle}
              </h3>
              <div className="text-sm sm:text-base text-[#eee0ea] leading-[1.85] whitespace-pre-line">
                {capsule.letterBody}
              </div>
              <p className="pt-4 border-t border-white/12 font-display italic text-2xl text-[#fad7de]">
                {capsule.signature}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
