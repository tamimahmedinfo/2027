import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { StoryMilestone } from '../config/universeConfig';
import { SafeImage } from './SafeImage';

interface StorySectionProps {
  title: string;
  subtitle: string;
  milestones: StoryMilestone[];
}

export function StorySection({
  title,
  subtitle,
  milestones,
}: StorySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const selected = selectedIndex !== null ? milestones[selectedIndex] : null;

  const openViewer = (index: number) => {
    setSelectedIndex(index);
  };

  const closeViewer = () => {
    setSelectedIndex(null);
  };

  const navigate = (delta: number) => {
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex + delta + milestones.length) % milestones.length);
  };

  return (
    <section
      id="story"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8"
    >
      <div className="mx-auto max-w-[1200px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto mb-16 px-4 py-3 rounded-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(6,6,18,0.58) 0%, rgba(6,6,18,0) 78%)',
          }}
        >
          <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
            {milestones.length} Chapters Together
          </p>
          <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.1] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
            {title}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#ebe0e7] leading-relaxed text-shadow-soft">
            {subtitle}
          </p>
        </motion.div>

        {/* Central luminous constellation timeline spine (desktop) */}
        <div className="relative">
          <div
            className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#f0b6ad]/55 to-transparent"
            aria-hidden="true"
          />

          <div className="space-y-10 md:space-y-14">
            {milestones.map((m, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  className={`relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center ${
                    isLeft ? '' : 'md:[&>*:first-child]:order-2'
                  }`}
                >
                  {/* Card column */}
                  <div className={`${isLeft ? 'md:pr-12' : 'md:pl-12'}`}>
                    <button
                      type="button"
                      onClick={() => openViewer(idx)}
                      className="group glass-panel w-full text-left rounded-2xl overflow-hidden transition-transform duration-300 hover:-translate-y-1.5 hover:border-[#f6dca6]/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <SafeImage
                          src={m.image}
                          alt={m.title}
                          fallbackTitle={m.title}
                          className={`w-full h-full object-cover ${idx === 0 ? 'object-top' : idx === 6 ? 'object-[50%_55%]' : idx === 7 ? 'object-[50%_38%]' : ''} transition-transform duration-700 group-hover:scale-105`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#070818]/94 via-[#070818]/36 to-transparent" />
                        <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-tabular tracking-[0.14em] uppercase text-[#fff3ee] text-shadow-soft">
                            {m.chapter} · {m.location}
                          </span>
                          <span className="text-[#f6dca6] font-medium whitespace-nowrap text-shadow-soft">
                            Open →
                          </span>
                        </div>
                      </div>

                      <div className="p-6">
                        <p className="text-xs font-mono-tabular text-[#f3bfb6]">
                          {m.date}
                        </p>
                        <h3 className="font-display text-2xl sm:text-[1.9rem] leading-tight text-[#fff9f5] mt-1.5">
                          {m.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[#e3d7df] leading-relaxed line-clamp-3">
                          {m.message}
                        </p>
                      </div>
                    </button>
                  </div>

                  {/* Empty opposite space on desktop so timeline feels airy */}
                  <div className="hidden md:block" aria-hidden="true" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-screen Animated Memory Viewer Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="memory-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            data-ui-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#04040e]/92"
            onClick={closeViewer}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel relative w-full max-w-4xl max-h-[90dvh] overflow-y-auto rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-7 relative min-h-[200px] sm:min-h-[260px] md:min-h-[440px] aspect-[16/10] md:aspect-auto">
                  <SafeImage
                    src={selected.image}
                    alt={selected.title}
                    fallbackTitle={selected.title}
                    className="w-full h-full object-cover md:rounded-l-3xl"
                  />
                </div>

                <div className="md:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-mono-tabular tracking-[0.18em] uppercase text-[#f6dca6]">
                        Chapter {selected.chapter}
                      </span>
                      <button
                        type="button"
                        onClick={closeViewer}
                        aria-label="Close memory viewer"
                        className="glass-btn-secondary w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-5">
                      <p className="text-xs font-mono-tabular text-[#f0b6ad]">
                        {selected.date} · {selected.location}
                      </p>
                      <h3 className="font-display text-3xl sm:text-4xl text-[#fff9f5] leading-tight mt-2">
                        {selected.title}
                      </h3>
                      <p className="mt-5 text-sm sm:text-[15px] text-[#ebe0e7] leading-relaxed">
                        {selected.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/14">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(-1)}
                        aria-label="Previous memory"
                        className="glass-btn-secondary w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(1)}
                        aria-label="Next memory"
                        className="glass-btn-secondary w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-[11px] font-mono-tabular text-[#d9cbd5]">
                      {String((selectedIndex ?? 0) + 1).padStart(2, '0')} / {String(milestones.length).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
