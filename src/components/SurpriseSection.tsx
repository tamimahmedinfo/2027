import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Heart, RotateCcw } from 'lucide-react';
import { loadWishesCloud } from '../services/universeCloud';

export interface SavedWish {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  source: 'cloud' | 'local';
  authorUid?: string;
}

interface SurpriseSectionProps {
  kicker: string;
  prompt: string;
  revealMessage: string;
  wishHeading?: string;
  partnerOne: string;
  partnerTwo: string;
  giftOpened: boolean;
  onToggleGift: (open: boolean) => void;
  activeSlug: string | null;
  wishesVersion?: number;
}

const WISH_STORAGE_KEY = 'universe-2027-wishes-v1';

function loadLocalWishes(): SavedWish[] {
  try {
    const raw = window.localStorage.getItem(WISH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<SavedWish>[];
    return parsed
      .filter((w) => w && typeof w.text === 'string' && w.text.trim().length > 0)
      .map((w, idx) => ({
        id: String(w.id ?? `local-${idx}`),
        author: String(w.author ?? 'Partner'),
        text: String(w.text ?? ''),
        createdAt: String(w.createdAt ?? '2027'),
        source: 'local',
      }));
  } catch {
    return [];
  }
}

export function SurpriseSection({
  kicker,
  prompt,
  revealMessage,
  wishHeading = 'Our Saved Wishes',
  partnerOne,
  partnerTwo,
  giftOpened,
  onToggleGift,
  activeSlug,
  wishesVersion = 0,
}: SurpriseSectionProps) {
  const [localWishes, setLocalWishes] = useState<SavedWish[]>(() => loadLocalWishes());
  const [cloudWishes, setCloudWishes] = useState<SavedWish[]>([]);

  useEffect(() => {
    setLocalWishes(loadLocalWishes());
  }, [wishesVersion]);

  useEffect(() => {
    let cancelled = false;
    if (!activeSlug) {
      setCloudWishes([]);
      return;
    }
    loadWishesCloud(activeSlug)
      .then((rows) => {
        if (cancelled) return;
        setCloudWishes(
          rows.map((r) => ({
            id: r.id,
            author: r.author,
            text: r.text,
            createdAt: r.dateLabel,
            source: 'cloud',
            authorUid: r.authorUid,
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setCloudWishes([]);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSlug, wishesVersion]);

  const wishes = activeSlug ? cloudWishes : localWishes;

  return (
    <section
      id="surprise"
      className="relative min-h-[100svh] w-full pt-20 sm:pt-28 pb-24 sm:pb-16 px-4 sm:px-8 flex flex-col items-center justify-between text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl mx-auto px-4 py-3 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          {kicker}
        </p>
        <h2 className="font-display italic text-[clamp(2.2rem,5vw,3.9rem)] leading-[1.15] font-normal text-[#fff9f6] mt-3 [text-wrap:balance] text-shadow-hero">
          {prompt}
        </h2>
      </motion.div>

      {/* Open centerpiece for the interactive 3D gift box & rising glowing rose-gold heart */}
      <div className="h-[24vh] sm:h-[34vh] md:h-[38vh] flex items-end justify-center pb-4">
        {!giftOpened && (
          <p className="text-xs tracking-[0.18em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
            Tap the glowing gift box to open
          </p>
        )}
      </div>

      {/* Reveal & Shared Wish Wall */}
      <div className="w-full max-w-2xl flex flex-col items-center gap-6">
        <AnimatePresence mode="wait">
          {!giftOpened ? (
            <motion.button
              key="open-gift-btn"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              type="button"
              onClick={() => onToggleGift(true)}
              className="glass-btn-primary inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-sm font-medium tracking-[0.1em] uppercase cursor-pointer whitespace-nowrap shrink-0"
            >
              <Gift className="w-4 h-4" aria-hidden="true" />
              <span>Open Your Surprise</span>
            </motion.button>
          ) : (
            <motion.div
              key="revealed-panel"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel w-full rounded-3xl p-5 sm:p-9 text-center"
            >
              <Heart className="w-7 h-7 mx-auto text-[#fad7de] fill-[#e895a6]" aria-hidden="true" />
              <p className="font-display italic text-3xl sm:text-4xl text-[#fffaf7] mt-4 leading-snug">
                {revealMessage}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleGift(false)}
                  className="glass-btn-secondary inline-flex items-center gap-1.5 px-5 py-3 rounded-full text-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Close Box</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Saved Wishes List (Read-Only) */}
        {wishes.length > 0 && (
          <div className="w-full space-y-3 text-left">
            <p className="text-center text-xs font-mono-tabular tracking-[0.18em] uppercase text-[#e8dce3] text-shadow-soft">
              {wishHeading} ({wishes.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {wishes.map((w) => (
                <div
                  key={w.id}
                  className="glass-panel rounded-2xl p-4"
                >
                  <p className="text-xs font-mono-tabular text-[#f6dca6]">
                    {w.author} · {w.createdAt}
                  </p>
                  <p className="mt-1.5 font-display italic text-xl text-[#fff9f5] leading-snug">
                    &ldquo;{w.text}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="mt-16 sm:mt-20 pt-8 pb-6 sm:pb-10 border-t border-white/14 w-full max-w-2xl text-center text-xs text-[#dfd3dc] text-shadow-soft">
        Made with love to welcome 2027 together · {partnerOne} &amp; {partnerTwo}
      </footer>
    </section>
  );
}
