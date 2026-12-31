import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Globe, Menu, Play, X } from 'lucide-react';
import { CHAPTER_ITEMS, NAV_ITEMS, SectionId } from '../config/universeConfig';
import type { UiLanguage, UiStrings } from '../data/uiStrings';

interface NavigationProps {
  wordmark: string;
  activeSection: SectionId;
  visibleChapters?: { id: SectionId; label: string; number: string }[];
  visibleNavItems?: { id: SectionId; label: string }[];
  language: UiLanguage;
  strings: UiStrings;
  tourActive: boolean;
  onToggleLanguage: () => void;
  onToggleTour: () => void;
  onNavigate: (id: SectionId) => void;
}

export function Navigation({
  wordmark,
  activeSection,
  visibleChapters = CHAPTER_ITEMS,
  visibleNavItems = NAV_ITEMS,
  language,
  strings,
  tourActive,
  onToggleLanguage,
  onToggleTour,
  onNavigate,
}: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  // GPU-composited scroll progress bar (zero React re-renders during scroll)
  useEffect(() => {
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const currentChapter =
    visibleChapters.find((c) => c.id === activeSection) ?? visibleChapters[0] ?? CHAPTER_ITEMS[0];

  const handleSelect = (id: SectionId) => {
    setMobileOpen(false);
    setChaptersOpen(false);
    onNavigate(id);
  };

  const handleWordmarkTap = () => {
    handleSelect('home');
  };

  return (
    <>
      {/* Sleek top reading progress bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-white/6"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#f0b6ad] via-[#f6dca6] to-[#d8b4fe]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <header className="fixed top-0 left-0 right-0 z-40 px-2.5 sm:px-8 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 sm:py-3.5">
        <div
          className="mx-auto max-w-[1280px] flex items-center justify-between gap-2 sm:gap-5 px-3 sm:px-6 py-2 sm:py-2.5 rounded-full"
          style={{
            background: 'rgba(8, 9, 24, 0.94)',
            border: '1px solid rgba(240, 182, 173, 0.3)',
            boxShadow:
              '0 16px 42px -14px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 246, 240, 0.1)',
          }}
        >
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={handleWordmarkTap}
            className="font-display italic text-lg min-[400px]:text-xl sm:text-[1.45rem] tracking-wide text-[#fff8f4] hover:text-[#f6dca6] transition-colors whitespace-nowrap min-w-0 truncate max-w-[130px] min-[400px]:max-w-[175px] sm:max-w-[260px] lg:max-w-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] rounded"
          >
            {wordmark}
          </button>

          {/* Zone 2: Clean single-line typography nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-4"
          >
            {visibleNavItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative py-1 text-[13px] tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] rounded ${
                    active ? 'text-[#fffaf6] font-medium' : 'text-[#e3d7df] hover:text-[#f6dca6]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#f0b6ad] to-[#f6dca6]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Chapter jump menu + tour + language */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              title={strings.langToggleTitle}
              aria-label={strings.langToggleTitle}
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-mono-tabular whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
            >
              <Globe className="w-3.5 h-3.5 text-[#f0b6ad]" aria-hidden="true" />
              <span className="text-[#fff8f4]">{language === 'en' ? 'বাং' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTour}
              title={tourActive ? strings.tourClose : strings.navStartTour}
              aria-pressed={tourActive}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] ${
                tourActive
                  ? 'bg-[#f6dca6]/22 border border-[#f6dca6]/55 text-[#f6dca6]'
                  : 'glass-btn-secondary text-[#fff8f4]'
              }`}
            >
              <Play className="w-3 h-3 fill-current" aria-hidden="true" />
              <span>{tourActive ? strings.navTourActive : strings.navStartTour}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setChaptersOpen((prev) => !prev);
              }}
              aria-expanded={chaptersOpen}
              aria-label={strings.navChaptersTitle}
              className="glass-btn-secondary inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full text-xs tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
            >
              <Compass className="w-3.5 h-3.5 text-[#f6dca6]" aria-hidden="true" />
              <span className="font-mono-tabular text-[11px] text-[#f6dca6]">
                {currentChapter.number}/{visibleChapters.length}
              </span>
              <span className="hidden lg:inline max-w-[110px] truncate text-[#fff8f4]">
                {currentChapter.label}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setChaptersOpen(false);
                setMobileOpen((prev) => !prev);
              }}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="glass-btn-secondary xl:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Compact Chapter Jump Menu (Desktop & Mobile) */}
      <AnimatePresence>
        {chaptersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-ui-modal="true"
            className="fixed inset-0 z-40 bg-[#03030c]/55"
            onClick={() => setChaptersOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="fixed inset-x-3 sm:left-auto sm:right-8 top-[max(4.5rem,calc(env(safe-area-inset-top)+4rem))] sm:w-[390px] max-h-[calc(100dvh-5.75rem)] overflow-y-auto glass-panel rounded-3xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
                  {strings.navChapters} ({visibleChapters.length})
                </p>
                <button
                  type="button"
                  onClick={() => setChaptersOpen(false)}
                  aria-label={strings.navClose}
                  className="text-[#ded2db] hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {visibleChapters.map((chapter) => {
                  const active = activeSection === chapter.id;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => handleSelect(chapter.id)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#f0b6ad]/22 border border-[#f6dca6]/45 text-[#fffaf7]'
                          : 'border border-transparent text-[#e8dce3] hover:bg-white/6 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono-tabular text-[11px] shrink-0 ${
                            active ? 'text-[#f6dca6]' : 'text-[#c9b4c4]'
                          }`}
                        >
                          {chapter.number}
                        </span>
                        <span className="font-display text-lg leading-tight truncate">
                          {chapter.label}
                        </span>
                      </div>
                      {active && (
                        <span className="text-[10px] font-mono-tabular text-[#f0b6ad] shrink-0">
                          Now
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile animated drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            data-ui-modal="true"
            className="fixed inset-x-3 top-[max(4.5rem,calc(env(safe-area-inset-top)+4rem))] z-40 xl:hidden glass-panel rounded-2xl p-4 sm:p-5 max-h-[calc(100dvh-5.75rem)] overflow-y-auto"
          >
            <nav className="flex flex-col divide-y divide-white/12" aria-label="Mobile navigation">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onToggleTour();
                }}
                className="pb-3 mb-1 flex items-center gap-2 text-sm text-[#f6dca6] cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{tourActive ? strings.tourClose : strings.navStartTour}</span>
              </button>
              {visibleChapters.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`py-2.5 text-left flex items-center justify-between transition-colors cursor-pointer ${
                      active ? 'text-[#f6dca6] font-medium' : 'text-[#f2e8ed] hover:text-[#fad7de]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono-tabular text-[11px] text-[#c9b4c4]">
                        {item.number}
                      </span>
                      <span className="font-display text-xl">{item.label}</span>
                    </span>
                    {active && (
                      <span className="text-xs font-mono-tabular text-[#f0b6ad]">Current</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
