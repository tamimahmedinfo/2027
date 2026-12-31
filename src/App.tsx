import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  CHAPTER_ITEMS,
  INITIAL_UNIVERSE_CONFIG,
  NAV_ITEMS,
  SectionId,
  UniverseConfig,
} from './config/universeConfig';
import {
  loadSavedKeepsakes,
  saveKeepsakes,
  type KeepsakesData,
} from './data/keepsakesStore';
import { UI_STRINGS, type UiLanguage } from './data/uiStrings';
import {
  DEFAULT_MAIN_SLUG,
  loadUniverseById,
  readShareSlugFromUrl,
} from './services/universeCloud';
import { UniverseEngine, type SkyMood } from './three/UniverseEngine';
import { romanticAudio } from './audio/ambientAudio';
import { OpeningOverlay } from './components/OpeningOverlay';
import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { QuoteSection } from './components/QuoteSection';
import { StorySection } from './components/StorySection';
import { AnniversarySection } from './components/AnniversarySection';
import { LetterSection } from './components/LetterSection';
import { GardenSection } from './components/GardenSection';
import { FireworksSection } from './components/FireworksSection';
import { GallerySection } from './components/GallerySection';
import { SurpriseSection } from './components/SurpriseSection';
import { CUTE_COMPLIMENTS, SurprisesLounge } from './components/SurprisesLounge';
import { SweetCornerSection } from './components/SweetCornerSection';
import { ForeverCollectionSection } from './components/ForeverCollectionSection';
import { CoupleQuizSection } from './components/CoupleQuizSection';
import { VoiceNotesSection } from './components/VoiceNotesSection';
import { HotAirBalloonSection } from './components/HotAirBalloonSection';
import { CoupleCertificateSection } from './components/CoupleCertificateSection';
import { TimeCapsuleSection } from './components/TimeCapsuleSection';
import { ViewerPasscodeGate } from './components/ViewerPasscodeGate';
import { StoryTourBar } from './components/StoryTourBar';
import { MagicSurpriseBar } from './components/MagicSurpriseBar';
import { CelebrationBurst, type BurstEvent } from './components/CelebrationBurst';
import { MusicPlayer } from './components/MusicPlayer';
import { CursorEffects } from './components/CursorEffects';

const CONFIG_STORAGE_KEY = 'universe-2027-config-v1';
const STARLIGHT_STORAGE_KEY = 'universe-2027-starlight-v1';
const PASSCODE_UNLOCK_KEY = 'universe-2027-passcode-ok-v1';
const LANGUAGE_PREF_KEY = 'universe-2027-lang-v1';

