import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Disc3,
  Heart,
  Keyboard,
  Lock,
  Mail,
  MoonStar,
  Pause,
  Play,
  Shuffle,
  Sparkles,
  Waves,
  X,
} from 'lucide-react';
import { REASONS_365, type ReasonEntry } from '../data/reasons365';
import type { DreamItem, KeepsakesData, OpenWhenSixItem } from '../data/keepsakesStore';
import { ScratchSecretCard } from './ScratchSecretCard';
import { MessageInBottle } from './MessageInBottle';
import { SpecialCalendar } from './SpecialCalendar';
import { UnlockMyHeart } from './UnlockMyHeart';
import { LiveTypingLetter } from './LiveTypingLetter';

type CollectionTab =
  | 'reasons'
  | 'timeline'
  | 'song'
  | 'openwhen'
  | 'dreams'
  | 'scratch'
  | 'bottle'
  | 'calendar'
  | 'unlock'
  | 'typing';

const COLLECTION_TABS: {
  id: CollectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'reasons', label: '365 Reasons', icon: Heart },
  { id: 'timeline', label: 'Love Timeline', icon: Clock },
  { id: 'song', label: 'A Song For You', icon: Disc3 },
  { id: 'openwhen', label: 'Open When...', icon: Mail },
  { id: 'dreams', label: 'Future Dreams', icon: MoonStar },
  { id: 'scratch', label: 'Scratch Reveal', icon: Sparkles },
  { id: 'bottle', label: 'Message Bottle', icon: Waves },
  { id: 'calendar', label: 'Special Calendar', icon: Calendar },
  { id: 'unlock', label: 'Unlock My Heart', icon: Lock },
  { id: 'typing', label: 'Live Letter', icon: Keyboard },
];

interface ForeverCollectionSectionProps {
  keepsakes: KeepsakesData;
  partnerOne: string;
  partnerTwo: string;
  songTitle: string;
  songArtist: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onBurst: (kind: 'hearts' | 'petals' | 'stars' | 'kisses') => void;
  onReleaseLantern: (hex: number) => void;
  onPlayChime: (freq?: number) => void;
}

