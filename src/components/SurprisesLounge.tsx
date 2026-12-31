import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  Gift,
  Heart,
  HelpCircle,
  Mail,
  RotateCcw,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { ScratchSecretCard } from './ScratchSecretCard';
import type {
  LoveNoteItem,
  LoveVoucherItem,
  OpenWhenSixItem,
  QuizQuestion as CloudQuizQuestion,
} from '../data/keepsakesStore';

type LoungeTab = 'lanterns' | 'scratch' | 'openwhen' | 'vouchers' | 'jar' | 'quiz';

interface ReleasedLantern {
  id: string;
  wish: string;
  colorName: string;
  hex: string;
  time: string;
}

interface OpenWhenEnvelope {
  id: string;
  title: string;
  subtitle: string;
  seal: string;
  letter: string;
  signoff: string;
}

interface LoveVoucher {
  id: string;
  title: string;
  detail: string;
  code: string;
  accent: string;
}

interface QuizQuestion {
  q: string;
  options: string[];
  correctIdx: number;
  cuteReply: string;
}

const LANTERN_COLORS = [
  { name: 'Champagne Gold', hex: '#f6dca6', int: 0xf6dca6 },
  { name: 'Rose Blush', hex: '#f7a8b8', int: 0xf7a8b8 },
  { name: 'Lavender Dream', hex: '#d8b4fe', int: 0xd8b4fe },
  { name: 'Moonlight Blue', hex: '#b7dbff', int: 0xb7dbff },
];

const OPEN_WHEN_ITEMS: OpenWhenEnvelope[] = [
  {
    id: 'miss-me',
    title: 'When You Miss Me',
    subtitle: 'For quiet miles & long evenings',
    seal: '♡',
    letter:
      'Close your eyes for three quiet seconds and put your hand over your heart. Somewhere beneath this exact same moon, I am thinking of your smile and counting down the moments until I get to hold you close again.',
    signoff: 'Always right beside you',
  },
  {
    id: 'tired',
    title: "When You're Tired",
    subtitle: 'Permission to rest softly',
    seal: '☾',
    letter:
      'You do not have to carry everything today. Put down the heavy thoughts, drink a little warm water, wrap yourself in something cozy, and remember how deeply proud I am of how hard you try.',
    signoff: 'Saving the softest hug for you',
  },
  {
    id: 'smile',
    title: 'When You Need a Smile',
    subtitle: 'One guaranteed giggle inside',
    seal: '✦',
    letter:
      'Just a gentle reminder that you have the most unfairly adorable laugh in the entire galaxy—and I am officially addicted to making you lose your serious face.',
    signoff: 'Your personal comedian',
  },
  {
    id: 'rainy',
    title: 'On a Rainy Night',
    subtitle: 'Tea, thunder, and warm thoughts',
    seal: '❀',
    letter:
      'Listen to the rain against the window and pretend we are sharing two warm cups, tangled beneath a blanket, watching the streetlights shimmer while nobody asks us to hurry anywhere.',
    signoff: 'Yours in every season',
  },
  {
    id: 'doubt',
    title: 'When You Doubt Yourself',
    subtitle: 'Read this twice, please',
    seal: '★',
    letter:
      'I wish you could see yourself through my eyes for just five minutes. You are kinder, braver, brighter, and far more extraordinary than you ever give yourself credit for. I believe in you completely.',
    signoff: 'Forever your biggest fan',
  },
  {
    id: 'midnight',
    title: 'At New Year Midnight',
    subtitle: 'Welcome to 2027, my love',
    seal: '♥',
    letter:
      'Before the fireworks fade into gold smoke, thank you for being my favourite chapter of the year behind us—and the sweetest promise waiting inside every single day of 2027.',
    signoff: 'Happy New Year, my universe',
  },
];