function loadSavedConfig(): UniverseConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return INITIAL_UNIVERSE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<UniverseConfig>;
    return {
      ...INITIAL_UNIVERSE_CONFIG,
      ...parsed,
      couple: {
        ...INITIAL_UNIVERSE_CONFIG.couple,
        ...(parsed.couple ?? {}),
        ...(parsed.couple?.partnerOne === 'Me'
          ? { partnerOne: INITIAL_UNIVERSE_CONFIG.couple.partnerOne }
          : {}),
        ...(parsed.couple?.partnerTwo === 'You'
          ? { partnerTwo: INITIAL_UNIVERSE_CONFIG.couple.partnerTwo }
          : {}),
      },
      opening: {
        ...INITIAL_UNIVERSE_CONFIG.opening,
        ...(parsed.opening ?? {}),
        ...(parsed.opening?.lineOne === 'Some moments become memories.'
          ? {
              lineOne: INITIAL_UNIVERSE_CONFIG.opening.lineOne,
              lineTwo: INITIAL_UNIVERSE_CONFIG.opening.lineTwo,
            }
          : {}),
        ...(parsed.opening?.prompt === 'Ready to enter our universe?'
          ? { prompt: INITIAL_UNIVERSE_CONFIG.opening.prompt }
          : {}),
      },
      hero: {
        ...INITIAL_UNIVERSE_CONFIG.hero,
        ...(parsed.hero ?? {}),
        ...(parsed.hero?.subtitle ===
        'Another year, another chapter, another thousand reasons to choose you.'
          ? { subtitle: INITIAL_UNIVERSE_CONFIG.hero.subtitle }
          : {}),
      },
      poems: {
        ...INITIAL_UNIVERSE_CONFIG.poems,
        ...(parsed.poems ?? {}),
        items: parsed.poems?.items?.length
          ? parsed.poems.items
          : INITIAL_UNIVERSE_CONFIG.poems.items,
      },
      story: {
        ...INITIAL_UNIVERSE_CONFIG.story,
        ...(parsed.story ?? {}),
        milestones: (() => {
          const base = (
            parsed.story?.milestones?.length
              ? parsed.story.milestones
              : INITIAL_UNIVERSE_CONFIG.story.milestones
          ).map((m) => {
            if (m.id === 'day-we-met') {
              return {
                ...m,
                ...(m.date === 'Chapter One · Replace Date' || m.date === '20/april/2025'
                  ? { date: INITIAL_UNIVERSE_CONFIG.story.milestones[0].date }
                  : {}),
                ...(m.title === 'The Day We Met'
                  ? { title: INITIAL_UNIVERSE_CONFIG.story.milestones[0].title }
                  : {}),
                ...(m.image === '/src/assets/images/memory_first_met_1798518949155.jpg'
                  ? { image: INITIAL_UNIVERSE_CONFIG.story.milestones[0].image }
                  : {}),
              };
            }
            if (m.id === 'between-one-and-two') {
              return {
                ...m,
                ...(m.date === 'Chapter Two · May 2025'
                  ? { date: INITIAL_UNIVERSE_CONFIG.story.milestones[1].date }
                  : {}),
                ...(m.title === 'Growing Closer Every Day'
                  ? { title: INITIAL_UNIVERSE_CONFIG.story.milestones[1].title }
                  : {}),
              };
            }
            if (m.id === 'first-conversation') {
              return {
                ...m,
                ...(m.date === 'Chapter Two · Replace Date' ||
                m.date === 'Chapter Two 11/june/2025' ||
                m.date === 'Chapter Three 11/june/2025'
                  ? { date: INITIAL_UNIVERSE_CONFIG.story.milestones[2].date }
                  : {}),
                ...(m.title === 'Our First Conversation'
                  ? { title: INITIAL_UNIVERSE_CONFIG.story.milestones[2].title }
                  : {}),
                ...(m.image === '/src/assets/images/memory_first_chat_1798518949846.jpg'
                  ? { image: INITIAL_UNIVERSE_CONFIG.story.milestones[2].image }
                  : {}),
              };
            }
            if (m.id === 'first-special-memory') {
              return {
                ...m,
                ...(m.date === 'Chapter Three · Replace Date' ||
                m.date === 'Chapter Four · Replace Date'
                  ? { date: INITIAL_UNIVERSE_CONFIG.story.milestones[3].date }
                  : {}),
                ...(m.title === 'Our First Special Memory'
                  ? { title: INITIAL_UNIVERSE_CONFIG.story.milestones[3].title }
                  : {}),
                ...(m.image === '/src/assets/images/memory_special_walk_1798518948903.jpg'
                  ? { image: INITIAL_UNIVERSE_CONFIG.story.milestones[3].image }
                  : {}),
              };
            }
            if (m.id === 'became-special') {
              return {
                ...m,
                ...(m.date === 'Chapter Four · Replace Date' ||
                m.date === 'Chapter Five · Replace Date'
                  ? { date: INITIAL_UNIVERSE_CONFIG.story.milestones[4].date }
                  : {}),
                ...(m.title === 'When You Became My Person'
                  ? { title: INITIAL_UNIVERSE_CONFIG.story.milestones[4].title }
                  : {}),
                ...(m.image === '/src/assets/images/memory_stargazing_1798518950228.jpg'
                  ? { image: INITIAL_UNIVERSE_CONFIG.story.milestones[4].image }
                  : {}),
              };
            }
            if (m.id === 'happiest-moments') {
              return {
                ...m,
                ...(m.date === 'Chapter Five · Replace Date' ||
                m.date === 'Chapter Six · Replace Date'
                  ? { date: INITIAL_UNIVERSE_CONFIG.story.milestones[5].date }
                  : {}),
                ...(m.title === 'Our Happiest Moments'
                  ? { title: INITIAL_UNIVERSE_CONFIG.story.milestones[5].title }
                  : {}),
                ...(m.image === '/src/assets/images/memory_happiest_1798518950967.jpg'
                  ? { image: INITIAL_UNIVERSE_CONFIG.story.milestones[5].image }
                  : {}),
              };
            }
            if (m.id === 'all-our-tomorrows') {
              return {
                ...m,
                ...(m.date === 'January 1, 2027'
                  ? { date: INITIAL_UNIVERSE_CONFIG.story.milestones[6].date }
                  : {}),
                ...(m.title === 'Today & All the Tomorrows Ahead'
                  ? { title: INITIAL_UNIVERSE_CONFIG.story.milestones[6].title }
                  : {}),
                ...(m.image === '/src/assets/images/memory_tomorrows_1798518950652.jpg'
                  ? { image: INITIAL_UNIVERSE_CONFIG.story.milestones[6].image }
                  : {}),
              };
            }
            return m;
          });

          const hasBetween = base.some((m) => m.id === 'between-one-and-two');
          if (!hasBetween) {
            const firstIdx = base.findIndex((m) => m.id === 'day-we-met');
            const insertAt = firstIdx >= 0 ? firstIdx + 1 : 1;
            base.splice(insertAt, 0, INITIAL_UNIVERSE_CONFIG.story.milestones[1]);
          }
          if (!base.some((m) => m.id === 'our-7th-meet')) {
            base.push(INITIAL_UNIVERSE_CONFIG.story.milestones[7]);
          }
          if (!base.some((m) => m.id === 'our-8th-meet')) {
            base.push(INITIAL_UNIVERSE_CONFIG.story.milestones[8]);
          }
          if (!base.some((m) => m.id === 'next-meet-soon')) {
            base.push(INITIAL_UNIVERSE_CONFIG.story.milestones[9]);
          }

          return base.map((m, idx) => ({
            ...m,
            chapter: String(idx + 1).padStart(2, '0'),
          }));
        })(),
      },
      letter:
        parsed.letter?.salutation === 'My Love,' && parsed.letter?.signature === 'Your Person'
          ? INITIAL_UNIVERSE_CONFIG.letter
          : { ...INITIAL_UNIVERSE_CONFIG.letter, ...(parsed.letter ?? {}) },
      garden: {
        ...INITIAL_UNIVERSE_CONFIG.garden,
        ...(parsed.garden ?? {}),
        blossoms: parsed.garden?.blossoms?.length
          ? parsed.garden.blossoms
          : INITIAL_UNIVERSE_CONFIG.garden.blossoms,
      },
      fireworks: { ...INITIAL_UNIVERSE_CONFIG.fireworks, ...(parsed.fireworks ?? {}) },
      gallery:
        !parsed.gallery ||
        parsed.gallery.title === 'Our Photo Gallery' ||
        !parsed.gallery.photos?.length ||
        parsed.gallery.photos.some((p) => p.image?.includes('/src/assets/images/memory_'))
          ? INITIAL_UNIVERSE_CONFIG.gallery
          : {
              ...INITIAL_UNIVERSE_CONFIG.gallery,
              ...parsed.gallery,
              photos: parsed.gallery.photos,
            },
      surprise: {
        ...INITIAL_UNIVERSE_CONFIG.surprise,
        ...(parsed.surprise ?? {}),
        ...(parsed.surprise?.revealMessage ===
        'To spend another beautiful year with you.'
          ? { revealMessage: INITIAL_UNIVERSE_CONFIG.surprise.revealMessage }
          : {}),
      },
      music:
        parsed.music?.customAudioUrl && parsed.music.customAudioUrl.trim()
          ? { ...INITIAL_UNIVERSE_CONFIG.music, ...parsed.music }
          : INITIAL_UNIVERSE_CONFIG.music,
    };
  } catch {
    return INITIAL_UNIVERSE_CONFIG;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<UniverseEngine | null>(null);

  const [config, setConfig] = useState<UniverseConfig>(() => loadSavedConfig());
  const [keepsakes, setKeepsakes] = useState<KeepsakesData>(() => {
    const initialCfg = loadSavedConfig();
    return loadSavedKeepsakes(initialCfg.couple.partnerOne, initialCfg.couple.partnerTwo);
  });
  const [sceneReady, setSceneReady] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [entered, setEntered] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [activeBlossomIndex, setActiveBlossomIndex] = useState(0);
  const [giftOpened, setGiftOpened] = useState(false);

  const [activeSlug, setActiveSlug] = useState<string | null>(() => readShareSlugFromUrl());
  const [cloudBanner, setCloudBanner] = useState('');

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [skyMood, setSkyMood] = useState<SkyMood>('blush');
  const [burstEvent, setBurstEvent] = useState<BurstEvent | null>(null);
  const [sweetNotePopup, setSweetNotePopup] = useState<string | null>(null);
  const [passcodeUnlocked, setPasscodeUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(PASSCODE_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [language, setLanguage] = useState<UiLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_PREF_KEY);
      if (saved === 'en' || saved === 'bn') return saved;
    } catch {
      // ignore
    }
    return loadSavedKeepsakes().siteSettings.defaultLanguage;
  });
  const [tourActive, setTourActive] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [tourSpeedSec, setTourSpeedSec] = useState<6 | 10 | 15>(10);
  const [midnightToast, setMidnightToast] = useState(false);
  const midnightFiredRef = useRef(false);

  const strings = UI_STRINGS[language];
  const hiddenSet = new Set(keepsakes.siteSettings?.hiddenSections ?? []);
  const visibleChapters = CHAPTER_ITEMS.filter(
    (c) => c.id === 'home' || !hiddenSet.has(c.id)
  );
  const visibleNavItems = NAV_ITEMS.filter(
    (n) => n.id === 'home' || !hiddenSet.has(n.id)
  );

  const handleToggleLanguage = () => {
    const next: UiLanguage = language === 'en' ? 'bn' : 'en';
    setLanguage(next);
    try {
      window.localStorage.setItem(LANGUAGE_PREF_KEY, next);
    } catch {
      // ignore
    }
  };

  const triggerBurst = (kind: BurstEvent['kind']) => {
    setBurstEvent({ id: Date.now() + Math.random(), kind });
  };

  const handleRandomCompliment = () => {
    const customPool = keepsakes.loveNotes;
    const note =
      customPool && customPool.length > 0
        ? customPool[Math.floor(Math.random() * customPool.length)].text
        : CUTE_COMPLIMENTS[Math.floor(Math.random() * CUTE_COMPLIMENTS.length)];
    setSweetNotePopup(note);
    triggerBurst('hearts');
    romanticAudio.playChime(783.99);
  };

  useEffect(() => {
    romanticAudio.setPlaybackStateListener(setIsPlaying);
    return () => romanticAudio.setPlaybackStateListener(() => {});
  }, []);

  // Load shared universe from Firestore (?u=<slug> OR published main homepage default-2027)
  useEffect(() => {
    let cancelled = false;
    const urlSlug = readShareSlugFromUrl();
    const targetSlug = urlSlug || DEFAULT_MAIN_SLUG;

    loadUniverseById(targetSlug)
      .then((record) => {
        if (cancelled) return;
        if (record) {
          setConfig(record.config);
          if (record.keepsakes) {
            setKeepsakes(record.keepsakes);
            saveKeepsakes(record.keepsakes);
            try {
              const savedLang = window.localStorage.getItem(LANGUAGE_PREF_KEY);
              if (savedLang !== 'en' && savedLang !== 'bn') {
                setLanguage(record.keepsakes.siteSettings.defaultLanguage);
              }
            } catch {
              // ignore
            }
          }
          setStarlightEnabled(record.starlightEnabled);
          setReducedMotion(record.reducedMotion);
          setActiveSlug(record.slug);
        } else if (urlSlug) {
          setCloudBanner(`Shared link "${urlSlug}" was not found. Showing local universe.`);
          window.setTimeout(() => setCloudBanner(''), 5000);
        }
      })
      .catch(() => {
        // Offline or unreachable — stay gracefully on local cache
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const [starlightEnabled, setStarlightEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(STARLIGHT_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Save editable content locally so every tweak persists
  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors (e.g., very large custom photo uploads)
    }
    romanticAudio.setCustomUrl(config.music.customAudioUrl);
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STARLIGHT_STORAGE_KEY, String(starlightEnabled));
    } catch {
      // Ignore
    }
    engineRef.current?.setStarlightEnabled(starlightEnabled);
  }, [starlightEnabled]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
    engineRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Mount single unified Three.js UniverseEngine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    try {
      const engine = new UniverseEngine(
        mount,
        {
          onReady: () => setSceneReady(true),
          onContextLost: () => setWebglFallback(true),
          onFlowerClick: (idx) => {
            setActiveBlossomIndex(idx);
            romanticAudio.playChime(520 + idx * 62);
          },
          onGiftBoxClick: () => {
            setGiftOpened((prev) => {
              const next = !prev;
              if (next) romanticAudio.playBurstSound();
              return next;
            });
          },
        },
        config.garden.blossoms.map((b) => b.color)
      );
      engine.setReducedMotion(reducedMotion);
      engine.setStarlightEnabled(starlightEnabled);
      engineRef.current = engine;
    } catch {
      setWebglFallback(true);
      setSceneReady(true);
    }

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep 3D gift box synced
  useEffect(() => {
    engineRef.current?.setGiftOpened(giftOpened);
  }, [giftOpened]);

  // Scroll spy to smoothly fly 3D camera between sections
  useEffect(() => {
    if (!entered) return;
    const observers: IntersectionObserver[] = [];

    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      let best: IntersectionObserverEntry | null = null;
      for (const entry of entries) {
        if (entry.isIntersecting) {
          if (!best || entry.intersectionRatio > best.intersectionRatio) {
            best = entry;
          }
        }
      }
      if (best) {
        const id = best.target.id as SectionId;
        setActiveSection(id);
        engineRef.current?.setSection(id);
      }
    };

    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: '-28% 0px -38% 0px',
      threshold: [0.15, 0.35, 0.55],
    });
    observers.push(observer);

    visibleChapters.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observers.forEach((o) => o.disconnect());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered, keepsakes.siteSettings.hiddenSections.join(',')]);

  // Automatic Midnight 2027 Grand Celebration when countdown hits zero
  useEffect(() => {
    if (!entered || midnightFiredRef.current) return;
    const targetMs = new Date(config.couple.countdownTargetISO).getTime();
    if (Number.isNaN(targetMs)) return;

    const fireCelebration = () => {
      if (midnightFiredRef.current) return;
      midnightFiredRef.current = true;
      setMidnightToast(true);
      triggerBurst('hearts');
      engineRef.current?.launchGrandFinale('finale');
      engineRef.current?.triggerLoveShower();
      romanticAudio.playBurstSound();
    };

    if (Date.now() >= targetMs) {
      // Already past midnight: launch a gentle welcome fireworks toast once per session
      const timer = window.setTimeout(fireCelebration, 1200);
      return () => window.clearTimeout(timer);
    }

    const waitMs = targetMs - Date.now();
    if (waitMs > 2_000_000_000) return;
    const timer = window.setTimeout(fireCelebration, waitMs);
    return () => window.clearTimeout(timer);
  }, [entered, config.couple.countdownTargetISO]);

  // Guided Story Tour auto-advancer across visible chapters
  useEffect(() => {
    if (!tourActive || tourPaused || !entered || visibleChapters.length <= 1) return;
    const timer = window.setInterval(() => {
      const curIdx = visibleChapters.findIndex((c) => c.id === activeSection);
      const nextIdx = curIdx >= 0 ? (curIdx + 1) % visibleChapters.length : 0;
      const target = visibleChapters[nextIdx];
      handleNavigate(target.id);
    }, tourSpeedSec * 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourActive, tourPaused, tourSpeedSec, activeSection, entered, keepsakes.siteSettings.hiddenSections.join(',')]);

  const handleEnterUniverse = async () => {
    setEntered(true);
    engineRef.current?.enterUniverse();
    window.scrollTo({ top: 0, behavior: 'auto' });
    const ok = await romanticAudio.play();
    if (ok) setIsPlaying(true);
  };

  const handleNavigate = (id: SectionId) => {
    setActiveSection(id);
    engineRef.current?.setSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleToggleMusic = async () => {
    if (isPlaying) {
      romanticAudio.pause();
      setIsPlaying(false);
    } else {
      const ok = await romanticAudio.play();
      setIsPlaying(ok);
    }
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    romanticAudio.setVolume(v);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050510] text-[#fff8f4] overflow-x-clip">
      {/* Isolated Persistent 3D WebGL Canvas Mount */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0 w-full h-full"
        aria-hidden="true"
      />

      {/* Graceful Fallback Backdrop if WebGL is unavailable */}
      {webglFallback && (
        <div
          className="fixed inset-0 z-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 25% 22%, rgba(112,86,176,0.34), transparent 52%), radial-gradient(circle at 75% 68%, rgba(230,169,161,0.24), transparent 50%), #050510',
          }}
        />
      )}

      {/* Subtle atmospheric vignette preserving vibrant stars while keeping overlay text legible */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(5,5,16,0.12) 25%, rgba(5,5,16,0.62) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Custom cursor + click heart particles */}
      <CursorEffects reducedMotion={reducedMotion} />

      {/* Private Viewer Passcode Gate */}
      {keepsakes.siteSettings?.passcodeEnabled && !passcodeUnlocked && (
        <ViewerPasscodeGate
          wordmark={config.couple.wordmark}
          settings={keepsakes.siteSettings}
          strings={strings}
          onUnlock={() => {
            setPasscodeUnlocked(true);
            try {
              window.sessionStorage.setItem(PASSCODE_UNLOCK_KEY, '1');
            } catch {
              // ignore
            }
            triggerBurst('hearts');
            romanticAudio.playChime(659.25);
          }}
        />
      )}

      {/* Full-Screen Opening Experience */}
      <OpeningOverlay
        visible={
          !entered &&
          (!keepsakes.siteSettings?.passcodeEnabled || passcodeUnlocked)
        }
        isLoading={!sceneReady}
        lineOne={config.opening.lineOne}
        lineTwo={config.opening.lineTwo}
        prompt={config.opening.prompt}
        cta={config.opening.cta}
        onEnter={() => void handleEnterUniverse()}
      />

      {/* Main Interactive Universe (always mounted for zero-latency scroll) */}
      <div
        className={`relative z-10 transition-opacity duration-1000 ${
          entered ? 'opacity-100' : 'opacity-0 pointer-events-none h-[100dvh] overflow-hidden'
        }`}
      >
        <Navigation
          wordmark={config.couple.wordmark}
          activeSection={activeSection}
          visibleChapters={visibleChapters}
          visibleNavItems={visibleNavItems}
          language={language}
          strings={strings}
          tourActive={tourActive}
          onToggleLanguage={handleToggleLanguage}
          onToggleTour={() => {
            if (tourActive) {
              setTourActive(false);
              setTourPaused(false);
            } else {
              setTourActive(true);
              setTourPaused(false);
            }
          }}
          onNavigate={handleNavigate}
        />

        {cloudBanner && (
          <div
            data-ui-modal="true"
            className="fixed top-[max(4.5rem,calc(env(safe-area-inset-top)+4rem))] left-1/2 -translate-x-1/2 z-40 glass-panel rounded-full px-4 sm:px-5 py-2 text-xs text-[#f6dca6] max-w-[92vw] text-center"
          >
            {cloudBanner}
          </div>
        )}

        <main>
          <HeroSection
            heading={config.hero.heading}
            subtitle={config.hero.subtitle}
            countdownTargetISO={config.couple.countdownTargetISO}
            timezoneLabel={config.couple.timezoneLabel}
            celebrationHeading={config.hero.celebrationHeading}
            celebrationMessage={config.hero.celebrationMessage}
            onExploreStory={() => handleNavigate('story')}
            onTriggerSparkle={() => {
              engineRef.current?.spawnCameraBurst(55, 0xf6dca6);
              engineRef.current?.spawnCameraBurst(40, 0xf6a9bc);
              if (starlightEnabled) engineRef.current?.spawnShootingStar();
              romanticAudio.playBurstSound();
            }}
          />

          {!hiddenSet.has('poems') && (
            <QuoteSection
              title={config.poems.title}
              subtitle={config.poems.subtitle}
              items={config.poems.items}
              onCycleEffect={() => {
                engineRef.current?.spawnCameraBurst(24, 0xf6dca6);
                if (starlightEnabled) engineRef.current?.spawnShootingStar();
                romanticAudio.playChime(587.33);
              }}
            />
          )}

          {!hiddenSet.has('story') && (
            <StorySection
              title={config.story.title}
              subtitle={config.story.subtitle}
              milestones={config.story.milestones}
            />
          )}

          {!hiddenSet.has('anniversary') && (
            <AnniversarySection
              anniversary={keepsakes.anniversary}
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              language={language}
              onBurst={triggerBurst}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 659.25)}
            />
          )}

          {!hiddenSet.has('letter') && (
            <LetterSection
              letter={config.letter}
              onOpenEffect={() => {
                engineRef.current?.spawnCameraBurst(42, 0xfad7de);
                romanticAudio.playChime(659.25);
              }}
            />
          )}

          {!hiddenSet.has('garden') && (
            <GardenSection
              title={config.garden.title}
              subtitle={config.garden.subtitle}
              blossoms={config.garden.blossoms}
              activeBlossomIndex={activeBlossomIndex}
              onSelectBlossom={(idx) => {
                setActiveBlossomIndex(idx);
                engineRef.current?.setHighlightedFlower(idx);
                romanticAudio.playChime(520 + idx * 62);
              }}
            />
          )}

          {!hiddenSet.has('fireworks') && (
            <FireworksSection
              headline={config.fireworks.headline}
              lines={config.fireworks.lines}
              cta={config.fireworks.cta}
              onCelebrate={(style) => {
                engineRef.current?.launchGrandFinale(style);
                romanticAudio.playBurstSound();
              }}
            />
          )}

          {!hiddenSet.has('gallery') && (
            <GallerySection
              title={config.gallery.title}
              subtitle={config.gallery.subtitle}
              photos={config.gallery.photos}
            />
          )}

          {!hiddenSet.has('magic-corner') && (
            <SurprisesLounge
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              customNotes={keepsakes.loveNotes}
              customVouchers={keepsakes.extras.vouchers}
              customOpenWhen={keepsakes.openWhenSix}
              customQuizQuestions={keepsakes.coupleQuiz.questions}
              onRelease3DLantern={(hex) => engineRef.current?.releaseSkyLantern(hex)}
              onBurst={triggerBurst}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 659.25)}
            />
          )}

          {!hiddenSet.has('cute-corner') && (
            <SweetCornerSection
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              customDateOptions={keepsakes.extras.dateOptions}
              customFortunes={keepsakes.extras.fortunes}
              customMoods={keepsakes.extras.moods}
              onBurst={triggerBurst}
              onReleaseLantern={(hex) => engineRef.current?.releaseSkyLantern(hex)}
              onMoodShift={(next) => {
                setSkyMood(next);
                engineRef.current?.setMagicMood(next);
              }}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 659.25)}
            />
          )}

          {!hiddenSet.has('forever-collection') && (
            <ForeverCollectionSection
              keepsakes={keepsakes}
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              songTitle={config.music.title}
              songArtist={config.music.artist}
              isPlaying={isPlaying}
              onTogglePlay={() => void handleToggleMusic()}
              onBurst={triggerBurst}
              onReleaseLantern={(hex) => engineRef.current?.releaseSkyLantern(hex)}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 659.25)}
            />
          )}

          {!hiddenSet.has('couple-quiz') && (
            <CoupleQuizSection
              quiz={keepsakes.coupleQuiz}
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              onBurst={triggerBurst}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 659.25)}
            />
          )}

          {!hiddenSet.has('voice-notes') && (
            <VoiceNotesSection
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              isBgMusicPlaying={isPlaying}
              onPauseBgMusic={() => {
                romanticAudio.pause();
                setIsPlaying(false);
              }}
              reducedMotion={reducedMotion}
              refreshKey={0}
              activeSlug={activeSlug}
              dismissedPresets={keepsakes.siteSettings.dismissedVoicePresets}
            />
          )}

          {!hiddenSet.has('balloon-wishes') && (
            <HotAirBalloonSection
              wishes={keepsakes.balloonWishes}
              reducedMotion={reducedMotion}
              onReleaseBalloon={(opts) => engineRef.current?.releaseHotAirBalloon(opts)}
              onBurst={triggerBurst}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 698.46)}
            />
          )}

          {!hiddenSet.has('couple-certificate') && (
            <CoupleCertificateSection
              certificate={keepsakes.coupleCertificate}
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              onBurst={triggerBurst}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 659.25)}
            />
          )}

          {!hiddenSet.has('time-capsule') && (
            <TimeCapsuleSection
              capsule={keepsakes.timeCapsule}
              strings={strings}
              onBurst={triggerBurst}
              onPlayChime={(freq) => romanticAudio.playChime(freq ?? 659.25)}
            />
          )}

          {!hiddenSet.has('surprise') && (
            <SurpriseSection
              kicker={config.surprise.kicker}
              prompt={config.surprise.prompt}
              revealMessage={config.surprise.revealMessage}
              wishHeading={config.surprise.wishHeading}
              partnerOne={config.couple.partnerOne}
              partnerTwo={config.couple.partnerTwo}
              giftOpened={giftOpened}
              onToggleGift={(open) => {
                setGiftOpened(open);
                if (open) {
                  romanticAudio.playBurstSound();
                  triggerBurst('hearts');
                  engineRef.current?.triggerLoveShower();
                }
              }}
              activeSlug={activeSlug}
              wishesVersion={0}
            />
          )}
        </main>

        <MusicPlayer
          title={config.music.title}
          artist={config.music.artist}
          customAudioUrl={config.music.customAudioUrl}
          isPlaying={isPlaying}
          volume={volume}
          onTogglePlay={() => void handleToggleMusic()}
          onVolumeChange={handleVolumeChange}
        />

        {/* Floating Magic Surprise Launcher */}
        <MagicSurpriseBar
          mood={skyMood}
          onChangeMood={(next) => {
            setSkyMood(next);
            engineRef.current?.setMagicMood(next);
            romanticAudio.playChime(587.33);
          }}
          onSendKissShower={() => {
            triggerBurst('kisses');
            engineRef.current?.triggerLoveShower();
            romanticAudio.playBurstSound();
          }}
          onReleaseLantern={() => {
            const palette = [0xf6dca6, 0xf7a8b8, 0xd8b4fe, 0xb7dbff];
            const color = palette[Math.floor(Math.random() * palette.length)];
            engineRef.current?.releaseSkyLantern(color);
            triggerBurst('stars');
            romanticAudio.playChime(659.25);
          }}
          onShootingStars={() => {
            setStarlightEnabled(true);
            for (let i = 0; i < 4; i++) {
              window.setTimeout(() => engineRef.current?.spawnShootingStar(), i * 240);
            }
            triggerBurst('stars');
            romanticAudio.playChime(880);
          }}
          onRandomCompliment={handleRandomCompliment}
        />

        {/* Secret Sweet Note Pop-up */}
        {sweetNotePopup && (
          <div
            data-ui-modal="true"
            className="fixed inset-0 z-[72] flex items-center justify-center p-4 sm:p-5 bg-[#03030c]/72"
            onClick={() => setSweetNotePopup(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="glass-panel max-w-md w-full max-h-[85dvh] overflow-y-auto rounded-3xl p-6 sm:p-8 text-center space-y-4 sm:space-y-5 border-[#f6dca6]/45"
            >
              <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#f6dca6]">
                {strings.sweetNoteTitle} ♥
              </p>
              <p className="font-display italic text-2xl sm:text-3xl text-[#fff9f6] leading-snug">
                &ldquo;{sweetNotePopup}&rdquo;
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleRandomCompliment}
                  className="glass-btn-secondary px-4 py-2 rounded-full text-xs text-[#f6dca6] cursor-pointer"
                >
                  {strings.sweetNoteAnother}
                </button>
                <button
                  type="button"
                  onClick={() => setSweetNotePopup(null)}
                  className="glass-btn-primary px-5 py-2 rounded-full text-xs font-medium cursor-pointer"
                >
                  {strings.sweetNoteKeep}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Full-screen floating heart/star/kiss celebration bursts */}
        <CelebrationBurst event={burstEvent} reducedMotion={reducedMotion} />

        {/* Guided Story Tour Bar */}
        {(() => {
          const curIdx = Math.max(
            0,
            visibleChapters.findIndex((c) => c.id === activeSection)
          );
          const cur = visibleChapters[curIdx] ?? CHAPTER_ITEMS[0];
          return (
            <StoryTourBar
              active={tourActive}
              paused={tourPaused}
              currentNumber={cur.number}
              currentLabel={cur.label}
              index={curIdx}
              total={visibleChapters.length}
              speedSec={tourSpeedSec}
              strings={strings}
              onTogglePause={() => setTourPaused((p) => !p)}
              onPrev={() => {
                const prevIdx = (curIdx - 1 + visibleChapters.length) % visibleChapters.length;
                handleNavigate(visibleChapters[prevIdx].id);
              }}
              onNext={() => {
                const nextIdx = (curIdx + 1) % visibleChapters.length;
                handleNavigate(visibleChapters[nextIdx].id);
              }}
              onCycleSpeed={() =>
                setTourSpeedSec((s) => (s === 6 ? 10 : s === 10 ? 15 : 6))
              }
              onClose={() => {
                setTourActive(false);
                setTourPaused(false);
              }}
            />
          );
        })()}

        {/* Automatic Midnight 2027 Celebration Toast */}
        {midnightToast && (
          <div
            data-ui-modal="true"
            className="fixed top-[max(4.5rem,calc(env(safe-area-inset-top)+4rem))] left-1/2 -translate-x-1/2 z-[48] w-[calc(100%-1.5rem)] max-w-md glass-panel rounded-3xl px-4 sm:px-5 py-3.5 sm:py-4 text-center border-[#f6dca6]/55 space-y-2.5"
          >
            <p className="font-display italic text-2xl text-[#f6dca6]">
              {strings.midnightBannerTitle}
            </p>
            <p className="text-xs text-[#f0e4eb]">{strings.midnightBannerBody}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  engineRef.current?.launchGrandFinale('finale');
                  triggerBurst('hearts');
                  romanticAudio.playBurstSound();
                }}
                className="glass-btn-primary px-4 py-1.5 rounded-full text-xs cursor-pointer"
              >
                {strings.midnightFireworksBtn}
              </button>
              <button
                type="button"
                onClick={() => setMidnightToast(false)}
                className="glass-btn-secondary px-3.5 py-1.5 rounded-full text-xs text-[#e8dce3] cursor-pointer"
              >
                {strings.navClose}
              </button>
            </div>
          </div>
        )}

        {/* Quick One-Tap Starlight Rain & Shooting Stars Atmosphere Toggle */}
        <button
          type="button"
          data-ui-modal="true"
          aria-pressed={starlightEnabled}
          onClick={() => setStarlightEnabled((prev) => !prev)}
          className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] sm:right-4 z-40 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs font-medium tracking-[0.04em] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] ${
            starlightEnabled
              ? 'bg-[#1a1636]/94 text-[#fff8f4] border border-[#f6dca6]/55 shadow-[0_12px_32px_-10px_rgba(246,220,166,0.35)]'
              : 'bg-[#090a1a]/92 text-[#ded2db] border border-white/22 hover:border-[#f0b6ad]/50 hover:text-white'
          }`}
        >
          <Sparkles
            className={`w-3.5 h-3.5 ${starlightEnabled ? 'text-[#f6dca6]' : 'text-[#b5a7b4]'}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">{strings.starlightLabel}</span>
          <span className="sm:hidden">{strings.starlightShort}</span>
          <span
            className={`font-mono-tabular text-[10px] ${
              starlightEnabled ? 'text-[#f6dca6]' : 'text-[#c2b5c0]'
            }`}
          >
            {starlightEnabled ? strings.onLabel : strings.offLabel}
          </span>
        </button>
      </div>
    </div>
  );
}
