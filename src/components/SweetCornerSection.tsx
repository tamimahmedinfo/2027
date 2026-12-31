import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Cookie,
  Flower2,
  HeartHandshake,
  RotateCcw,
  Smile,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { type SkyMood } from '../three/UniverseEngine';
import type { DateWheelItem, MoodCareItem } from '../data/keepsakesStore';

type SweetTab = 'bouquet' | 'wheel' | 'cookie' | 'promise' | 'mood';

const DATE_OPTIONS = [
  { label: 'Sunset Walk & Chai', detail: 'Hand in hand while the sky turns rose-gold.' },
  { label: 'Cozy Movie Night', detail: 'Soft blankets, warm snacks, and zero interruptions.' },
  { label: 'Late-Night Ice Cream', detail: 'Two scoops and giggles under streetlights.' },
  { label: 'Stargazing & Music', detail: 'Our favourite playlist beneath the quiet moon.' },
  { label: 'Cook Dinner Together', detail: 'Playful mess in the kitchen and sweet rewards.' },
  { label: 'Surprise Photo Date', detail: 'Capture five silly & sweet new memories.' },
  { label: 'Coffee & Long Talks', detail: 'No phones, just hours disappearing together.' },
  { label: 'Rooftop Wish Night', detail: 'Hot cocoa and planning our 2027 dreams.' },
];

const WHEEL_COLORS = [
  '#4c2b56',
  '#30234d',
  '#5e2d4f',
  '#2c2c58',
  '#4f2f46',
  '#352154',
  '#5b3048',
  '#28284e',
];

const FORTUNES = [
  'A soft rainy evening in 2027 will turn into one of your warmest memories together.',
  'Someone is quietly smiling right now just from thinking about your laugh.',
  'Your next long hug will erase an entire week of stress in three seconds.',
  'More spontaneous tea dates and late-night conversations are waiting ahead.',
  'A tiny unexpected surprise meant purely to make you blush is on its way.',
  'This year holds softer mornings, louder laughter, and deeper comfort for you both.',
  'Every wish you quietly whisper under the stars already has love listening.',
  'You are going to feel more understood, cherished, and gently held than ever.',
  'One of the photos you take together in 2027 will become your all-time favourite.',
  'Golden skies and unhurried walks are written all over your coming season.',
  'The prettiest smile you wear this year will happen when you least expect it.',
  'Love is already saving the sweetest little plot twists exclusively for you two.',
];

interface BouquetBloom {
  id: string;
  name: string;
  meaning: string;
  color: string;
  emoji: string;
}

const BOUQUET_CATALOG: BouquetBloom[] = [
  { id: 'rose', name: 'Pink Rose', meaning: 'Soft admiration & sweetness', color: '#f7a8b8', emoji: '🌹' },
  { id: 'peony', name: 'Blush Peony', meaning: 'Happy love & warm days', color: '#fad7de', emoji: '🌸' },
  { id: 'tulip', name: 'Lavender Tulip', meaning: 'Always chosen, always true', color: '#d8b4fe', emoji: '🌷' },
  { id: 'hibiscus', name: 'Warm Blossom', meaning: 'Radiant joy around you', color: '#f0b6ad', emoji: '🌺' },
  { id: 'sunflower', name: 'Golden Sun', meaning: 'You brighten every room', color: '#f6dca6', emoji: '🌻' },
  { id: 'daisy', name: 'Starlight Daisy', meaning: 'Pure gentle comfort', color: '#fff4e4', emoji: '🌼' },
  { id: 'sakura', name: 'Sakura', meaning: 'Every fleeting moment matters', color: '#ffc2d4', emoji: '💮' },
  { id: 'bouquet-star', name: 'Sparkle Sprig', meaning: 'A dash of midnight magic', color: '#c7d5ff', emoji: '✨' },
];

interface MoodCare {
  id: string;
  label: string;
  emoji: string;
  sky: SkyMood;
  title: string;
  message: string;
  careTip: string;
}