const LOVE_VOUCHERS: LoveVoucher[] = [
  {
    id: 'ice-cream',
    title: 'Midnight Ice Cream Run',
    detail: 'Any flavour, any night, zero excuses allowed.',
    code: 'SWEET-2027',
    accent: '#fad7de',
  },
  {
    id: 'movie-night',
    title: 'Cozy Movie Marathon',
    detail: 'You pick every movie, snack, and blanket corner.',
    code: 'COZY-NIGHT',
    accent: '#f6dca6',
  },
  {
    id: 'forehead-kisses',
    title: 'Unlimited Forehead Kisses',
    detail: 'Redeemable anytime, especially on sleepy days.',
    code: 'FOREVER-01',
    accent: '#d8b4fe',
  },
  {
    id: 'sunset-walk',
    title: 'Sunset Walk & Warm Tea',
    detail: 'Phones away, hands held, nowhere we need to be.',
    code: 'GOLDEN-HR',
    accent: '#f0b6ad',
  },
  {
    id: 'one-wish',
    title: 'One Secret Wish Granted',
    detail: 'One wish of your choice—no questions asked.',
    code: 'STAR-WISH',
    accent: '#b7dbff',
  },
  {
    id: 'paper-letter',
    title: 'Handwritten Real Letter',
    detail: 'Written in ink on real paper just for you to keep.',
    code: 'WITH-LOVE',
    accent: '#f7b2c6',
  },
];

export const CUTE_COMPLIMENTS = [
  'The way your eyes soften when you genuinely smile is pure magic.',
  'You turn even the busiest, loudest days into somewhere peaceful.',
  'Every song makes a little more sense when I think of you.',
  'Your kindness is the quietest and strongest thing about you.',
  'Out of billions of people, meeting you still feels like winning the universe.',
  'I adore the tiny details you probably think nobody notices.',
  'Talking to you feels like exhaling after holding my breath all day.',
  'You look unfairly lovely even when you think you look messy.',
  'My favourite sound in 2027 is still going to be your laugh.',
  'Thank you for being soft with my heart and honest with your own.',
  'Home stopped being a place on a map the day I met you.',
  'You make me want to be gentler, braver, and better every day.',
  'I love how excited you get over the sweetest little things.',
  'If stars could envy someone, they would envy how brightly you shine.',
  'You are the plot twist I would choose in every single lifetime.',
  'Even on quiet days with nothing planned, being near you is enough.',
  'Your voice is still my favourite calm after a chaotic day.',
  'Every memory with you deserves its own constellation.',
  'You never have to pretend to be anyone else around me.',
  'I still get little butterflies whenever I realize you are mine.',
];

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'What is my absolute favourite part of any day?',
    options: [
      'Checking the weather',
      'Hearing from you & seeing your smile',
      'Sleeping through alarms',
    ],
    correctIdx: 1,
    cuteReply: 'Always you—my favourite notification and best part of the day!',
  },
  {
    q: 'How many reasons are there to keep choosing you in 2027?',
    options: ['Just 10', 'Maybe 100', 'Countless—more than every star in the sky'],
    correctIdx: 2,
    cuteReply: 'Correct! And I am adding new reasons every single day.',
  },
  {
    q: 'What is the official cure for a long, tiring day?',
    options: ['A warm hug from my favourite person', 'Staring at the ceiling', 'Counting traffic'],
    correctIdx: 0,
    cuteReply: 'One long, warm hug—prescribed daily with zero side effects!',
  },
  {
    q: 'Who owns the biggest piece of my heart this New Year?',
    options: ['A mystery stranger', 'Definitely You ♥', 'The midnight moon'],
    correctIdx: 1,
    cuteReply: '100/100! The whole sky already knows it is you.',
  },
];

const TABS: { id: LoungeTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'lanterns', label: 'Wish Lanterns', icon: Flame },
  { id: 'scratch', label: 'Scratch Secret', icon: Sparkles },
  { id: 'openwhen', label: 'Open When...', icon: Mail },
  { id: 'vouchers', label: 'Love Vouchers', icon: Ticket },
  { id: 'jar', label: 'Star Jar & Hugs', icon: Heart },
  { id: 'quiz', label: 'Cute Quiz', icon: HelpCircle },
];

const LANTERN_KEY = 'universe-2027-lanterns-v1';
const VOUCHER_KEY = 'universe-2027-vouchers-v1';
const HUG_KEY = 'universe-2027-hugs-v1';

interface SurprisesLoungeProps {
  partnerOne: string;
  partnerTwo: string;
  customNotes?: LoveNoteItem[];
  customVouchers?: LoveVoucherItem[];
  customOpenWhen?: OpenWhenSixItem[];
  customQuizQuestions?: CloudQuizQuestion[];
  onRelease3DLantern: (colorHex: number) => void;
  onBurst: (kind: 'hearts' | 'petals' | 'stars' | 'kisses') => void;
  onPlayChime: (freq?: number) => void;
}

