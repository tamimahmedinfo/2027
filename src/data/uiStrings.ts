export type UiLanguage = 'en' | 'bn';

export interface UiStrings {
  navChapters: string;
  navChaptersTitle: string;
  navJumpSubtitle: string;
  navClose: string;
  navAdmin: string;
  navShare: string;
  navStartTour: string;
  navTourActive: string;
  openingDate: string;
  openingPreparing: string;
  heroDays: string;
  heroHours: string;
  heroMinutes: string;
  heroSeconds: string;
  heroNewYearTitle: string;
  heroNewYearSub: string;
  heroExploreBtn: string;
  midnightBannerTitle: string;
  midnightBannerBody: string;
  midnightFireworksBtn: string;
  tourChapter: string;
  tourPlay: string;
  tourPause: string;
  tourClose: string;
  tourNext: string;
  tourPrev: string;
  lockBadge: string;
  lockPlaceholder: string;
  lockUnlockBtn: string;
  lockHintBtn: string;
  lockWrongMsg: string;
  capsuleLockedBadge: string;
  capsuleUnlockedBadge: string;
  capsuleTeaserNote: string;
  capsuleOpenSeal: string;
  capsuleSealOpened: string;
  sweetNoteTitle: string;
  sweetNoteAnother: string;
  sweetNoteKeep: string;
  starlightLabel: string;
  starlightShort: string;
  onLabel: string;
  offLabel: string;
  langToggleTitle: string;
}

export const UI_STRINGS: Record<UiLanguage, UiStrings> = {
  en: {
    navChapters: 'Chapters',
    navChaptersTitle: 'Jump to Chapter',
    navJumpSubtitle: 'Explore every keepsake in our universe',
    navClose: 'Close',
    navAdmin: 'Admin',
    navShare: 'Share',
    navStartTour: 'Story Tour',
    navTourActive: 'Touring',
    openingDate: "New Year's Eve · 2027",
    openingPreparing: 'Preparing Stars...',
    heroDays: 'Days',
    heroHours: 'Hours',
    heroMinutes: 'Minutes',
    heroSeconds: 'Seconds',
    heroNewYearTitle: 'Happy New Year 2027, My Love',
    heroNewYearSub: 'A brand new year begins right here in our little universe.',
    heroExploreBtn: 'Explore Our Story',
    midnightBannerTitle: 'Happy New Year 2027!',
    midnightBannerBody: 'Midnight has arrived — the sky is celebrating us tonight.',
    midnightFireworksBtn: 'More Fireworks',
    tourChapter: 'Chapter',
    tourPlay: 'Resume Tour',
    tourPause: 'Pause Tour',
    tourClose: 'End Tour',
    tourNext: 'Next',
    tourPrev: 'Previous',
    lockBadge: 'Private Universe',
    lockPlaceholder: 'Enter secret code or date...',
    lockUnlockBtn: 'Unlock Universe',
    lockHintBtn: 'Need a hint?',
    lockWrongMsg: 'That code did not match — try again softly.',
    capsuleLockedBadge: 'Sealed Time Capsule',
    capsuleUnlockedBadge: 'Time Capsule Unlocked',
    capsuleTeaserNote: 'This letter will gently unseal itself when the countdown hits zero.',
    capsuleOpenSeal: 'Open Time Capsule',
    capsuleSealOpened: 'Unsealed For You',
    sweetNoteTitle: 'A Little Note For You',
    sweetNoteAnother: 'Another Note',
    sweetNoteKeep: 'Keep Close',
    starlightLabel: 'Starlight Rain',
    starlightShort: 'Stars',
    onLabel: 'On',
    offLabel: 'Off',
    langToggleTitle: 'Switch to Bengali',
  },
  bn: {
    navChapters: 'অধ্যায়',
    navChaptersTitle: 'যেকোনো অধ্যায়ে যান',
    navJumpSubtitle: 'আমাদের ভালোবাসার সব স্মৃতি ঘুরে দেখুন',
    navClose: 'বন্ধ করুন',
    navAdmin: 'অ্যাডমিন',
    navShare: 'শেয়ার',
    navStartTour: 'স্টোরি ট্যুর',
    navTourActive: 'চলছে',
    openingDate: 'নববর্ষের সন্ধ্যা · ২০২৭',
    openingPreparing: 'নক্ষত্র সাজানো হচ্ছে...',
    heroDays: 'দিন',
    heroHours: 'ঘণ্টা',
    heroMinutes: 'মিনিট',
    heroSeconds: 'সেকেন্ড',
    heroNewYearTitle: 'শুভ নববর্ষ ২০২৭, ভালোবাসা',
    heroNewYearSub: 'আমাদের ছোট্ট পৃথিবীতে শুরু হলো নতুন একটি সুন্দর বছর।',
    heroExploreBtn: 'আমাদের গল্প দেখো',
    midnightBannerTitle: 'শুভ নববর্ষ ২০২৭!',
    midnightBannerBody: 'মধ্যরাত চলে এসেছে — আজ পুরো আকাশ আমাদের জন্য সাজানো।',
    midnightFireworksBtn: 'আরো আতশবাজি',
    tourChapter: 'অধ্যায়',
    tourPlay: 'চালু করো',
    tourPause: 'বিরতি',
    tourClose: 'বন্ধ করো',
    tourNext: 'পরবর্তী',
    tourPrev: 'পূর্ববর্তী',
    lockBadge: 'ব্যক্তিগত পৃথিবী',
    lockPlaceholder: 'গোপন কোড বা বিশেষ তারিখ লেখো...',
    lockUnlockBtn: 'প্রবেশ করো',
    lockHintBtn: 'ইঙ্গিত চাই?',
    lockWrongMsg: 'কোডটি মেলেনি — আবার একটু চেষ্টা করো।',
    capsuleLockedBadge: 'সিল করা টাইম ক্যাপসুল',
    capsuleUnlockedBadge: 'টাইম ক্যাপসুল খুলে গেছে',
    capsuleTeaserNote: 'কাউন্টডাউন শূন্য হলেই এই বিশেষ চিঠিটি নিজে থেকেই খুলে যাবে।',
    capsuleOpenSeal: 'ক্যাপসুল খোলো',
    capsuleSealOpened: 'তোমার জন্য খোলা হয়েছে',
    sweetNoteTitle: 'তোমার জন্য ছোট্ট নোট',
    sweetNoteAnother: 'আরেকটি নোট',
    sweetNoteKeep: 'হৃদয়ে রাখো',
    starlightLabel: 'তারার বৃষ্টি',
    starlightShort: 'তারা',
    onLabel: 'চালু',
    offLabel: 'বন্ধ',
    langToggleTitle: 'Switch to English',
  },
};