const MOOD_LIST: MoodCare[] = [
  {
    id: 'happy',
    label: 'Happy & Glowing',
    emoji: '🥰',
    sky: 'champagne',
    title: 'Keep Shining, Beautiful Heart',
    message:
      'Seeing you happy is genuinely my favourite sight in the world. Let this warm moment linger a little longer—you deserve every ounce of it!',
    careTip: 'Save this feeling in your pocket and pass a smile to your reflection.',
  },
  {
    id: 'sleepy',
    label: 'A Little Sleepy',
    emoji: '🥺',
    sky: 'aurora',
    title: 'Time For Soft Blankets & Rest',
    message:
      'Close the noisy tabs in your mind for tonight. Pretend I am gently brushing your hair back while wishing you the sweetest, calmest sleep.',
    careTip: 'Sip warm water, lower the brightness, and promise to rest early.',
  },
  {
    id: 'missing',
    label: 'Missing You',
    emoji: '💗',
    sky: 'blush',
    title: 'Counting Down Back To You',
    message:
      'If I could teleport across every mile right now, I would show up with your favourite snack and wrap you into the longest hug without saying a word.',
    careTip: 'Send me one tiny heart text right now—I am probably waiting for it.',
  },
  {
    id: 'hugs',
    label: 'Need Extra Hugs',
    emoji: '🤗',
    sky: 'blush',
    title: 'Emergency Hugs Dispatched',
    message:
      'Consider yourself officially wrapped in a giant invisible blanket of forehead kisses, cozy warmth, and zero rush. You are safe, wanted, and adored.',
    careTip: 'Tap the glowing heart in the Surprises bar for an instant heart shower.',
  },
  {
    id: 'overthinking',
    label: 'Overthinking',
    emoji: '🌙',
    sky: 'aurora',
    title: 'Breathe Gently With Me',
    message:
      'In for four counts... hold softly... exhale slow. You do not have to solve the entire future tonight. Whatever happens, you are never facing it alone.',
    careTip: 'Write down one worry and let the floating stars carry it for tonight.',
  },
  {
    id: 'excited',
    label: 'Excited for 2027',
    emoji: '✨',
    sky: 'champagne',
    title: 'Here Comes Our Best Year!',
    message:
      '365 fresh mornings, brand new laughs, dreamy sunsets, and a million little moments waiting just for us. I cannot wait to step into 2027 with you!',
    careTip: 'Go spin the Date Night Wheel to pick our very first 2027 adventure.',
  },
];

const PROMISE_KEY = 'universe-2027-pinky-promise-v1';
const LOCKED_DATE_KEY = 'universe-2027-locked-date-v1';

interface SweetCornerSectionProps {
  partnerOne: string;
  partnerTwo: string;
  customDateOptions?: DateWheelItem[];
  customFortunes?: string[];
  customMoods?: MoodCareItem[];
  onBurst: (kind: 'hearts' | 'petals' | 'stars' | 'kisses') => void;
  onReleaseLantern: (hex: number) => void;
  onMoodShift: (mood: SkyMood) => void;
  onPlayChime: (freq?: number) => void;
}

const TABS: { id: SweetTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'bouquet', label: 'Build a Bouquet', icon: Flower2 },
  { id: 'wheel', label: 'Date Wheel', icon: Sparkles },
  { id: 'cookie', label: 'Fortune Cookie', icon: Cookie },
  { id: 'promise', label: 'Pinky Promise', icon: HeartHandshake },
  { id: 'mood', label: 'How Are You?', icon: Smile },
];