export function SurprisesLounge({
  partnerOne,
  partnerTwo,
  customNotes,
  customVouchers,
  customOpenWhen,
  customQuizQuestions,
  onRelease3DLantern,
  onBurst,
  onPlayChime,
}: SurprisesLoungeProps) {
  const activeVouchers: LoveVoucher[] =
    customVouchers && customVouchers.length > 0 ? customVouchers : LOVE_VOUCHERS;
  const activeOpenWhen: OpenWhenEnvelope[] =
    customOpenWhen && customOpenWhen.length > 0
      ? customOpenWhen.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: 'Tap to open gently',
          seal: item.seal || '♡',
          letter: item.note,
          signoff: `Always yours, ${partnerOne}`,
        }))
      : OPEN_WHEN_ITEMS;
  const activeQuiz: QuizQuestion[] =
    customQuizQuestions && customQuizQuestions.length > 0
      ? customQuizQuestions.map((q) => ({
          q: q.question,
          options: q.options,
          correctIdx: q.correctIndex,
          cuteReply: q.note || 'Sweet answer!',
        }))
      : QUIZ_QUESTIONS;
  const [tab, setTab] = useState<LoungeTab>('lanterns');

  // Lanterns state
  const [lanternWish, setLanternWish] = useState('');
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [released, setReleased] = useState<ReleasedLantern[]>(() => {
    try {
      const raw = window.localStorage.getItem(LANTERN_KEY);
      return raw ? (JSON.parse(raw) as ReleasedLantern[]) : [];
    } catch {
      return [];
    }
  });

  // Open When modal
  const [activeEnvelope, setActiveEnvelope] = useState<OpenWhenEnvelope | null>(null);

  // Vouchers state
  const [redeemedIds, setRedeemedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(VOUCHER_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Compliment Jar & Hugs
  const [complimentIdx, setComplimentIdx] = useState(0);
  const [hugCount, setHugCount] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem(HUG_KEY) || '0') || 0;
    } catch {
      return 0;
    }
  });
  const [hugToast, setHugToast] = useState('');

  // Cute Quiz
  const [quizStep, setQuizStep] = useState(0);
  const [quizReply, setQuizReply] = useState('');
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANTERN_KEY, JSON.stringify(released.slice(0, 20)));
    } catch {
      // Ignore
    }
  }, [released]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOUCHER_KEY, JSON.stringify(redeemedIds));
    } catch {
      // Ignore
    }
  }, [redeemedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HUG_KEY, String(hugCount));
    } catch {
      // Ignore
    }
  }, [hugCount]);

  const handleReleaseLantern = (e: React.FormEvent) => {
    e.preventDefault();
    const color = LANTERN_COLORS[selectedColorIdx];
    const text = lanternWish.trim() || 'More laughter, more warmth, more us in 2027.';
    const item: ReleasedLantern = {
      id: `l-${Date.now()}`,
      wish: text,
      colorName: color.name,
      hex: color.hex,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setReleased((prev) => [item, ...prev].slice(0, 12));
    setLanternWish('');
    onRelease3DLantern(color.int);
    onBurst('stars');
    onPlayChime(659.25);
  };

  const handleRedeemVoucher = (id: string) => {
    if (redeemedIds.includes(id)) return;
    setRedeemedIds((prev) => [...prev, id]);
    onBurst('hearts');
    onPlayChime(783.99);
  };

  const handleSendHug = () => {
    const next = hugCount + 1;
    setHugCount(next);
    const msgs = [
      'Sending the warmest, tightest 3-second hug right through the screen!',
      'Wrapped you up cozy—no letting go anytime soon.',
      'Forehead kiss + tight hug delivered safely to your heart!',
      `Hug #${next} received! You are so endlessly loved.`,
    ];
    setHugToast(msgs[next % msgs.length]);
    onBurst('hearts');
    onPlayChime(587.33);
    window.setTimeout(() => setHugToast(''), 3000);
  };

  const notePool: { text: string; author?: string; mood?: string }[] =
    customNotes && customNotes.length > 0
      ? customNotes
      : CUTE_COMPLIMENTS.map((text) => ({ text }));
  const safeIdx = complimentIdx % notePool.length;
  const activeNote = notePool[safeIdx];

  const handleNextCompliment = () => {
    let next = Math.floor(Math.random() * notePool.length);
    if (notePool.length > 1 && next === safeIdx) next = (next + 1) % notePool.length;
    setComplimentIdx(next);
    onBurst('petals');
    onPlayChime(720);
  };

  const handleQuizAnswer = (optIdx: number) => {
    const safeStep = quizStep % activeQuiz.length;
    const current = activeQuiz[safeStep];
    if (optIdx === current.correctIdx) {
      setQuizReply(current.cuteReply);
      onBurst('stars');
      onPlayChime(880);
      window.setTimeout(() => {
        setQuizReply('');
        if (safeStep + 1 < activeQuiz.length) {
          setQuizStep((s) => s + 1);
        } else {
          setQuizFinished(true);
          onBurst('kisses');
        }
      }, 1450);
    } else {
      setQuizReply('Hehe, nice try—pick the sweeter answer!');
      onPlayChime(392);
    }
  };

  return (
    <section
      id="magic-corner"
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
          Little Surprises Made Just For You
        </p>
        <h2 className="font-display text-[clamp(2.15rem,4.8vw,3.9rem)] leading-[1.12] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          Pocket Full of Cute Magic
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#f0e4eb] leading-relaxed text-shadow-soft">
          Release a glowing sky lantern, scratch a golden secret, open pocket envelopes, or claim a
          date voucher anytime you want to smile.
        </p>
      </motion.div>

      {/* Navigation Tabs */}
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
                  active
                    ? 'glass-btn-primary font-medium'
                    : 'glass-btn-secondary text-[#ece0e7]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Panel */}
      <div className="glass-panel w-full max-w-4xl rounded-3xl p-4 sm:p-9 min-h-[360px] sm:min-h-[380px]">
        <AnimatePresence mode="wait">
          {tab === 'lanterns' && (
            <motion.div
              key="tab-lanterns"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="text-center max-w-xl mx-auto">
                <h3 className="font-display text-3xl text-[#fff9f6]">
                  Release a 3D Wish Lantern
                </h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1.5">
                  Write a gentle wish for 2027, choose its glow, and watch a real luminous lantern
                  rise into our night sky.
                </p>
              </div>

              <form onSubmit={handleReleaseLantern} className="max-w-xl mx-auto space-y-4">
                <input
                  type="text"
                  maxLength={140}
                  value={lanternWish}
                  onChange={(e) => setLanternWish(e.target.value)}
                  placeholder="Write a secret wish for us..."
                  className="universe-input w-full rounded-xl px-4 py-3 text-sm"
                />

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {LANTERN_COLORS.map((c, idx) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs border transition-all cursor-pointer ${
                        selectedColorIdx === idx
                          ? 'border-[#fff6f0] bg-white/14 text-white'
                          : 'border-white/16 bg-[#0b0c1e] text-[#dfd3dc]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full shadow-[0_0_8px_currentColor]"
                        style={{ backgroundColor: c.hex, color: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>

                <div className="flex justify-center pt-1">
                  <button
                    type="submit"
                    className="glass-btn-primary inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-medium tracking-[0.06em] uppercase cursor-pointer"
                  >
                    <Flame className="w-4 h-4" aria-hidden="true" />
                    <span>Release Into the 3D Sky</span>
                  </button>
                </div>
              </form>

              {released.length > 0 && (
                <div className="pt-4 border-t border-white/12 space-y-2.5">
                  <p className="text-center text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#f6dca6]">
                    Lanterns Floating Above Us ({released.length})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {released.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/12 bg-[#0d0e24] p-3.5 flex items-start gap-3"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                          style={{
                            backgroundColor: item.hex,
                            boxShadow: `0 0 10px ${item.hex}`,
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-display italic text-lg text-[#fff8f4] leading-snug">
                            &ldquo;{item.wish}&rdquo;
                          </p>
                          <p className="text-[11px] font-mono-tabular text-[#c9bac7] mt-1">
                            {item.colorName} · {item.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {tab === 'scratch' && (
            <motion.div
              key="tab-scratch"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <ScratchSecretCard
                onRevealBurst={() => {
                  onBurst('kisses');
                  onPlayChime(783.99);
                }}
              />
            </motion.div>
          )}

          {tab === 'openwhen' && (
            <motion.div
              key="tab-openwhen"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              <div className="text-center">
                <h3 className="font-display text-3xl text-[#fff9f6]">Open When Envelopes</h3>
                <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
                  Tap any wax-sealed envelope whenever you need a piece of my heart.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeOpenWhen.map((env) => (
                  <button
                    key={env.id}
                    type="button"
                    onClick={() => {
                      setActiveEnvelope(env);
                      onBurst('petals');
                      onPlayChime(659.25);
                    }}
                    className="group rounded-2xl border border-[#f0b6ad]/30 bg-gradient-to-br from-[#21183a] to-[#121026] p-5 text-left hover:border-[#f6dca6]/65 hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between min-h-[140px]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#d97b93] to-[#9b4f78] border border-[#ffdfe6]/50 text-[#fff8f4] inline-flex items-center justify-center text-sm shadow-[0_6px_18px_-4px_rgba(217,123,147,0.65)]">
                        {env.seal}
                      </span>
                      <span className="text-[11px] font-mono-tabular text-[#f6dca6]">Open</span>
                    </div>
                    <div className="mt-4">
                      <p className="font-display text-2xl text-[#fff8f4] leading-tight">
                        {env.title}
                      </p>
                      <p className="text-xs text-[#d6c8d2] mt-1">{env.subtitle}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {tab === 'vouchers' && (
            <motion.div
              key="tab-vouchers"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-3xl text-[#fff9f6]">Cute Love Vouchers</h3>
                  <p className="text-xs sm:text-sm text-[#e3d7df]">
                    Valid forever—no expiration date ever.
                  </p>
                </div>
                {redeemedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRedeemedIds([])}
                    className="glass-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Vouchers</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeVouchers.map((v) => {
                  const used = redeemedIds.includes(v.id);
                  return (
                    <div
                      key={v.id}
                      className={`relative rounded-2xl border-2 border-dashed p-5 transition-all ${
                        used
                          ? 'border-white/20 bg-[#0b0c1c] opacity-80'
                          : 'border-[#f6dca6]/45 bg-gradient-to-br from-[#1d1734] to-[#0f1024]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p
                            className="text-[11px] font-mono-tabular uppercase tracking-[0.14em]"
                            style={{ color: v.accent }}
                          >
                            {v.code}
                          </p>
                          <h4 className="font-display text-2xl text-[#fff9f6] mt-1">{v.title}</h4>
                          <p className="text-xs text-[#e3d7df] mt-1 leading-relaxed">{v.detail}</p>
                        </div>
                        <Gift
                          className="w-5 h-5 shrink-0"
                          style={{ color: v.accent }}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="mt-4 flex justify-end">
                        {used ? (
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono-tabular bg-[#f6dca6]/18 border border-[#f6dca6]/45 text-[#f6dca6]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>REDEEMED ♥</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRedeemVoucher(v.id)}
                            className="glass-btn-primary px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                          >
                            Redeem Now
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {tab === 'jar' && (
            <motion.div
              key="tab-jar"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
            >
              {/* Sweet Compliment Star Jar */}
              <div className="rounded-2xl border border-[#f6dca6]/35 bg-[#12122a] p-6 flex flex-col items-center justify-between text-center gap-5">
                <div>
                  <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#f6dca6]">
                    Note {safeIdx + 1} of {notePool.length}
                    {activeNote.mood ? ` · ${activeNote.mood}` : ''}
                  </p>
                  <h3 className="font-display text-3xl text-[#fff9f6] mt-1">
                    Compliment Star Jar
                  </h3>
                </div>
                <div className="min-h-[86px] flex flex-col items-center justify-center gap-2">
                  <p className="font-display italic text-2xl text-[#fff7f2] leading-snug">
                    &ldquo;{activeNote.text}&rdquo;
                  </p>
                  {activeNote.author && (
                    <span className="text-[11px] font-mono-tabular text-[#fad7de]">
                      — {activeNote.author}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleNextCompliment}
                  className="glass-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm text-[#f6dca6] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Pull Another Star Note</span>
                </button>
              </div>

              {/* Virtual Hug Counter */}
              <div className="rounded-2xl border border-[#f0b6ad]/35 bg-[#16122c] p-6 flex flex-col items-center justify-between text-center gap-5">
                <div>
                  <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#f3bfb6]">
                    Hugs Collected: {hugCount}
                  </p>
                  <h3 className="font-display text-3xl text-[#fff9f6] mt-1">
                    Need a Warm Hug?
                  </h3>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.06 }}
                  onClick={handleSendHug}
                  className="w-24 h-24 rounded-full bg-gradient-to-br from-[#f29bb0] to-[#9b599e] border-2 border-[#ffe5ea]/70 shadow-[0_14px_42px_-6px_rgba(242,155,176,0.65)] inline-flex items-center justify-center cursor-pointer"
                  aria-label="Send a virtual hug"
                >
                  <Heart className="w-10 h-10 text-[#fff9f6] fill-[#fff9f6]" />
                </motion.button>

                <p className="text-xs text-[#f6dca6] min-h-[32px]">
                  {hugToast || `Tap the heart to send a hug from ${partnerOne} to ${partnerTwo}.`}
                </p>
              </div>
            </motion.div>
          )}

          {tab === 'quiz' && (
            <motion.div
              key="tab-quiz"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="max-w-xl mx-auto text-center space-y-6"
            >
              {quizFinished ? (
                <div className="py-6 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-[#f6dca6]/20 border border-[#f6dca6]/55 flex items-center justify-center">
                    <Sparkles className="w-7 h-7 text-[#f6dca6]" />
                  </div>
                  <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
                    Official Keepsake Award
                  </p>
                  <h3 className="font-display italic text-4xl text-[#fff9f6]">
                    Certified My Whole Universe
                  </h3>
                  <p className="text-sm text-[#e8dce3] leading-relaxed">
                    Awarded exclusively to <span className="text-[#f6dca6]">{partnerTwo}</span> for
                    making <span className="text-[#f3bfb6]">{partnerOne}&apos;s</span> world softer,
                    brighter, and endlessly happier.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizStep(0);
                      setQuizFinished(false);
                      setQuizReply('');
                    }}
                    className="glass-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Play Again</span>
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
                      Question {(quizStep % activeQuiz.length) + 1} of {activeQuiz.length}
                    </p>
                    <h3 className="font-display text-3xl text-[#fff9f6] mt-2 leading-snug">
                      {activeQuiz[quizStep % activeQuiz.length].q}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {activeQuiz[quizStep % activeQuiz.length].options.map((opt, idx) => (
                      <button
                        key={`${quizStep}-${idx}`}
                        type="button"
                        onClick={() => handleQuizAnswer(idx)}
                        className="glass-btn-secondary w-full rounded-2xl px-5 py-3.5 text-sm text-[#fff8f4] hover:border-[#f6dca6]/75 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  <p className="text-sm text-[#f6dca6] min-h-[24px] font-display italic text-xl">
                    {quizReply}
                  </p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Open When Pocket Letter Modal */}
      <AnimatePresence>
        {activeEnvelope && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-ui-modal="true"
            className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-[#03030c]/92"
            onClick={() => setActiveEnvelope(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full max-h-[85dvh] overflow-y-auto rounded-3xl p-6 sm:p-10 text-[#2b1a2e] shadow-[0_32px_90px_-14px_rgba(0,0,0,0.85)]"
              style={{
                background: 'linear-gradient(155deg, #fffaf3 0%, #f6eadb 65%, #eedfd0 100%)',
                border: '1px solid rgba(226, 178, 128, 0.7)',
              }}
            >
              <button
                type="button"
                onClick={() => setActiveEnvelope(null)}
                aria-label="Close envelope letter"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#2b1a2e]/10 hover:bg-[#2b1a2e]/20 text-[#2b1a2e] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#8f4c63]">
                {activeEnvelope.title}
              </p>
              <p className="mt-5 font-display italic text-2xl sm:text-[1.7rem] leading-relaxed text-[#2b1a2e]">
                &ldquo;{activeEnvelope.letter}&rdquo;
              </p>
              <p className="mt-7 font-display text-xl text-[#8f4c63]">
                — {activeEnvelope.signoff} ♥
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
