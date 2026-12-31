import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  INITIAL_UNIVERSE_CONFIG,
  type UniverseConfig,
} from '../config/universeConfig';
import {
  getDefaultKeepsakes,
  type KeepsakesData,
  type SpecialDateNote,
} from '../data/keepsakesStore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { type VoiceMood } from '../utils/voiceNotesStore';

export const DEFAULT_MAIN_SLUG = 'default-2027';
export const MAX_FIRESTORE_SAFE_BYTES = 900_000;

export interface CloudUniverseRecord {
  slug: string;
  ownerId: string;
  config: UniverseConfig;
  keepsakes?: KeepsakesData;
  starlightEnabled: boolean;
  reducedMotion: boolean;
  updatedAtMs: number;
}

export interface CloudUniverseSummary {
  slug: string;
  title: string;
  partnerOne: string;
  partnerTwo: string;
  updatedAtMs: number;
}

export interface CloudWish {
  id: string;
  universeId: string;
  authorUid: string;
  author: string;
  text: string;
  dateLabel: string;
  createdAtMs: number;
}

function clampStr(value: unknown, maxLen: number, fallback = ''): string {
  const str = typeof value === 'string' ? value : fallback;
  return str.slice(0, maxLen);
}

function clampNonEmpty(value: unknown, maxLen: number, fallback: string): string {
  const str = typeof value === 'string' ? value.trim() : '';
  return (str || fallback).slice(0, maxLen);
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-zA-Z0-9_-]{3,64}$/.test(slug);
}

export function generateRandomSlug(partnerOne?: string, partnerTwo?: string): string {
  const p1 = sanitizeSlug(partnerOne || '').slice(0, 14);
  const p2 = sanitizeSlug(partnerTwo || '').slice(0, 14);
  const rand = Math.random().toString(36).slice(2, 8);
  const base = p1 && p2 ? `${p1}-${p2}` : 'our-2027';
  return sanitizeSlug(`${base}-${rand}`).slice(0, 64);
}

export function buildShareUrl(slug: string): string {
  const url = new URL(window.location.href);
  url.searchParams.set('u', slug);
  url.hash = '';
  return url.toString();
}

export function readShareSlugFromUrl(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('u');
    if (!raw) return null;
    const cleaned = raw.trim();
    return isValidSlug(cleaned) ? cleaned : null;
  } catch {
    return null;
  }
}

export function updateBrowserShareParam(slug: string | null) {
  try {
    const url = new URL(window.location.href);
    if (slug && isValidSlug(slug)) {
      url.searchParams.set('u', slug);
    } else {
      url.searchParams.delete('u');
    }
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history API errors in restricted environments
  }
}

/**
 * Compresses an uploaded image file to a compact JPEG data URL so it remains
 * well within Firestore's 1MB document limit while looking crisp on screens.
 */
