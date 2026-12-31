import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, RotateCw, Sparkles } from 'lucide-react';
import type { BalloonWishItem } from '../data/keepsakesStore';

interface BalloonTheme {
  id: string;
  label: string;
  primaryHex: number;
  accentHex: number;
  primaryCss: string;
  accentCss: string;
}

const BALLOON_THEMES: BalloonTheme[] = [
  {
    id: 'rose-dusk',
    label: 'Rose Dusk',
    primaryHex: 0xd88394,
    accentHex: 0xf6dca6,
    primaryCss: '#d88394',
    accentCss: '#f6dca6',
  },
  {
    id: 'golden-hour',
    label: 'Golden Hour',
    primaryHex: 0xe6b46c,
    accentHex: 0xfff0d4,
    primaryCss: '#e6b46c',
    accentCss: '#fff0d4',
  },
  {
    id: 'lavender-night',
    label: 'Starlight Violet',
    primaryHex: 0x9b74c9,
    accentHex: 0xfad7de,
    primaryCss: '#9b74c9',
    accentCss: '#fad7de',
  },
  {
    id: 'pearl-blush',
    label: 'Pearl Blush',
    primaryHex: 0xf0b6ad,
    accentHex: 0xffeef2,
    primaryCss: '#f0b6ad',
    accentCss: '#ffeef2',
  },
  {
    id: 'midnight-aurora',
    label: 'Twilight Blue',
    primaryHex: 0x7699d4,
    accentHex: 0xf6dca6,
    primaryCss: '#7699d4',
    accentCss: '#f6dca6',
  },
];

interface HotAirBalloonSectionProps {
  wishes: BalloonWishItem[];
  reducedMotion: boolean;
  onReleaseBalloon: (opts: {
    primaryColor: number;
    accentColor: number;
    wishText: string;
    scale?: number;
  }) => void;
  onBurst: (kind: 'hearts' | 'stars' | 'petals' | 'kisses') => void;
  onPlayChime: (freq?: number) => void;
}