export function ForeverCollectionSection({
  keepsakes,
  partnerOne,
  partnerTwo,
  songTitle,
  songArtist,
  isPlaying,
  onTogglePlay,
  onBurst,
  onReleaseLantern,
  onPlayChime,
}: ForeverCollectionSectionProps) {
  const [tab, setTab] = useState<CollectionTab>('reasons');

  // 365 Reasons state (read-only browsing)
  const dayOfYear = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    return Math.min(365, Math.max(1, Math.floor(diff / 86_400_000)));
  }, []);
  const [reasonIdx, setReasonIdx] = useState(dayOfYear - 1);
  const [vibeFilter, setVibeFilter] = useState<'All' | ReasonEntry['vibe']>('All');

  // Open When modal
  const [activeOpenWhen, setActiveOpenWhen] = useState<OpenWhenSixItem | null>(null);

  // Future Dreams filter (read-only)
  const [dreamFilter, setDreamFilter] = useState<'All' | DreamItem['category']>('All');

  const filteredReasons = useMemo(() => {
    if (vibeFilter === 'All') return REASONS_365;
    return REASONS_365.filter((r) => r.vibe === vibeFilter);
  }, [vibeFilter]);

  const activeReason = filteredReasons[reasonIdx % Math.max(1, filteredReasons.length)];

  const visibleDreams =
    dreamFilter === 'All'
      ? keepsakes.dreams
      : keepsakes.dreams.filter((d) => d.category === dreamFilter);

  return (
    <section
      id="forever-collection"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-3xl mx-auto mb-10 px-4 py-3 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          Ten Extra Pieces of My Heart
        </p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.1] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          Our Forever Keepsake Library
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#f0e4eb] leading-relaxed text-shadow-soft">
          365 reasons to love you, our song, pocket letters, future dreams, a message floating in
          the sea, our special calendar, a secret heart lock, and a live typing love letter.
        </p>
      </motion.div>

      {/* Responsive Tab Bar (scrollable single row on mobile, wrapped on sm+) */}
      <div className="w-full max-w-5xl overflow-x-auto no-scrollbar pb-1 mb-6 sm:mb-7">
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-2 w-max sm:w-full mx-auto px-1">
          {COLLECTION_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  onPlayChime(523.25);
                }}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 rounded-full text-xs sm:text-[13px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'glass-btn-primary font-medium' : 'glass-btn-secondary text-[#ece0e7]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Keepsake Glass Stage */}
      <div className="glass-panel w-full max-w-5xl rounded-3xl p-4 sm:p-9 min-h-[380px] sm:min-h-[430px]">
        <AnimatePresence mode="wait">
          {/* 1. 365 Reasons Why I Love You */}
          {tab === 'reasons' && (
            <motion.div
              key="col-reasons"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 text-center"
            >
              <div>
                <h3 className="font-display text-3xl sm:text-4xl text-[#fff9f6]">
                  365 Reasons Why I Love You
                </h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                  One little truth for every single day of 2027.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {(['All', 'Smile', 'Comfort', 'Magic', 'Forever', 'Cute'] as const).map(
                  (v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setVibeFilter(v);
                        setReasonIdx(0);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-mono-tabular border cursor-pointer ${
                        vibeFilter === v
                          ? 'border-[#f6dca6]/75 bg-[#f6dca6]/20 text-white'
                          : 'border-white/14 bg-[#0d0e22] text-[#d6c8d2]'
                      }`}
                    >
                      {v}
                    </button>
                  )
                )}
              </div>

              {activeReason && (
                <div className="relative max-w-2xl mx-auto rounded-3xl border border-[#f6dca6]/45 bg-gradient-to-br from-[#23193f] via-[#15132e] to-[#261630] p-5 sm:p-10 space-y-4 sm:space-y-5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.8)]">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                    <span className="text-[#f6dca6]">
                      Reason #{String(activeReason.id).padStart(3, '0')} / 365
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/8 border border-white/14 text-[#f3bfb6]">
                      {activeReason.vibe}
                    </span>
                  </div>

                  <p className="font-display italic text-2xl sm:text-4xl text-[#fff9f6] leading-snug min-h-[100px] flex items-center justify-center">
                    &ldquo;{activeReason.text}&rdquo;
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={filteredReasons.length === 0}
                  onClick={() =>
                    setReasonIdx((i) => (i - 1 + filteredReasons.length) % filteredReasons.length)
                  }
                  className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVibeFilter('All');
                    setReasonIdx(dayOfYear - 1);
                  }}
                  className="glass-btn-secondary px-4 py-2 rounded-full text-xs text-[#f6dca6] cursor-pointer"
                >
                  Today&apos;s Reason (#{dayOfYear})
                </button>

                <button
                  type="button"
                  disabled={filteredReasons.length === 0}
                  onClick={() => {
                    setReasonIdx(Math.floor(Math.random() * filteredReasons.length));
                    onPlayChime(659.25);
                  }}
                  className="glass-btn-primary inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium cursor-pointer disabled:opacity-40"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Surprise Reason</span>
                </button>

                <button
                  type="button"
                  disabled={filteredReasons.length === 0}
                  onClick={() => setReasonIdx((i) => (i + 1) % filteredReasons.length)}
                  className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* 2. Our Love Timeline */}
          {tab === 'timeline' && (
            <motion.div
              key="col-timeline"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h3 className="font-display text-3xl text-[#fff9f6]">Our Love Timeline</h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                  Every chapter that brought us here, kept glowing forever.
                </p>
              </div>

              <div className="relative pl-6 sm:pl-8 space-y-5 max-w-2xl mx-auto">
                <div className="absolute left-2 sm:left-3 top-2 bottom-2 w-[2px] bg-gradient-to-b from-[#f6dca6] via-[#f0b6ad] to-[#8765c8]" />
                {keepsakes.timeline.map((item) => (
                  <div
                    key={item.id}
                    className="relative rounded-2xl border border-white/14 bg-[#12122b] p-4 sm:p-5"
                  >
                    <span className="absolute -left-[22px] sm:-left-[26px] top-5 w-3.5 h-3.5 rounded-full bg-[#f6dca6] border-2 border-[#0c0d20] shadow-[0_0_12px_rgba(246,220,166,0.75)]" />
                    <p className="text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#f3bfb6]">
                      {item.date}
                    </p>
                    <h4 className="font-display text-2xl text-[#fff9f6] mt-0.5">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-[#e3d7df] mt-1 leading-relaxed">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 3. A Song For You */}
          {tab === 'song' && (
            <motion.div
              key="col-song"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col md:flex-row items-center justify-center gap-9 py-4 max-w-3xl mx-auto"
            >
              {/* Spinning Glowing Vinyl Disc */}
              <div className="relative w-44 h-44 sm:w-56 sm:h-56 shrink-0 flex items-center justify-center">
                <div
                  className={`w-44 h-44 sm:w-56 sm:h-56 rounded-full border-4 border-[#f6dca6]/35 flex items-center justify-center shadow-[0_20px_60px_-10px_rgba(240,182,173,0.4)] ${
                    isPlaying ? 'animate-spin' : ''
                  }`}
                  style={{
                    animationDuration: '11s',
                    background:
                      'repeating-radial-gradient(circle, #0e0d1d 0px, #0e0d1d 4px, #1c1934 5px, #0b0a18 7px)',
                  }}
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#f6dca6] via-[#eb9eb0] to-[#8f5ca8] flex items-center justify-center border-2 border-[#fff8f4]/70">
                    <Heart className="w-6 h-6 sm:w-7 sm:h-7 text-[#291324] fill-[#291324]" />
                  </div>
                </div>
              </div>

              <div className="text-center md:text-left space-y-4 max-w-md">
                <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#f6dca6]">
                  Dedicated To {partnerTwo}
                </p>
                <h3 className="font-display text-4xl text-[#fff9f6] leading-tight">
                  {songTitle}
                </h3>
                <p className="text-sm text-[#f3bfb6]">{songArtist}</p>

                <p className="font-display italic text-2xl text-[#fff4ee] leading-snug">
                  &ldquo;{keepsakes.songDedication}&rdquo;
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    className="glass-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isPlaying ? 'Pause Our Song' : 'Play Our Song'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. Open When... Letters */}
          {tab === 'openwhen' && (
            <motion.div
              key="col-openwhen"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h3 className="font-display text-3xl text-[#fff9f6]">Open When...</h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                  Handwritten letters waiting quietly whenever your heart needs one.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {keepsakes.openWhenSix.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveOpenWhen(item);
                      onBurst('petals');
                      onPlayChime(659.25);
                    }}
                    className="rounded-2xl border border-[#f0b6ad]/35 bg-gradient-to-br from-[#23193f] to-[#121126] p-5 text-left hover:border-[#f6dca6]/70 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between min-h-[145px]"
                  >
                    <span className="text-2xl">{item.seal}</span>
                    <div className="mt-4">
                      <h4 className="font-display text-2xl text-[#fff9f6] leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#f6dca6] mt-2">Tap to unseal →</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* 5. Our Future Dreams */}
          {tab === 'dreams' && (
            <motion.div
              key="col-dreams"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h3 className="font-display text-3xl text-[#fff9f6]">Our Future Dreams</h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                  Places to wander, cozy nights to steal, and promises waiting in our future.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {(['All', 'Travel', 'Cozy', 'Someday'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDreamFilter(cat)}
                    className={`px-3.5 py-1 rounded-full text-xs border cursor-pointer ${
                      dreamFilter === cat
                        ? 'border-[#f6dca6]/75 bg-[#f6dca6]/20 text-white'
                        : 'border-white/14 bg-[#0d0e22] text-[#d6c8d2]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl mx-auto">
                {visibleDreams.map((d) => (
                  <div
                    key={d.id}
                    className={`rounded-2xl border p-4 flex items-start gap-3 transition-all ${
                      d.done
                        ? 'border-[#f6dca6]/55 bg-[#241c3d]'
                        : 'border-white/14 bg-[#12122b]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        d.done
                          ? 'bg-[#f6dca6] border-[#f6dca6] text-[#281224]'
                          : 'border-white/30 bg-transparent'
                      }`}
                    >
                      {d.done && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <p
                        className={`text-sm leading-snug ${
                          d.done ? 'line-through text-[#cbbcc9]' : 'text-[#fff8f4]'
                        }`}
                      >
                        {d.text}
                      </p>
                      <p className="text-[10px] font-mono-tabular text-[#f3bfb6] mt-1">
                        {d.category}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 6. Scratch to Reveal */}
          {tab === 'scratch' && (
            <motion.div
              key="col-scratch"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="py-2"
            >
              <ScratchSecretCard
                customSecret={keepsakes.scratchSecret}
                onRevealBurst={() => {
                  onBurst('kisses');
                  onPlayChime(783.99);
                }}
              />
            </motion.div>
          )}

          {/* 7. Message in a Bottle */}
          {tab === 'bottle' && (
            <motion.div
              key="col-bottle"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <MessageInBottle
                message={keepsakes.bottleMessage}
                partnerOne={partnerOne}
                partnerTwo={partnerTwo}
                onBurst={onBurst}
                onPlayChime={onPlayChime}
              />
            </motion.div>
          )}

          {/* 8. Special Calendar */}
          {tab === 'calendar' && (
            <motion.div
              key="col-calendar"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SpecialCalendar
                dates={keepsakes.specialDates}
                onBurst={onBurst}
                onPlayChime={onPlayChime}
              />
            </motion.div>
          )}

          {/* 9. Unlock My Heart */}
          {tab === 'unlock' && (
            <motion.div
              key="col-unlock"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <UnlockMyHeart
                vault={keepsakes.vault}
                partnerOne={partnerOne}
                partnerTwo={partnerTwo}
                onBurst={onBurst}
                onReleaseLantern={onReleaseLantern}
                onPlayChime={onPlayChime}
              />
            </motion.div>
          )}

          {/* 10. Live Typing Love Letter */}
          {tab === 'typing' && (
            <motion.div
              key="col-typing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <LiveTypingLetter
                fullText={keepsakes.liveLetter}
                partnerOne={partnerOne}
                partnerTwo={partnerTwo}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Open When Pocket Letter Modal */}
      <AnimatePresence>
        {activeOpenWhen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-ui-modal="true"
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#03030c]/92"
            onClick={() => setActiveOpenWhen(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full max-h-[85dvh] overflow-y-auto rounded-3xl p-6 sm:p-10 text-[#2b1a2e] shadow-[0_32px_90px_-14px_rgba(0,0,0,0.85)]"
              style={{
                background: 'linear-gradient(155deg, #fffaf3 0%, #f6eadb 65%, #eedfd0 100%)',
                border: '1px solid rgba(226, 178, 128, 0.72)',
              }}
            >
              <button
                type="button"
                onClick={() => setActiveOpenWhen(null)}
                aria-label="Close letter"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#2b1a2e]/10 hover:bg-[#2b1a2e]/20 text-[#2b1a2e] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8f4c63]">
                {activeOpenWhen.seal} {activeOpenWhen.title}
              </p>
              <p className="mt-5 font-display italic text-2xl sm:text-[1.7rem] leading-relaxed text-[#2b1a2e]">
                &ldquo;{activeOpenWhen.note}&rdquo;
              </p>
              <p className="mt-7 font-display text-xl text-[#8f4c63]">
                — Always yours, {partnerOne} ♥
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
