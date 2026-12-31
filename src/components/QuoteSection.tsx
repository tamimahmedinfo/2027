import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Copy, Shuffle } from 'lucide-react';
import { RomanticPoem } from '../config/universeConfig';

interface QuoteSectionProps {
  title: string;
  subtitle: string;
  items: RomanticPoem[];
  onCycleEffect: () => void;
}

export function QuoteSection({ title, subtitle, items, onCycleEffect }: QuoteSectionProps) {
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!items || items.length === 0) return null;

  const safeIndex = index % items.length;
  const current = items[safeIndex];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % items.length);
    setCopied(false);
    onCycleEffect();
  };

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + items.length) % items.length);
    setCopied(false);
    onCycleEffect();
  };

  const handleRandom = () => {
    if (items.length <= 1) return;
    let next = safeIndex;
    while (next === safeIndex) {
      next = Math.floor(Math.random() * items.length);
    }
    setIndex(next);
    setCopied(false);
    onCycleEffect();
  };

  const handleCopy = async () => {
    const text = `${current.lines.join('\n')}\n— ${current.author}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="poems"
      className="relative w-full py-20 sm:py-24 px-5 sm:px-8 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-3xl text-center"
      >
        <div
          className="mx-auto max-w-xl px-4 py-2 mb-8 rounded-2xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(6,6,18,0.58) 0%, rgba(6,6,18,0) 78%)',
          }}
        >
          <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
            {title}
          </p>
          <p className="mt-2 text-sm text-[#e9dde4] text-shadow-soft">{subtitle}</p>
        </div>

        {/* Clickable Interactive Poem Card */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Show next romantic poem"
          className="group glass-panel relative w-full rounded-3xl px-5 sm:px-14 py-8 sm:py-14 text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1 hover:border-[#f6dca6]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
        >
          <div className="flex items-center justify-center gap-2 text-xs font-mono-tabular tracking-[0.2em] uppercase text-[#f0b6ad]">
            <span>{current.label}</span>
            <span aria-hidden="true">·</span>
            <span>
              {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          </div>

          <div className="min-h-[120px] sm:min-h-[136px] flex items-center justify-center my-6">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={current.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="font-display italic text-[clamp(1.65rem,3.6vw,2.6rem)] leading-[1.36] text-[#fff9f5] [text-wrap:balance]"
              >
                {current.lines.map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
              </motion.blockquote>
            </AnimatePresence>
          </div>

          <div className="flex flex-col items-center gap-2">
            <span className="h-px w-16 bg-gradient-to-r from-transparent via-[#f6dca6]/70 to-transparent" />
            <p className="text-sm font-mono-tabular text-[#f6dca6] tracking-[0.08em]">
              — {current.author}
            </p>
            <p className="mt-2 text-xs text-[#d6c8d2] group-hover:text-[#fff5ef] transition-colors">
              Click card for the next poem
            </p>
          </div>
        </button>

        {/* Functional Poem Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous poem"
            className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="glass-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Next Poem</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleRandom}
            className="glass-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#f6dca6]" aria-hidden="true" />
            <span>Random</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="glass-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span className="text-emerald-200">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#f0b6ad]" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </section>
  );
}