export function HotAirBalloonSection({
  wishes,
  reducedMotion,
  onReleaseBalloon,
  onBurst,
  onPlayChime,
}: HotAirBalloonSectionProps) {
  const [activeWishId, setActiveWishId] = useState<string | null>(null);
  const [skyPeek, setSkyPeek] = useState(false);
  const [launchedNotice, setLaunchedNotice] = useState('');

  const featuredWish =
    wishes.find((w) => w.id === activeWishId) ?? wishes[0] ?? null;

  const activeTheme =
    BALLOON_THEMES.find((t) => t.id === featuredWish?.themeId) ?? BALLOON_THEMES[0];

  const announceLaunch = (msg: string) => {
    setLaunchedNotice(msg);
    window.setTimeout(() => setLaunchedNotice(''), 4200);
  };

  const handleLaunchWish = (item: BalloonWishItem) => {
    setActiveWishId(item.id);
    const theme =
      BALLOON_THEMES.find((t) => t.id === item.themeId) ?? BALLOON_THEMES[0];
    onReleaseBalloon({
      primaryColor: theme.primaryHex,
      accentColor: theme.accentHex,
      wishText: item.text,
      scale: 1.0,
    });
    onBurst('stars');
    onPlayChime(698.46);
    announceLaunch(`Watching "${item.text.slice(0, 34)}${item.text.length > 34 ? '…' : ''}" float into the stars.`);
  };

  const handleReleaseFleet = () => {
    const fleet = wishes.slice(0, 3);
    if (fleet.length > 0) {
      fleet.forEach((item, idx) => {
        const th =
          BALLOON_THEMES.find((t) => t.id === item.themeId) ?? BALLOON_THEMES[idx % BALLOON_THEMES.length];
        window.setTimeout(() => {
          onReleaseBalloon({
            primaryColor: th.primaryHex,
            accentColor: th.accentHex,
            wishText: idx === 1 ? item.text : '',
            scale: 0.8 + idx * 0.14,
          });
          onPlayChime(587.33 + idx * 95);
        }, idx * 420);
      });
    } else {
      [BALLOON_THEMES[0], BALLOON_THEMES[1], BALLOON_THEMES[2]].forEach((th, idx) => {
        window.setTimeout(() => {
          onReleaseBalloon({
            primaryColor: th.primaryHex,
            accentColor: th.accentHex,
            wishText: idx === 1 ? 'Forever rising together through 2027' : '',
            scale: 0.8 + idx * 0.14,
          });
          onPlayChime(587.33 + idx * 95);
        }, idx * 420);
      });
    }
    onBurst('hearts');
    announceLaunch('Three wish balloons are soaring together into the starry sky.');
  };

  return (
    <section
      id="balloon-wishes"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-2xl mx-auto mb-10 px-4 py-3 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.22em] text-[#f6dca6] font-mono-tabular text-shadow-soft">
          Sky Lanterns &amp; Dreams
        </p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,3.9rem)] leading-[1.1] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          Hot Air Balloon Wishes
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#f0e4eb] leading-relaxed text-shadow-soft">
          Tap any wish below to watch a glowing 3D hot air balloon carry it up into the starry night sky.
        </p>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setSkyPeek((prev) => !prev)}
            className="glass-btn-secondary inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs tracking-[0.03em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
          >
            {skyPeek ? (
              <Eye className="w-3.5 h-3.5 text-[#f6dca6]" aria-hidden="true" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-[#f0b6ad]" aria-hidden="true" />
            )}
            <span>{skyPeek ? 'Show Wish Sky' : 'Clear View of 3D Sky'}</span>
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {launchedNotice && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-5 text-xs sm:text-sm text-[#f6dca6] text-center font-mono-tabular text-shadow-soft"
          >
            {launchedNotice}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Main Content (fades softly when peeking directly at the 3D sky) */}
      <div
        className={`w-full max-w-6xl transition-opacity duration-500 ${
          skyPeek ? 'opacity-15 pointer-events-none select-none' : 'opacity-100'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-5 sm:gap-6 items-stretch">
          {/* Left: Featured Balloon Display */}
          <div className="min-w-0 glass-panel rounded-3xl p-5 sm:p-8 flex flex-col items-center justify-between gap-6 text-center">
            <div className="flex flex-col items-center justify-center py-2">
                <motion.div
                  animate={
                    reducedMotion
                      ? undefined
                      : { y: [0, -8, 0], rotate: [-1.8, 1.8, -1.8] }
                  }
                  transition={{
                    duration: 5.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="relative flex flex-col items-center"
                >
                  <svg
                    viewBox="0 0 180 230"
                    className="w-36 sm:w-44 h-auto overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="balloon-warm-glow" cx="50%" cy="62%" r="55%">
                        <stop offset="0%" stopColor="#ffdd9e" stopOpacity="0.48" />
                        <stop offset="100%" stopColor="#ffdd9e" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="balloon-silk-fade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={activeTheme.primaryCss} />
                        <stop offset="100%" stopColor={activeTheme.accentCss} stopOpacity="0.92" />
                      </linearGradient>
                      <clipPath id="balloon-clip">
                        <path d="M90 12 C42 12, 22 52, 22 86 C22 126, 62 152, 72 164 L108 164 C118 152, 158 126, 158 86 C158 52, 138 12, 90 12 Z" />
                      </clipPath>
                    </defs>

                    {/* Soft ambient halo */}
                    <circle cx="90" cy="96" r="82" fill="url(#balloon-warm-glow)" />

                    {/* Striped silk envelope */}
                    <g clipPath="url(#balloon-clip)">
                      <rect x="20" y="10" width="140" height="160" fill={activeTheme.primaryCss} />
                      <path
                        d="M90 12 C62 12, 46 52, 46 86 C46 126, 74 152, 80 164 L100 164 C106 152, 134 126, 134 86 C134 52, 118 12, 90 12 Z"
                        fill={activeTheme.accentCss}
                        opacity="0.88"
                      />
                      <path
                        d="M90 12 C76 12, 69 52, 69 86 C69 126, 82 152, 85 164 L95 164 C98 152, 111 126, 111 86 C111 52, 104 12, 90 12 Z"
                        fill={activeTheme.primaryCss}
                        opacity="0.92"
                      />
                      {/* Gold equator band */}
                      <rect x="18" y="88" width="144" height="7" fill="#f6dca6" opacity="0.9" />
                      <path
                        d="M20 96 Q44 109 66 96 T114 96 T160 96"
                        fill="none"
                        stroke="#fff5da"
                        strokeWidth="1.6"
                        opacity="0.85"
                      />
                      {/* Soft inner burner glow near throat */}
                      <ellipse cx="90" cy="160" rx="34" ry="26" fill="#ffdf9e" opacity="0.45" />
                    </g>

                    {/* Envelope outline */}
                    <path
                      d="M90 12 C42 12, 22 52, 22 86 C22 126, 62 152, 72 164 L108 164 C118 152, 158 126, 158 86 C158 52, 138 12, 90 12 Z"
                      fill="none"
                      stroke="rgba(255,244,225,0.45)"
                      strokeWidth="1.5"
                    />

                    {/* Gold collar ring */}
                    <rect x="70" y="162" width="40" height="5" rx="2.5" fill="#f6dca6" />

                    {/* Flickering burner flame */}
                    <motion.path
                      d="M90 166 C85 174, 86 181, 90 183 C94 181, 95 174, 90 166 Z"
                      fill="#fff4cf"
                      animate={reducedMotion ? undefined : { scaleY: [0.88, 1.18, 0.94] }}
                      transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
                      style={{ transformOrigin: '90px 180px' }}
                    />

                    {/* Rigging ropes */}
                    <line x1="74" y1="167" x2="77" y2="191" stroke="#c89e78" strokeWidth="1.4" />
                    <line x1="106" y1="167" x2="103" y2="191" stroke="#c89e78" strokeWidth="1.4" />
                    <line x1="84" y1="167" x2="84" y2="191" stroke="#c89e78" strokeWidth="1.1" opacity="0.7" />
                    <line x1="96" y1="167" x2="96" y2="191" stroke="#c89e78" strokeWidth="1.1" opacity="0.7" />

                    {/* Wicker basket */}
                    <rect x="74" y="191" width="32" height="22" rx="4" fill="#603e28" stroke="#f6dca6" strokeWidth="1.3" />
                    <line x1="74" y1="199" x2="106" y2="199" stroke="#85583a" strokeWidth="1" />
                    <line x1="74" y1="206" x2="106" y2="206" stroke="#85583a" strokeWidth="1" />
                  </svg>

                  {/* Hanging wish preview ribbon */}
                  <div className="mt-1 px-3 py-1 rounded-md border border-[#f6dca6]/55 bg-[#231533]/92 max-w-[230px] text-center">
                    <p className="font-display italic text-xs text-[#fff8ee] truncate">
                      {featuredWish?.text || 'Forever with you ♥'}
                    </p>
                  </div>
                </motion.div>
              </div>

              {featuredWish && (
                <div className="space-y-2 max-w-sm">
                  <p className="font-display italic text-2xl sm:text-3xl text-[#fff9f6] leading-snug">
                    &ldquo;{featuredWish.text}&rdquo;
                  </p>
                  <p className="text-xs font-mono-tabular text-[#cbbdc8]">
                    {featuredWish.sender} · {featuredWish.releasedAt} · {activeTheme.label}
                  </p>
                </div>
              )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-white/10 w-full">
              <button
                type="button"
                onClick={handleReleaseFleet}
                className="glass-btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#f6dca6]" aria-hidden="true" />
                <span>Release 3 Together</span>
              </button>

              {featuredWish && (
                <button
                  type="button"
                  onClick={() => handleLaunchWish(featuredWish)}
                  className="glass-btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-medium tracking-[0.03em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Watch Balloon Rise</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Released Sky Wishes Ledger (Read-Only) */}
          <div className="min-w-0 glass-panel rounded-3xl p-5 sm:p-8 flex flex-col">
            <div className="flex items-baseline justify-between pb-4 border-b border-white/10">
              <h3 className="font-display text-2xl text-[#fff9f6]">Saved Sky Wishes</h3>
              <span className="text-xs font-mono-tabular text-[#d3c5d0]">
                {wishes.length} {wishes.length === 1 ? 'wish' : 'wishes'}
              </span>
            </div>

            <div className="divide-y divide-white/10 flex-1 overflow-y-auto max-h-[390px] pr-1 mt-1">
              {wishes.map((item) => {
                const theme =
                  BALLOON_THEMES.find((t) => t.id === item.themeId) ?? BALLOON_THEMES[0];
                const isSelected = featuredWish?.id === item.id;
                return (
                  <div
                    key={item.id}
                    className={`py-4 flex items-start gap-3.5 transition-colors ${
                      isSelected ? 'text-[#fff9f6]' : 'text-[#e3d7df]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full mt-1.5 shrink-0 border border-white/25"
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(135deg, ${theme.primaryCss} 50%, ${theme.accentCss} 50%)`,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setActiveWishId(item.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className={`text-sm leading-relaxed ${isSelected ? 'text-[#f6dca6]' : 'text-[#fff9f6]'}`}>
                        &ldquo;{item.text}&rdquo;
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#cbbdc8] mt-1">
                        <span>{item.sender}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.releasedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{theme.label}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleLaunchWish(item)}
                      aria-label={`Watch "${item.text}" float up`}
                      title="Watch Balloon Rise"
                      className="p-2 rounded-full text-[#f6dca6] hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
                    >
                      <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}

              {wishes.length === 0 && (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm text-[#e3d7df]">No wishes added yet.</p>
                  <p className="text-xs text-[#cbbdc8]">
                    Tap &ldquo;Release 3 Together&rdquo; to watch glowing silk balloons drift into the stars.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