export function compressImageToDataUrl(
  file: File,
  maxWidth = 880,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Enforces exact keys, types, string lengths, and array caps matching
 * firebase-blueprint.json and firestore.rules.
 */
export function sanitizeConfigForCloud(input: UniverseConfig): UniverseConfig {
  const def = INITIAL_UNIVERSE_CONFIG;
  const yearNum = Number.isInteger(input.couple?.year)
    ? Math.min(2100, Math.max(2000, input.couple.year))
    : def.couple.year;

  return {
    couple: {
      universeTitle: clampNonEmpty(input.couple?.universeTitle, 120, def.couple.universeTitle),
      wordmark: clampNonEmpty(input.couple?.wordmark, 40, def.couple.wordmark),
      partnerOne: clampNonEmpty(input.couple?.partnerOne, 60, def.couple.partnerOne),
      partnerTwo: clampNonEmpty(input.couple?.partnerTwo, 60, def.couple.partnerTwo),
      year: yearNum,
      countdownTargetISO: clampNonEmpty(
        input.couple?.countdownTargetISO,
        64,
        def.couple.countdownTargetISO
      ),
      timezoneLabel: clampNonEmpty(input.couple?.timezoneLabel, 80, def.couple.timezoneLabel),
    },
    opening: {
      lineOne: clampStr(input.opening?.lineOne, 220, def.opening.lineOne),
      lineTwo: clampStr(input.opening?.lineTwo, 220, def.opening.lineTwo),
      prompt: clampStr(input.opening?.prompt, 160, def.opening.prompt),
      cta: clampNonEmpty(input.opening?.cta, 60, def.opening.cta),
    },
    hero: {
      heading: clampNonEmpty(input.hero?.heading, 140, def.hero.heading),
      subtitle: clampStr(input.hero?.subtitle, 320, def.hero.subtitle),
      celebrationHeading: clampStr(
        input.hero?.celebrationHeading,
        140,
        def.hero.celebrationHeading
      ),
      celebrationMessage: clampStr(
        input.hero?.celebrationMessage,
        500,
        def.hero.celebrationMessage
      ),
    },
    poems: {
      title: clampStr(input.poems?.title, 120, def.poems.title),
      subtitle: clampStr(input.poems?.subtitle, 300, def.poems.subtitle),
      items: (input.poems?.items ?? def.poems.items).slice(0, 30).map((p, idx) => ({
        id: clampNonEmpty(p.id, 64, `poem-${idx + 1}`),
        label: clampStr(p.label, 80),
        lines: (Array.isArray(p.lines) ? p.lines : ['']).slice(0, 10).map((l) => clampStr(l, 260)),
        author: clampStr(p.author, 80),
      })),
    },
    story: {
      title: clampStr(input.story?.title, 120, def.story.title),
      subtitle: clampStr(input.story?.subtitle, 320, def.story.subtitle),
      milestones: (input.story?.milestones ?? def.story.milestones).slice(0, 25).map((m, idx) => ({
        id: clampNonEmpty(m.id, 64, `story-${idx + 1}`),
        chapter: clampStr(m.chapter, 16),
        date: clampStr(m.date, 80),
        title: clampStr(m.title, 140),
        message: clampStr(m.message, 1200),
        location: clampStr(m.location, 120),
        image: clampStr(m.image, 120_000),
        accent: clampStr(m.accent, 24, '#f0b6ad'),
      })),
    },
    letter: {
      heading: clampStr(input.letter?.heading, 120, def.letter.heading),
      salutation: clampStr(input.letter?.salutation, 80, def.letter.salutation),
      paragraphs: (input.letter?.paragraphs ?? def.letter.paragraphs)
        .slice(0, 30)
        .map((p) => clampStr(p, 1500)),
      closing: clampStr(input.letter?.closing, 120, def.letter.closing),
      signature: clampStr(input.letter?.signature, 80, def.letter.signature),
    },
    garden: {
      title: clampStr(input.garden?.title, 120, def.garden.title),
      subtitle: clampStr(input.garden?.subtitle, 320, def.garden.subtitle),
      blossoms: (input.garden?.blossoms ?? def.garden.blossoms).slice(0, 24).map((b, idx) => ({
        id: clampNonEmpty(b.id, 64, `blossom-${idx + 1}`),
        name: clampStr(b.name, 60),
        message: clampStr(b.message, 320),
        color: clampStr(b.color, 24, '#f6ced6'),
      })),
    },
    fireworks: {
      headline: clampStr(input.fireworks?.headline, 120, def.fireworks.headline),
      lines: (input.fireworks?.lines ?? def.fireworks.lines)
        .slice(0, 12)
        .map((l) => clampStr(l, 160)),
      cta: clampNonEmpty(input.fireworks?.cta, 60, def.fireworks.cta),
    },
    gallery: {
      title: clampStr(input.gallery?.title, 120, def.gallery.title),
      subtitle: clampStr(input.gallery?.subtitle, 320, def.gallery.subtitle),
      photos: (input.gallery?.photos ?? def.gallery.photos).slice(0, 30).map((p, idx) => ({
        id: clampNonEmpty(p.id, 64, `photo-${idx + 1}`),
        title: clampStr(p.title, 120),
        date: clampStr(p.date, 80),
        caption: clampStr(p.caption, 500),
        image: clampStr(p.image, 120_000),
      })),
    },
    surprise: {
      kicker: clampStr(input.surprise?.kicker, 120, def.surprise.kicker),
      prompt: clampStr(input.surprise?.prompt, 260, def.surprise.prompt),
      revealMessage: clampStr(input.surprise?.revealMessage, 260, def.surprise.revealMessage),
      wishButton: clampNonEmpty(input.surprise?.wishButton, 80, def.surprise.wishButton),
      wishHeading: clampStr(input.surprise?.wishHeading, 120, def.surprise.wishHeading),
    },
    music: {
      title: clampStr(input.music?.title, 120, def.music.title),
      artist: clampStr(input.music?.artist, 120, def.music.artist),
      customAudioUrl: clampStr(input.music?.customAudioUrl, 500, def.music.customAudioUrl),
    },
  };
}

export function sanitizeKeepsakesForCloud(
  input: KeepsakesData | undefined,
  partnerOne = 'Me',
  partnerTwo = 'You'
): KeepsakesData {
  const def = getDefaultKeepsakes(partnerOne, partnerTwo);
  if (!input) return def;

  const specialDates: Record<string, SpecialDateNote> = {};
  if (input.specialDates && typeof input.specialDates === 'object') {
    const entries = Object.entries(input.specialDates).slice(0, 100);
    for (const [k, v] of entries) {
      const cleanKey = clampStr(k.trim(), 24);
      if (!cleanKey || !v || typeof v !== 'object') continue;
      specialDates[cleanKey] = {
        title: clampStr(v.title, 120),
        note: clampStr(v.note, 800),
        emoji: clampStr(v.emoji, 16, '✨'),
      };
    }
  }

  return {
    timeline: (Array.isArray(input.timeline) ? input.timeline : def.timeline)
      .slice(0, 50)
      .map((item, idx) => ({
        id: clampNonEmpty(item?.id, 64, `tl-${idx + 1}`),
        date: clampStr(item?.date, 80),
        title: clampStr(item?.title, 140),
        note: clampStr(item?.note, 1200),
      })),
    songDedication: clampStr(input.songDedication, 2000, def.songDedication),
    openWhenSix: (Array.isArray(input.openWhenSix) ? input.openWhenSix : def.openWhenSix)
      .slice(0, 20)
      .map((item, idx) => ({
        id: clampNonEmpty(item?.id, 64, `ow-${idx + 1}`),
        title: clampStr(item?.title, 140),
        seal: clampStr(item?.seal, 16, '💌'),
        note: clampStr(item?.note, 2000),
      })),
    dreams: (Array.isArray(input.dreams) ? input.dreams : def.dreams)
      .slice(0, 80)
      .map((item, idx) => ({
        id: clampNonEmpty(item?.id, 64, `dr-${idx + 1}`),
        text: clampStr(item?.text, 300),
        category:
          item?.category === 'Travel' || item?.category === 'Cozy' || item?.category === 'Someday'
            ? item.category
            : 'Someday',
        done: Boolean(item?.done),
      })),
    bottleMessage: clampStr(input.bottleMessage, 4000, def.bottleMessage),
    specialDates,
    vault: {
      code: clampNonEmpty(input.vault?.code, 80, def.vault.code),
      hint: clampStr(input.vault?.hint, 200, def.vault.hint),
      secretTitle: clampStr(input.vault?.secretTitle, 160, def.vault.secretTitle),
      secretMessage: clampStr(input.vault?.secretMessage, 2000, def.vault.secretMessage),
    },
    liveLetter: clampStr(input.liveLetter, 8000, def.liveLetter),
    balloonWishes: (Array.isArray(input.balloonWishes) ? input.balloonWishes : def.balloonWishes)
      .slice(0, 80)
      .map((item, idx) => ({
        id: clampNonEmpty(item?.id, 64, `bw-${idx + 1}`),
        text: clampStr(item?.text, 400),
        sender: clampStr(item?.sender, 80),
        themeId: clampStr(item?.themeId, 40, 'rose-dusk'),
        releasedAt: clampStr(item?.releasedAt, 60),
      })),
    scratchSecret: {
      secretTitle: clampStr(input.scratchSecret?.secretTitle, 160, def.scratchSecret.secretTitle),
      secretMessage: clampStr(
        input.scratchSecret?.secretMessage,
        2000,
        def.scratchSecret.secretMessage
      ),
    },
    coupleQuiz: {
      title: clampStr(input.coupleQuiz?.title, 140, def.coupleQuiz.title),
      subtitle: clampStr(input.coupleQuiz?.subtitle, 320, def.coupleQuiz.subtitle),
      completionMessage: clampStr(
        input.coupleQuiz?.completionMessage,
        600,
        def.coupleQuiz.completionMessage
      ),
      questions: (Array.isArray(input.coupleQuiz?.questions) && input.coupleQuiz.questions.length > 0
        ? input.coupleQuiz.questions
        : def.coupleQuiz.questions
      )
        .slice(0, 40)
        .map((q, idx) => {
          const rawOpts = Array.isArray(q?.options) ? q.options : ['Yes', 'No'];
          const options = rawOpts.slice(0, 6).map((opt) => clampStr(opt, 180));
          while (options.length < 2) options.push(`Option ${options.length + 1}`);
          const rawIdx = typeof q?.correctIndex === 'number' && Number.isInteger(q.correctIndex)
            ? q.correctIndex
            : 0;
          const correctIndex = Math.min(options.length - 1, Math.max(0, rawIdx));
          return {
            id: clampNonEmpty(q?.id, 64, `qz-${idx + 1}`),
            question: clampStr(q?.question, 300),
            options,
            correctIndex,
            note: clampStr(q?.note, 500),
          };
        }),
    },
    coupleCertificate: {
      badge: clampStr(input.coupleCertificate?.badge, 120, def.coupleCertificate.badge),
      title: clampStr(input.coupleCertificate?.title, 140, def.coupleCertificate.title),
      subtitle: clampStr(input.coupleCertificate?.subtitle, 220, def.coupleCertificate.subtitle),
      promiseText: clampStr(
        input.coupleCertificate?.promiseText,
        1200,
        def.coupleCertificate.promiseText
      ),
      issuedDate: clampStr(
        input.coupleCertificate?.issuedDate,
        80,
        def.coupleCertificate.issuedDate
      ),
      certificateNo: clampStr(
        input.coupleCertificate?.certificateNo,
        64,
        def.coupleCertificate.certificateNo
      ),
      sealLabel: clampStr(
        input.coupleCertificate?.sealLabel,
        60,
        def.coupleCertificate.sealLabel
      ),
      partnerOneSignature: clampStr(
        input.coupleCertificate?.partnerOneSignature,
        80,
        def.coupleCertificate.partnerOneSignature
      ),
      partnerTwoSignature: clampStr(
        input.coupleCertificate?.partnerTwoSignature,
        80,
        def.coupleCertificate.partnerTwoSignature
      ),
      partnerOneLabel: clampStr(
        input.coupleCertificate?.partnerOneLabel,
        80,
        def.coupleCertificate.partnerOneLabel
      ),
      partnerTwoLabel: clampStr(
        input.coupleCertificate?.partnerTwoLabel,
        80,
        def.coupleCertificate.partnerTwoLabel
      ),
    },
    loveNotes: (Array.isArray(input.loveNotes) ? input.loveNotes : def.loveNotes)
      .slice(0, 120)
      .map((item, idx) => {
        const validMoods = ['Sweet', 'Romantic', 'Playful', 'Late Night', 'Proud of You'] as const;
        const mood = validMoods.includes(item?.mood as (typeof validMoods)[number])
          ? item.mood
          : 'Sweet';
        return {
          id: clampNonEmpty(item?.id, 64, `ln-${idx + 1}`),
          text: clampStr(item?.text, 500),
          author: clampStr(item?.author, 80, partnerOne),
          mood,
        };
      }),
    anniversary: {
      title: clampStr(input.anniversary?.title, 140, def.anniversary.title),
      subtitle: clampStr(input.anniversary?.subtitle, 320, def.anniversary.subtitle),
      startDate:
        typeof input.anniversary?.startDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(input.anniversary.startDate.trim())
          ? input.anniversary.startDate.trim()
          : def.anniversary.startDate,
      headlineLabel: clampStr(
        input.anniversary?.headlineLabel,
        120,
        def.anniversary.headlineLabel
      ),
      anniversaryNote: clampStr(
        input.anniversary?.anniversaryNote,
        1500,
        def.anniversary.anniversaryNote
      ),
      celebrationBanner: clampStr(
        input.anniversary?.celebrationBanner,
        300,
        def.anniversary.celebrationBanner
      ),
      showHeartbeats:
        typeof input.anniversary?.showHeartbeats === 'boolean'
          ? input.anniversary.showHeartbeats
          : def.anniversary.showHeartbeats,
      milestones: (Array.isArray(input.anniversary?.milestones)
        ? input.anniversary.milestones
        : def.anniversary.milestones
      )
        .slice(0, 30)
        .map((m, idx) => {
          const validUnits = ['days', 'months', 'years'] as const;
          const unit = validUnits.includes(m?.unit as (typeof validUnits)[number])
            ? m.unit
            : 'days';
          const rawCount = typeof m?.count === 'number' && Number.isFinite(m.count)
            ? Math.round(m.count)
            : 1;
          const count = Math.min(36500, Math.max(1, rawCount));
          return {
            id: clampNonEmpty(m?.id, 64, `anv-${idx + 1}`),
            label: clampStr(m?.label, 120),
            unit,
            count,
            note: clampStr(m?.note, 500),
          };
        }),
    },
    siteSettings: {
      passcodeEnabled:
        typeof input.siteSettings?.passcodeEnabled === 'boolean'
          ? input.siteSettings.passcodeEnabled
          : def.siteSettings.passcodeEnabled,
      passcode: clampStr(input.siteSettings?.passcode, 60, def.siteSettings.passcode),
      passcodeHint: clampStr(
        input.siteSettings?.passcodeHint,
        160,
        def.siteSettings.passcodeHint
      ),
      passcodeTitle: clampStr(
        input.siteSettings?.passcodeTitle,
        120,
        def.siteSettings.passcodeTitle
      ),
      passcodeSubtitle: clampStr(
        input.siteSettings?.passcodeSubtitle,
        260,
        def.siteSettings.passcodeSubtitle
      ),
      defaultLanguage: input.siteSettings?.defaultLanguage === 'bn' ? 'bn' : 'en',
      hiddenSections: (Array.isArray(input.siteSettings?.hiddenSections)
        ? input.siteSettings.hiddenSections
        : def.siteSettings.hiddenSections
      )
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .slice(0, 20)
        .map((s) => clampStr(s.trim(), 40)),
      dismissedVoicePresets: (Array.isArray(input.siteSettings?.dismissedVoicePresets)
        ? input.siteSettings.dismissedVoicePresets
        : def.siteSettings.dismissedVoicePresets
      )
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .slice(0, 12)
        .map((s) => clampStr(s.trim(), 64)),
    },
    timeCapsule: {
      title: clampStr(input.timeCapsule?.title, 140, def.timeCapsule.title),
      subtitle: clampStr(input.timeCapsule?.subtitle, 320, def.timeCapsule.subtitle),
      unlockDateISO: clampNonEmpty(
        input.timeCapsule?.unlockDateISO,
        64,
        def.timeCapsule.unlockDateISO
      ),
      lockedMessage: clampStr(
        input.timeCapsule?.lockedMessage,
        800,
        def.timeCapsule.lockedMessage
      ),
      sealLabel: clampStr(input.timeCapsule?.sealLabel, 32, def.timeCapsule.sealLabel),
      letterTitle: clampStr(input.timeCapsule?.letterTitle, 140, def.timeCapsule.letterTitle),
      letterBody: clampStr(input.timeCapsule?.letterBody, 6000, def.timeCapsule.letterBody),
      signature: clampStr(input.timeCapsule?.signature, 100, def.timeCapsule.signature),
    },
    extras: {
      vouchers: (Array.isArray(input.extras?.vouchers)
        ? input.extras.vouchers
        : def.extras.vouchers
      )
        .slice(0, 24)
        .map((v, idx) => ({
          id: clampNonEmpty(v?.id, 64, `vc-${idx + 1}`),
          title: clampStr(v?.title, 100),
          detail: clampStr(v?.detail, 240),
          code: clampStr(v?.code, 40, 'LOVE-2027'),
          accent: clampStr(v?.accent, 24, '#f6dca6'),
        })),
      dateOptions: (Array.isArray(input.extras?.dateOptions)
        ? input.extras.dateOptions
        : def.extras.dateOptions
      )
        .slice(0, 20)
        .map((d, idx) => ({
          id: clampNonEmpty(d?.id, 64, `do-${idx + 1}`),
          label: clampStr(d?.label, 80),
          detail: clampStr(d?.detail, 220),
        })),
      fortunes: (Array.isArray(input.extras?.fortunes)
        ? input.extras.fortunes
        : def.extras.fortunes
      )
        .filter((f): f is string => typeof f === 'string')
        .slice(0, 50)
        .map((f) => clampStr(f, 300)),
      moods: (Array.isArray(input.extras?.moods)
        ? input.extras.moods
        : def.extras.moods
      )
        .slice(0, 14)
        .map((m, idx) => {
          const validSkies = ['blush', 'champagne', 'aurora', 'violet'] as const;
          const sky = validSkies.includes(m?.sky as (typeof validSkies)[number])
            ? m.sky
            : 'blush';
          return {
            id: clampNonEmpty(m?.id, 64, `mood-${idx + 1}`),
            label: clampStr(m?.label, 60),
            emoji: clampStr(m?.emoji, 16, '💗'),
            sky,
            title: clampStr(m?.title, 100),
            message: clampStr(m?.message, 500),
            careTip: clampStr(m?.careTip, 220),
          };
        }),
    },
  };
}

export function estimatePayloadBytes(config: UniverseConfig, keepsakes?: KeepsakesData): number {
  try {
    const cleanConfig = sanitizeConfigForCloud(config);
    const payload = keepsakes
      ? {
          ...cleanConfig,
          keepsakes: sanitizeKeepsakesForCloud(
            keepsakes,
            cleanConfig.couple.partnerOne,
            cleanConfig.couple.partnerTwo
          ),
        }
      : cleanConfig;
    return new Blob([JSON.stringify(payload)]).size;
  } catch {
    return 0;
  }
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val && typeof val.seconds === 'number') {
    return val.seconds * 1000;
  }
  return Date.now();
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function loadUniverseById(slug: string): Promise<CloudUniverseRecord | null> {
  if (!isValidSlug(slug)) return null;
  const docPath = `universes/${slug}`;
  try {
    const snap = await getDoc(doc(db, 'universes', slug));
    if (!snap.exists()) return null;
    const data = snap.data();
    const def = INITIAL_UNIVERSE_CONFIG;
    const config: UniverseConfig = sanitizeConfigForCloud({
      couple: { ...def.couple, ...(data.couple ?? {}) },
      opening: { ...def.opening, ...(data.opening ?? {}) },
      hero: { ...def.hero, ...(data.hero ?? {}) },
      poems: { ...def.poems, ...(data.poems ?? {}) },
      story: { ...def.story, ...(data.story ?? {}) },
      letter: { ...def.letter, ...(data.letter ?? {}) },
      garden: { ...def.garden, ...(data.garden ?? {}) },
      fireworks: { ...def.fireworks, ...(data.fireworks ?? {}) },
      gallery: { ...def.gallery, ...(data.gallery ?? {}) },
      surprise: { ...def.surprise, ...(data.surprise ?? {}) },
      music: { ...def.music, ...(data.music ?? {}) },
    });
    const keepsakes =
      data.keepsakes && typeof data.keepsakes === 'object'
        ? sanitizeKeepsakesForCloud(
            data.keepsakes as KeepsakesData,
            config.couple.partnerOne,
            config.couple.partnerTwo
          )
        : undefined;
    return {
      slug: String(data.slug ?? slug),
      ownerId: String(data.ownerId ?? ''),
      config,
      keepsakes,
      starlightEnabled: Boolean(data.starlightEnabled ?? true),
      reducedMotion: Boolean(data.reducedMotion ?? false),
      updatedAtMs: timestampToMs(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function listUserUniverses(ownerId: string): Promise<CloudUniverseSummary[]> {
  if (!ownerId) return [];
  const colPath = 'universes';
  try {
    const q = query(
      collection(db, colPath),
      where('ownerId', '==', ownerId),
      limit(20)
    );
    const snap = await getDocs(q);
    const items: CloudUniverseSummary[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        slug: d.id,
        title: String(data.couple?.universeTitle ?? data.couple?.wordmark ?? d.id),
        partnerOne: String(data.couple?.partnerOne ?? 'Me'),
        partnerTwo: String(data.couple?.partnerTwo ?? 'You'),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
    });
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveUniverseCloud(params: {
  slug: string;
  ownerId: string;
  config: UniverseConfig;
  keepsakes?: KeepsakesData;
  starlightEnabled: boolean;
  reducedMotion: boolean;
}): Promise<string> {
  const cleanSlug = sanitizeSlug(params.slug);
  if (!isValidSlug(cleanSlug)) {
    throw new Error('Link name must be 3–64 characters using letters, numbers, hyphens, or underscores.');
  }

  const cleanConfig = sanitizeConfigForCloud(params.config);
  const cleanKeepsakes = sanitizeKeepsakesForCloud(
    params.keepsakes,
    cleanConfig.couple.partnerOne,
    cleanConfig.couple.partnerTwo
  );
  const bytes = estimatePayloadBytes(cleanConfig, cleanKeepsakes);
  if (bytes > MAX_FIRESTORE_SAFE_BYTES) {
    throw new Error(
      `Your customizations are too large (${Math.round(bytes / 1024)} KB). Please use external image URLs or remove a few uploaded photos.`
    );
  }

  const docPath = `universes/${cleanSlug}`;
  const ref = doc(db, 'universes', cleanSlug);

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (existingSnap.exists()) {
    const existingData = existingSnap.data();
    if (existingData.ownerId !== params.ownerId) {
      throw new Error(
        `The share link "${cleanSlug}" is already claimed by another account. Please pick a unique link name.`
      );
    }
    try {
      await updateDoc(ref, {
        ...cleanConfig,
        keepsakes: cleanKeepsakes,
        starlightEnabled: Boolean(params.starlightEnabled),
        reducedMotion: Boolean(params.reducedMotion),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    return cleanSlug;
  }

  try {
    await setDoc(ref, {
      ownerId: params.ownerId,
      slug: cleanSlug,
      ...cleanConfig,
      keepsakes: cleanKeepsakes,
      starlightEnabled: Boolean(params.starlightEnabled),
      reducedMotion: Boolean(params.reducedMotion),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
  return cleanSlug;
}

export async function deleteUniverseCloud(slug: string): Promise<void> {
  if (!isValidSlug(slug)) return;
  const docPath = `universes/${slug}`;
  try {
    await deleteDoc(doc(db, 'universes', slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function loadWishesCloud(universeId: string): Promise<CloudWish[]> {
  if (!isValidSlug(universeId)) return [];
  const colPath = `universes/${universeId}/wishes`;
  try {
    const q = query(
      collection(db, 'universes', universeId, 'wishes'),
      where('universeId', '==', universeId),
      limit(50)
    );
    const snap = await getDocs(q);
    const wishes: CloudWish[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        universeId: String(data.universeId ?? universeId),
        authorUid: String(data.authorUid ?? ''),
        author: String(data.author ?? ''),
        text: String(data.text ?? ''),
        dateLabel: String(data.dateLabel ?? ''),
        createdAtMs: timestampToMs(data.createdAt),
      };
    });
    return wishes.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function addWishCloud(
  universeId: string,
  authorUid: string,
  author: string,
  text: string,
  dateLabel: string
): Promise<CloudWish> {
  const colPath = `universes/${universeId}/wishes`;
  const cleanAuthor = clampNonEmpty(author, 80, 'Partner');
  const cleanText = clampNonEmpty(text, 500, '');
  const cleanDate = clampNonEmpty(dateLabel, 40, '2027');

  try {
    const docRef = await addDoc(collection(db, 'universes', universeId, 'wishes'), {
      universeId,
      authorUid,
      author: cleanAuthor,
      text: cleanText,
      dateLabel: cleanDate,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      universeId,
      authorUid,
      author: cleanAuthor,
      text: cleanText,
      dateLabel: cleanDate,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function updateWishCloud(
  universeId: string,
  wishId: string,
  author: string,
  text: string,
  dateLabel: string
): Promise<void> {
  const docPath = `universes/${universeId}/wishes/${wishId}`;
  const cleanAuthor = clampNonEmpty(author, 80, 'Partner');
  const cleanText = clampNonEmpty(text, 500, '');
  const cleanDate = clampNonEmpty(dateLabel, 40, '2027');
  try {
    await updateDoc(doc(db, 'universes', universeId, 'wishes', wishId), {
      author: cleanAuthor,
      text: cleanText,
      dateLabel: cleanDate,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteWishCloud(universeId: string, wishId: string): Promise<void> {
  const docPath = `universes/${universeId}/wishes/${wishId}`;
  try {
    await deleteDoc(doc(db, 'universes', universeId, 'wishes', wishId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export interface CloudVoiceNote {
  id: string;
  universeId: string;
  ownerId: string;
  title: string;
  speaker: string;
  date: string;
  mood: VoiceMood;
  note: string;
  duration: number;
  waveform: number[];
  sourceType: 'recorded' | 'uploaded';
  mimeType: string;
  audioDataUrl: string;
  audioUrl: string;
  createdAt: number;
  isCloud: true;
}

const VALID_VOICE_MOODS: ReadonlyArray<VoiceMood> = ['Tender', 'Joyful', 'Midnight', 'Promise'];

export interface NewCloudVoiceNoteInput {
  title: string;
  speaker: string;
  date: string;
  mood: VoiceMood;
  note: string;
  duration: number;
  waveform: number[];
  sourceType: 'recorded' | 'uploaded';
  mimeType?: string;
  audioDataUrl?: string;
  audioUrl?: string;
}

export async function loadVoiceNotesCloud(universeId: string): Promise<CloudVoiceNote[]> {
  const colPath = `universes/${universeId}/voiceNotes`;
  try {
    const q = query(
      collection(db, 'universes', universeId, 'voiceNotes'),
      where('universeId', '==', universeId),
      limit(50)
    );
    const snap = await getDocs(q);
    const items: CloudVoiceNote[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const rawMood = typeof d.mood === 'string' ? d.mood : 'Tender';
      const mood: VoiceMood = VALID_VOICE_MOODS.includes(rawMood as VoiceMood)
        ? (rawMood as VoiceMood)
        : 'Tender';
      const waveform = Array.isArray(d.waveform)
        ? d.waveform
            .slice(0, 64)
            .map((v) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0.08, Math.min(1, v)) : 0.4))
        : [];
      const createdAt =
        d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : Date.now();
      const audioDataUrl = typeof d.audioDataUrl === 'string' ? d.audioDataUrl : '';
      const audioUrl = typeof d.audioUrl === 'string' ? d.audioUrl : '';
      if (!audioDataUrl && !audioUrl) return;
      items.push({
        id: docSnap.id,
        universeId: typeof d.universeId === 'string' ? d.universeId : universeId,
        ownerId: typeof d.ownerId === 'string' ? d.ownerId : '',
        title: typeof d.title === 'string' ? d.title : 'Voice Memory',
        speaker: typeof d.speaker === 'string' ? d.speaker : '',
        date: typeof d.date === 'string' ? d.date : '',
        mood,
        note: typeof d.note === 'string' ? d.note : '',
        duration:
          typeof d.duration === 'number' && Number.isFinite(d.duration) && d.duration > 0
            ? d.duration
            : 10,
        waveform: waveform.length ? waveform : new Array(64).fill(0.45),
        sourceType: d.sourceType === 'recorded' ? 'recorded' : 'uploaded',
        mimeType: typeof d.mimeType === 'string' ? d.mimeType : '',
        audioDataUrl,
        audioUrl,
        createdAt,
        isCloud: true,
      });
    });
    return items.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function addVoiceNoteCloud(
  universeId: string,
  ownerId: string,
  input: NewCloudVoiceNoteInput
): Promise<CloudVoiceNote> {
  const colPath = `universes/${universeId}/voiceNotes`;
  const title = clampNonEmpty(input.title, 120, 'Voice Memory');
  const speaker = clampStr(input.speaker, 80, '');
  const date = clampStr(input.date, 60, '');
  const mood: VoiceMood = VALID_VOICE_MOODS.includes(input.mood) ? input.mood : 'Tender';
  const note = clampStr(input.note, 1000, '');
  const duration = Math.max(
    0.5,
    Math.min(3600, Number.isFinite(input.duration) && input.duration > 0 ? Number(input.duration.toFixed(2)) : 10)
  );
  const waveform = (Array.isArray(input.waveform) && input.waveform.length
    ? input.waveform
    : new Array(64).fill(0.45)
  )
    .slice(0, 64)
    .map((v) =>
      typeof v === 'number' && Number.isFinite(v)
        ? Number(Math.max(0.08, Math.min(1, v)).toFixed(3))
        : 0.45
    );
  const sourceType: 'recorded' | 'uploaded' = input.sourceType === 'recorded' ? 'recorded' : 'uploaded';
  const mimeType = clampStr(input.mimeType, 80, '');
  const audioDataUrl = clampStr(input.audioDataUrl, 900_000, '');
  const audioUrl = clampStr(input.audioUrl, 600, '');

  if (!audioDataUrl && !audioUrl) {
    throw new Error('Missing audio data or audio URL.');
  }

  try {
    const docRef = await addDoc(collection(db, 'universes', universeId, 'voiceNotes'), {
      universeId,
      ownerId,
      title,
      speaker,
      date,
      mood,
      note,
      duration,
      waveform,
      sourceType,
      mimeType,
      audioDataUrl,
      audioUrl,
      createdAt: serverTimestamp(),
    });
    return {
      id: docRef.id,
      universeId,
      ownerId,
      title,
      speaker,
      date,
      mood,
      note,
      duration,
      waveform,
      sourceType,
      mimeType,
      audioDataUrl,
      audioUrl,
      createdAt: Date.now(),
      isCloud: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function deleteVoiceNoteCloud(universeId: string, noteId: string): Promise<void> {
  const docPath = `universes/${universeId}/voiceNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'universes', universeId, 'voiceNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
