import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  heading: string;
  subtitle: string;
  countdownTargetISO: string;
  timezoneLabel: string;
  celebrationHeading: string;
  celebrationMessage: string;
  onExploreStory: () => void;
  onTriggerSparkle: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

function computeRemaining(targetISO: string): TimeRemaining {
  const target = new Date(targetISO).getTime();
  const now = Date.now();
  const diff = target - now;
  if (Number.isNaN(target) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isComplete: false };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function HeroSection({
  heading,
  subtitle,
  countdownTargetISO,
  timezoneLabel,
  celebrationHeading,
  celebrationMessage,
  onExploreStory,
  onTriggerSparkle,
}: HeroSectionProps) {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    computeRemaining(countdownTargetISO)
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining(computeRemaining(countdownTargetISO));
    }, 1000);
    return () => window.clearInterval(id);
  }, [countdownTargetISO]);

  const segments = [
    { label: 'Days', value: pad(remaining.days) },
    { label: 'Hours', value: pad(remaining.hours) },
    { label: 'Minutes', value: pad(remaining.minutes) },
    { label: 'Seconds', value: pad(remaining.seconds) },
  ];

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-between pt-24 sm:pt-28 pb-24 sm:pb-20 px-4 sm:px-6 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-3xl mx-auto px-5 py-4 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 76%)',
        }}
      >
        <p className="text-xs tracking-[0.24em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          {timezoneLabel}
        </p>
        <h1 className="font-display text-[clamp(2.6rem,6.4vw,5.25rem)] leading-[1.06] font-normal text-[#fffaf7] mt-3 [text-wrap:balance] text-shadow-hero">
          {remaining.isComplete ? celebrationHeading : heading}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#f0e4eb] max-w-xl mx-auto leading-relaxed [text-wrap:balance] text-shadow-soft">
          {remaining.isComplete ? celebrationMessage : subtitle}
        </p>
      </motion.div>

      {/* Open space showcasing the two intertwined glowing 3D hearts */}
      <div className="h-[14vh] sm:h-[20vh] md:h-[26vh]" aria-hidden="true" />

      {/* Live Countdown anchored gracefully below the hearts */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ delay: 0.15, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl flex flex-col items-center gap-6"
      >
        {remaining.isComplete ? (
          <div className="glass-panel rounded-2xl px-8 py-6 w-full max-w-lg text-center">
            <p className="font-display italic text-3xl text-[#f6dca6]">
              Happy New Year 2027, My Love
            </p>
            <p className="mt-2 text-sm text-[#e9dde4]">
              A brand new year begins right here in our little universe.
            </p>
          </div>
        ) : (
          <div
            aria-label="Countdown to January 1, 2027 Bangladesh time"
            className="glass-panel rounded-2xl px-2 sm:px-8 py-4 sm:py-5 w-full grid grid-cols-4 divide-x divide-[#f0b6ad]/28"
          >
            {segments.map((seg) => (
              <div key={seg.label} className="px-1 sm:px-4 flex flex-col items-center min-w-0">
                <span className="font-mono-tabular text-[clamp(1.35rem,5vw,3.15rem)] leading-none text-[#fff9f5] tracking-tight">
                  {seg.value}
                </span>
                <span className="mt-1.5 sm:mt-2 text-[9px] min-[400px]:text-[10px] sm:text-xs tracking-[0.08em] sm:tracking-[0.18em] uppercase text-[#e6d8e1] truncate max-w-full">
                  {seg.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onExploreStory}
            className="glass-btn-primary inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.08em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
          >
            <span>Explore Our Story</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTriggerSparkle}
            className="glass-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#f6dca6]" aria-hidden="true" />
            <span>Send Starlight</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