export function SweetCornerSection({
  partnerOne,
  partnerTwo,
  customDateOptions,
  customFortunes,
  customMoods,
  onBurst,
  onReleaseLantern,
  onMoodShift,
  onPlayChime,
}: SweetCornerSectionProps) {
  const activeDateOptions =
    customDateOptions && customDateOptions.length > 0 ? customDateOptions : DATE_OPTIONS;
  const activeFortunes =
    customFortunes && customFortunes.length > 0 ? customFortunes : FORTUNES;
  const activeMoods: MoodCare[] =
    customMoods && customMoods.length > 0
      ? customMoods.map((m) => ({ ...m, sky: m.sky as SkyMood }))
      : MOOD_LIST;
  const [tab, setTab] = useState<SweetTab>('bouquet');

  // Bouquet Builder
  const [picked, setPicked] = useState<BouquetBloom[]>([
    BOUQUET_CATALOG[0],
    BOUQUET_CATALOG[1],
    BOUQUET_CATALOG[2],
    BOUQUET_CATALOG[4],
  ]);
  const [bouquetWrapped, setBouquetWrapped] = useState(false);

  // Spin Wheel
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pickedDate, setPickedDate] = useState<{ label: string; detail: string } | null>(() => {
    try {
      const raw = window.localStorage.getItem(LOCKED_DATE_KEY);
      return raw ? (JSON.parse(raw) as { label: string; detail: string }) : null;
    } catch {
      return null;
    }
  });

  // Fortune Cookie
  const [cookieCracked, setCookieCracked] = useState(false);
  const [fortuneIdx, setFortuneIdx] = useState(0);

  // Pinky Promise hold-to-seal
  const [promiseSealed, setPromiseSealed] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(PROMISE_KEY);
    } catch {
      return null;
    }
  });
  const [holdPct, setHoldPct] = useState(0);
  const holdTimerRef = useRef<number | null>(null);

  // Mood checker
  const [selectedMood, setSelectedMood] = useState<MoodCare>(activeMoods[0]);
  const resolvedMood =
    activeMoods.find((m) => m.id === selectedMood.id) ?? activeMoods[0];

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) window.clearInterval(holdTimerRef.current);
    };
  }, []);

  const handleAddBloom = (b: BouquetBloom) => {
    if (picked.length >= 12) return;
    setBouquetWrapped(false);
    setPicked((prev) => [...prev, { ...b, id: `${b.id}-${Date.now()}-${Math.random()}` }]);
    onPlayChime(587 + picked.length * 36);
  };

  const handleWrapBouquet = () => {
    if (picked.length === 0) return;
    setBouquetWrapped(true);
    onBurst('petals');
    onReleaseLantern(0xf7a8b8);
    onPlayChime(783.99);
  };

  const handleSpinWheel = () => {
    if (spinning || activeDateOptions.length === 0) return;
    setSpinning(true);
    const chosenIdx = Math.floor(Math.random() * activeDateOptions.length);
    const sliceDeg = 360 / activeDateOptions.length;
    const targetSliceAngle = 360 - (chosenIdx * sliceDeg + sliceDeg / 2);
    const fullSpins = 5 * 360;
    const nextRot = rotation - (rotation % 360) + fullSpins + targetSliceAngle;
    setRotation(nextRot);
    onPlayChime(523.25);

    window.setTimeout(() => {
      const winner = activeDateOptions[chosenIdx];
      setPickedDate(winner);
      setSpinning(false);
      onBurst('stars');
      onPlayChime(880);
      try {
        window.localStorage.setItem(LOCKED_DATE_KEY, JSON.stringify(winner));
      } catch {
        // Ignore
      }
    }, 3400);
  };

  const handleCrackCookie = () => {
    if (!cookieCracked) {
      setCookieCracked(true);
      onBurst('stars');
      onPlayChime(740);
      return;
    }
    setCookieCracked(false);
    window.setTimeout(() => {
      setFortuneIdx((i) => (i + 1) % activeFortunes.length);
      setCookieCracked(true);
      onBurst('petals');
      onPlayChime(659.25);
    }, 220);
  };

  const startHoldPromise = () => {
    if (promiseSealed || holdTimerRef.current !== null) return;
    const startedAt = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - startedAt) / 1600) * 100));
      setHoldPct(pct);
      if (pct >= 100) {
        if (holdTimerRef.current !== null) {
          window.clearInterval(holdTimerRef.current);
          holdTimerRef.current = null;
        }
        const stamp = new Date().toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });
        setPromiseSealed(stamp);
        try {
          window.localStorage.setItem(PROMISE_KEY, stamp);
        } catch {
          // Ignore
        }
        onBurst('kisses');
        onReleaseLantern(0xf6dca6);
        onPlayChime(880);
      }
    }, 30);
  };

  const cancelHoldPromise = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (!promiseSealed) setHoldPct(0);
  };

  const handlePickMood = (m: MoodCare) => {
    setSelectedMood(m);
    onMoodShift(m.sky);
    onBurst(m.id === 'missing' || m.id === 'hugs' ? 'hearts' : 'stars');
    onPlayChime(659.25);
  };

  // SVG slice path helper for spin wheel
  const wheelSlices = activeDateOptions.map((opt, idx) => {
    const count = activeDateOptions.length;
    const startAngle = (idx * 360) / count - 90;
    const endAngle = ((idx + 1) * 360) / count - 90;
    const rad = (deg: number) => (deg * Math.PI) / 180;
    const r = 140;
    const cx = 150;
    const cy = 150;
    const x1 = cx + r * Math.cos(rad(startAngle));
    const y1 = cy + r * Math.sin(rad(startAngle));
    const x2 = cx + r * Math.cos(rad(endAngle));
    const y2 = cy + r * Math.sin(rad(endAngle));
    const mid = (startAngle + endAngle) / 2;
    const lx = cx + r * 0.63 * Math.cos(rad(mid));
    const ly = cy + r * 0.63 * Math.sin(rad(mid));
    return {
      ...opt,
      d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`,
      color: WHEEL_COLORS[idx % WHEEL_COLORS.length],
      lx,
      ly,
      mid,
    };
  });

  return (
    <section
      id="cute-corner"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-2xl mx-auto mb-10 px-4 py-3 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          Even More Tiny Keepsakes
        </p>
        <h2 className="font-display text-[clamp(2.15rem,4.8vw,3.9rem)] leading-[1.12] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          The Sweetest Corner For Two
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#f0e4eb] leading-relaxed text-shadow-soft">
          Build your own midnight bouquet, spin our date wheel, crack a golden fortune cookie, seal
          a pinky promise, or tell the sky how your heart feels.
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="w-full max-w-4xl overflow-x-auto no-scrollbar pb-1 mb-6 sm:mb-7">
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-2 w-max sm:w-full mx-auto px-1">
          {TABS.map((t) => {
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
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-[13px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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

      {/* Main Keepsake Surface */}
      <div className="glass-panel w-full max-w-4xl rounded-3xl p-4 sm:p-9 min-h-[380px] sm:min-h-[410px]">
        <AnimatePresence mode="wait">
          {/* 1. Bouquet Builder */}
          {tab === 'bouquet' && (
            <motion.div
              key="sweet-bouquet"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-7 items-center"
            >
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-3xl text-[#fff9f6]">
                    Pick Your Midnight Bouquet
                  </h3>
                  <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                    Tap any blooms below to arrange up to 12 stems with their secret love meanings.
                  </p>
                </div>

                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
                  {BOUQUET_CATALOG.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleAddBloom(b)}
                      className="rounded-xl border border-white/14 bg-[#12122b] hover:border-[#f6dca6]/60 px-3 py-2.5 text-left transition-all cursor-pointer flex items-center gap-2.5"
                    >
                      <span className="text-xl shrink-0">{b.emoji}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#fff8f4] truncate">{b.name}</p>
                        <p className="text-[10px] text-[#cbbcc9] truncate">{b.meaning}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bouquet Preview Stage */}
              <div className="rounded-2xl border border-[#f0b6ad]/30 bg-gradient-to-b from-[#1e173a] to-[#0f0e22] p-6 flex flex-col items-center justify-between min-h-[300px] text-center gap-4">
                <div className="w-full flex items-center justify-between text-xs font-mono-tabular text-[#f6dca6]">
                  <span>{picked.length} / 12 Stems</span>
                  {picked.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setPicked([]);
                        setBouquetWrapped(false);
                      }}
                      className="inline-flex items-center gap-1 text-[#d6c8d2] hover:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>

                {/* Arranged Bouquet Cluster */}
                <div className="relative w-full h-[145px] flex items-end justify-center">
                  {picked.length === 0 ? (
                    <p className="text-xs text-[#cbbcc9] self-center">
                      Tap a bloom on the left to start your bouquet!
                    </p>
                  ) : (
                    <div className="relative flex flex-col items-center">
                      <div className="flex flex-wrap justify-center max-w-[200px] -mb-3 gap-0.5">
                        {picked.map((b, i) => (
                          <motion.span
                            key={b.id}
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: (i % 2 === 0 ? 1 : -1) * (4 + (i % 4) * 5) }}
                            className="text-3xl sm:text-4xl drop-shadow-[0_0_12px_rgba(246,220,166,0.4)]"
                            title={`${b.name}: ${b.meaning}`}
                          >
                            {b.emoji}
                          </motion.span>
                        ))}
                      </div>
                      {/* Cute wrapped velvet paper cone */}
                      <div
                        className={`w-28 h-16 rounded-b-3xl transition-all duration-500 border flex items-center justify-center ${
                          bouquetWrapped
                            ? 'bg-gradient-to-b from-[#d98499] to-[#87436e] border-[#f6dca6]/75 shadow-[0_10px_28px_-6px_rgba(247,168,184,0.5)]'
                            : 'bg-gradient-to-b from-[#2f234b] to-[#17122b] border-[#f0b6ad]/40'
                        }`}
                        style={{ clipPath: 'polygon(12% 0%, 88% 0%, 66% 100%, 34% 100%)' }}
                      >
                        <span className="text-sm">{bouquetWrapped ? '🎀' : '♡'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {bouquetWrapped ? (
                  <p className="font-display italic text-xl text-[#f6dca6]">
                    Wrapped with ribbon &amp; sent straight to {partnerTwo}&apos;s heart!
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={picked.length === 0}
                    onClick={handleWrapBouquet}
                    className="glass-btn-primary px-6 py-2.5 rounded-full text-xs font-medium tracking-[0.06em] uppercase disabled:opacity-45 cursor-pointer"
                  >
                    Wrap With Ribbon &amp; Send
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {/* 2. Spin the Date Night Wheel */}
          {tab === 'wheel' && (
            <motion.div
              key="sweet-wheel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="flex flex-col md:flex-row items-center justify-center gap-8"
            >
              <div className="relative w-full max-w-[260px] min-[380px]:max-w-[290px] sm:max-w-[310px] aspect-square shrink-0">
                {/* Pointer arrow at top */}
                <div
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 w-0 h-0"
                  style={{
                    borderLeft: '11px solid transparent',
                    borderRight: '11px solid transparent',
                    borderTop: '20px solid #f6dca6',
                    filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.8))',
                  }}
                />

                <svg
                  viewBox="0 0 300 300"
                  className="w-full h-full rounded-full border-2 border-[#f6dca6]/65 shadow-[0_18px_50px_-14px_rgba(0,0,0,0.85)]"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning
                      ? 'transform 3.3s cubic-bezier(0.12, 0.85, 0.14, 1)'
                      : 'none',
                  }}
                >
                  {wheelSlices.map((s) => (
                    <g key={s.label}>
                      <path
                        d={s.d}
                        fill={s.color}
                        stroke="rgba(246, 220, 166, 0.45)"
                        strokeWidth="1.2"
                      />
                      <text
                        x={s.lx}
                        y={s.ly}
                        fill="#fff8f4"
                        fontSize="8.8"
                        fontWeight="600"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${s.mid} ${s.lx} ${s.ly})`}
                      >
                        {s.label.slice(0, 15)}
                      </text>
                    </g>
                  ))}
                  <circle cx="150" cy="150" r="22" fill="#17122c" stroke="#f6dca6" strokeWidth="2.5" />
                  <text
                    x="150"
                    y="151"
                    fill="#f6dca6"
                    fontSize="14"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    ♥
                  </text>
                </svg>
              </div>

              <div className="max-w-sm text-center md:text-left space-y-4">
                <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
                  Random Date Generator
                </p>
                <h3 className="font-display text-3xl sm:text-4xl text-[#fff9f6]">
                  Spin Our Next Date Night
                </h3>
                <p className="text-sm text-[#e3d7df] leading-relaxed">
                  Let the stars decide what cute adventure we are going on first in 2027!
                </p>

                {pickedDate && (
                  <div className="rounded-2xl border border-[#f6dca6]/45 bg-[#191636] p-4 space-y-1">
                    <p className="text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#f6dca6]">
                      Locked In For Us ♥
                    </p>
                    <p className="font-display text-2xl text-[#fff9f6]">{pickedDate.label}</p>
                    <p className="text-xs text-[#e8dce3]">{pickedDate.detail}</p>
                  </div>
                )}

                <button
                  type="button"
                  disabled={spinning}
                  onClick={handleSpinWheel}
                  className="glass-btn-primary inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-medium tracking-[0.06em] uppercase disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{spinning ? 'Spinning...' : 'Spin the Wheel'}</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* 3. Golden Fortune Cookie */}
          {tab === 'cookie' && (
            <motion.div
              key="sweet-cookie"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="max-w-xl mx-auto text-center space-y-6 py-4"
            >
              <div>
                <h3 className="font-display text-3xl sm:text-4xl text-[#fff9f6]">
                  Midnight Fortune Cookie
                </h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                  Tap the golden cookie to crack open a sweet prediction for our 2027.
                </p>
              </div>

              <div className="relative min-h-[175px] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {!cookieCracked ? (
                    <motion.button
                      key="whole-cookie"
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 1.25, opacity: 0, rotate: 12 }}
                      whileHover={{ scale: 1.07, rotate: -4 }}
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={handleCrackCookie}
                      className="w-36 h-36 rounded-full bg-gradient-to-br from-[#f9e1ad] via-[#eab978] to-[#b87b3e] border-2 border-[#fff2d4]/80 shadow-[0_20px_50px_-10px_rgba(246,220,166,0.45)] flex flex-col items-center justify-center cursor-pointer"
                    >
                      <span className="text-5xl">🥠</span>
                      <span className="text-[11px] font-medium text-[#3b2110] mt-1">
                        Tap to Crack
                      </span>
                    </motion.button>
                  ) : (
                    <motion.div
                      key={`fortune-${fortuneIdx}`}
                      initial={{ opacity: 0, scale: 0.82, y: 14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="w-full rounded-2xl p-7 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)] border border-[#e3b982]/75"
                      style={{
                        background:
                          'linear-gradient(155deg, #fffaf2 0%, #f7ebd8 65%, #efe0cb 100%)',
                      }}
                    >
                      <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#9b526a]">
                        Fortune #{fortuneIdx + 1} · For {partnerOne} &amp; {partnerTwo}
                      </p>
                      <p className="font-display italic text-2xl sm:text-3xl text-[#2b1a2e] mt-3 leading-snug">
                        &ldquo;{activeFortunes[fortuneIdx % activeFortunes.length]}&rdquo;
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={handleCrackCookie}
                className="glass-btn-secondary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs text-[#f6dca6] cursor-pointer"
              >
                <Cookie className="w-4 h-4" />
                <span>{cookieCracked ? 'Open Another Fortune Cookie' : 'Crack Open'}</span>
              </button>
            </motion.div>
          )}

          {/* 4. Hold-to-Seal Pinky Promise */}
          {tab === 'promise' && (
            <motion.div
              key="sweet-promise"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="max-w-lg mx-auto text-center space-y-6 py-3"
            >
              <div>
                <h3 className="font-display text-3xl sm:text-4xl text-[#fff9f6]">
                  2027 Pinky Promise Seal
                </h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1 leading-relaxed">
                  {promiseSealed
                    ? 'Our golden pinky promise is officially sealed beneath the stars.'
                    : 'Press and hold the glowing seal for 2 seconds to lock in our promise to keep choosing each other.'}
                </p>
              </div>

              <div className="relative w-40 h-40 mx-auto flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#f6dca6"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 52}
                    strokeDashoffset={
                      2 * Math.PI * 52 * (1 - (promiseSealed ? 100 : holdPct) / 100)
                    }
                  />
                </svg>

                <button
                  type="button"
                  onPointerDown={startHoldPromise}
                  onPointerUp={cancelHoldPromise}
                  onPointerLeave={cancelHoldPromise}
                  onPointerCancel={cancelHoldPromise}
                  className={`absolute inset-4 rounded-full flex flex-col items-center justify-center select-none transition-all cursor-pointer ${
                    promiseSealed
                      ? 'bg-gradient-to-br from-[#f6dca6] to-[#d98c9d] text-[#2b1422] shadow-[0_0_40px_rgba(246,220,166,0.55)]'
                      : 'bg-gradient-to-br from-[#2b1b42] to-[#1a1330] border border-[#f0b6ad]/50 text-[#fff8f4]'
                  }`}
                >
                  {promiseSealed ? (
                    <>
                      <CheckCircle2 className="w-8 h-8" />
                      <span className="text-[11px] font-semibold mt-1">SEALED</span>
                    </>
                  ) : (
                    <>
                      <span className="text-3xl">🤙</span>
                      <span className="text-[11px] font-mono-tabular mt-1 text-[#f6dca6]">
                        {holdPct > 0 ? `${holdPct}%` : 'Hold Here'}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {promiseSealed && (
                <div className="rounded-2xl border border-[#f6dca6]/45 bg-[#171534] p-5 space-y-2">
                  <p className="font-display italic text-2xl text-[#fff9f6]">
                    {partnerOne} &amp; {partnerTwo} — Always Together
                  </p>
                  <p className="text-xs font-mono-tabular text-[#f6dca6]">
                    Sealed on {promiseSealed} · Valid for all tomorrows
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPromiseSealed(null);
                      setHoldPct(0);
                      try {
                        window.localStorage.removeItem(PROMISE_KEY);
                      } catch {
                        // Ignore
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-[#cbbcc9] hover:text-white pt-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Re-seal Promise</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* 5. Sweet Mood Checker */}
          {tab === 'mood' && (
            <motion.div
              key="sweet-mood"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h3 className="font-display text-3xl text-[#fff9f6]">
                  How Is Your Heart Feeling Right Now?
                </h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                  Pick a mood and the sky will gently shift to wrap around you.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {activeMoods.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handlePickMood(m)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm border transition-all cursor-pointer ${
                      resolvedMood.id === m.id
                        ? 'border-[#f6dca6]/75 bg-[#f6dca6]/20 text-white'
                        : 'border-white/16 bg-[#101128] text-[#e3d7df] hover:border-[#f0b6ad]/50'
                    }`}
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>

              <motion.div
                key={resolvedMood.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[#f6dca6]/35 bg-[#13122c] p-6 sm:p-7 max-w-2xl mx-auto text-center space-y-3"
              >
                <p className="text-3xl">{resolvedMood.emoji}</p>
                <h4 className="font-display italic text-3xl text-[#f6dca6]">
                  {resolvedMood.title}
                </h4>
                <p className="text-sm sm:text-base text-[#fff8f4] leading-relaxed">
                  {resolvedMood.message}
                </p>
                <p className="text-xs text-[#f3bfb6] pt-2 border-t border-white/12">
                  Little reminder: {resolvedMood.careTip}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
