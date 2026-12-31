export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  note: string;
}

export interface OpenWhenSixItem {
  id: string;
  title: string;
  seal: string;
  note: string;
}

export interface DreamItem {
  id: string;
  text: string;
  category: 'Travel' | 'Cozy' | 'Someday';
  done: boolean;
}

export interface SpecialDateNote {
  title: string;
  note: string;
  emoji: string;
}

export interface VaultData {
  code: string;
  hint: string;
  secretTitle: string;
  secretMessage: string;
}

export interface BalloonWishItem {
  id: string;
  text: string;
  sender: string;
  themeId: string;
  releasedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  note: string;
}

export interface CoupleQuizData {
  title: string;
  subtitle: string;
  completionMessage: string;
  questions: QuizQuestion[];
}

export interface CoupleCertificateData {
  badge: string;
  title: string;
  subtitle: string;
  promiseText: string;
  issuedDate: string;
  certificateNo: string;
  sealLabel: string;
  partnerOneSignature: string;
  partnerTwoSignature: string;
  partnerOneLabel: string;
  partnerTwoLabel: string;
}

export type LoveNoteMood = 'Sweet' | 'Romantic' | 'Playful' | 'Late Night' | 'Proud of You';

export interface LoveNoteItem {
  id: string;
  text: string;
  author: string;
  mood: LoveNoteMood;
}

export type AnniversaryMilestoneUnit = 'days' | 'months' | 'years';

export interface AnniversaryMilestone {
  id: string;
  label: string;
  unit: AnniversaryMilestoneUnit;
  count: number;
  note: string;
}

export interface AnniversaryData {
  title: string;
  subtitle: string;
  startDate: string;
  headlineLabel: string;
  anniversaryNote: string;
  celebrationBanner: string;
  showHeartbeats: boolean;
  milestones: AnniversaryMilestone[];
}

export interface SiteSettingsData {
  passcodeEnabled: boolean;
  passcode: string;
  passcodeHint: string;
  passcodeTitle: string;
  passcodeSubtitle: string;
  defaultLanguage: 'en' | 'bn';
  hiddenSections: string[];
  dismissedVoicePresets: string[];
}

export interface TimeCapsuleData {
  title: string;
  subtitle: string;
  unlockDateISO: string;
  lockedMessage: string;
  sealLabel: string;
  letterTitle: string;
  letterBody: string;
  signature: string;
}

export interface LoveVoucherItem {
  id: string;
  title: string;
  detail: string;
  code: string;
  accent: string;
}

export interface DateWheelItem {
  id: string;
  label: string;
  detail: string;
}

export type MoodSkyType = 'blush' | 'champagne' | 'aurora' | 'violet';

export interface MoodCareItem {
  id: string;
  label: string;
  emoji: string;
  sky: MoodSkyType;
  title: string;
  message: string;
  careTip: string;
}

export interface ExtrasData {
  vouchers: LoveVoucherItem[];
  dateOptions: DateWheelItem[];
  fortunes: string[];
  moods: MoodCareItem[];
}

export interface KeepsakesData {
  timeline: TimelineItem[];
  songDedication: string;
  openWhenSix: OpenWhenSixItem[];
  dreams: DreamItem[];
  bottleMessage: string;
  specialDates: Record<string, SpecialDateNote>;
  vault: VaultData;
  liveLetter: string;
  balloonWishes: BalloonWishItem[];
  scratchSecret: {
    secretTitle: string;
    secretMessage: string;
  };
  coupleQuiz: CoupleQuizData;
  coupleCertificate: CoupleCertificateData;
  loveNotes: LoveNoteItem[];
  anniversary: AnniversaryData;
  siteSettings: SiteSettingsData;
  timeCapsule: TimeCapsuleData;
  extras: ExtrasData;
}

export const KEEPSAKES_STORAGE_KEY = 'universe-2027-keepsakes-v2';

export const DEFAULT_TIMELINE: TimelineItem[] = [
  {
    id: 'tl-1',
    date: 'Day One',
    title: 'The Quiet Beginning',
    note: 'Out of a million ordinary moments, our paths crossed—and quietly changed everything.',
  },
  {
    id: 'tl-2',
    date: 'Early Days',
    title: 'Our First Real Laugh',
    note: 'That moment the nerves faded and talking to you suddenly felt effortless.',
  },
  {
    id: 'tl-3',
    date: 'Golden Hour',
    title: 'When You Became Home',
    note: 'Realizing I wanted to share every ordinary evening, not just big milestones, with you.',
  },
  {
    id: 'tl-4',
    date: 'Tonight',
    title: 'Welcoming 2027 Together',
    note: 'Stepping into a fresh sky full of promises, hand in hand, grateful for every step behind us.',
  },
];

export const DEFAULT_OPEN_WHEN_SIX: OpenWhenSixItem[] = [
  {
    id: 'ow-miss',
    title: 'Open When You Miss Me',
    seal: '💗',
    note: 'Look up at the moon for five quiet seconds. No matter how far we are right now, we are breathing beneath the exact same sky—and I am missing you right back with every beat of my heart.',
  },
  {
    id: 'ow-sad',
    title: "Open When You're Sad",
    seal: '🌧️',
    note: 'You never have to hide your tears or pretend you are okay around me. Sit softly for a moment, let yourself feel whatever is heavy, and remember: storms always pass, and I am holding your hand through every single cloud.',
  },
  {
    id: 'ow-hug',
    title: 'Open When You Need a Hug',
    seal: '🤗',
    note: 'Close your eyes and wrap your arms tightly around yourself for three full seconds—that is me refusing to let go until your shoulders finally drop and you feel completely safe and warm.',
  },
  {
    id: 'ow-angry',
    title: "Open When You're Angry With Me",
    seal: '🕊️',
    note: 'I am truly sorry if I hurt or frustrated you. Your feelings matter more to me than winning any argument. Whenever you are ready to talk, I promise to listen softly, stay humble, and make things gentle between us again.',
  },
  {
    id: 'ow-sleep',
    title: "Open When You Can't Sleep",
    seal: '🌙',
    note: 'Set every tomorrow aside for tonight. Breathe in slowly for four... hold gently... breathe out for six. Imagine soft starlight drifting across the ceiling while I whisper: rest peacefully, my love. I will be right here in the morning.',
  },
  {
    id: 'ow-howmuch',
    title: 'Open When You Need to Know How Much I Love You',
    seal: '❤️',
    note: 'More than every word I have ever typed, more than every star scattered across 2027, and more than you could ever measure on your quietest day. Choosing you is still the easiest, happiest thing my heart has ever done.',
  },
];

export const DEFAULT_DREAMS: DreamItem[] = [
  { id: 'dr-1', text: 'Watch a golden sunrise together by the ocean', category: 'Travel', done: false },
  { id: 'dr-2', text: 'Cook a full dinner together from scratch while music plays', category: 'Cozy', done: false },
  { id: 'dr-3', text: 'Take a spontaneous rainy-day road trip with warm tea', category: 'Travel', done: false },
  { id: 'dr-4', text: 'Build a photo album filled with our best 2027 moments', category: 'Cozy', done: false },
  { id: 'dr-5', text: 'Watch a real meteor shower under an open sky', category: 'Someday', done: false },
  { id: 'dr-6', text: 'Wake up slow on a quiet Sunday with zero alarms', category: 'Someday', done: false },
];

export const DEFAULT_SPECIAL_DATES: Record<string, SpecialDateNote> = {
  '2027-01-01': {
    title: 'Our New Year 2027',
    note: 'The very first sunrise of a brand-new year together—365 fresh chances to choose each other.',
    emoji: '🎆',
  },
  '2027-02-14': {
    title: "Valentine's Day",
    note: 'Even though every day feels warm with you, today is reserved for extra flowers, chocolate, and tight hugs.',
    emoji: '💝',
  },
  '2027-03-21': {
    title: 'First Day of Spring',
    note: 'May our love keep blooming softer and brighter with every fresh petal.',
    emoji: '🌸',
  },
  '2027-06-15': {
    title: 'Mid-Year Check-In',
    note: 'Halfway through 2027—let us look back at our favourite photos and plan one spontaneous trip!',
    emoji: '📸',
  },
  '2027-08-12': {
    title: 'Meteor Shower Night',
    note: 'Pick a quiet rooftop, make three secret wishes, and hold my hand tight.',
    emoji: '🌠',
  },
  '2027-10-14': {
    title: 'Cozy Autumn Evening',
    note: 'Warm tea, soft songs, and reminding you how deeply proud I am of you.',
    emoji: '🍂',
  },
  '2027-12-25': {
    title: 'Winter Fairy Lights',
    note: 'Twinkling streets, cozy blankets, and holding your hands warm against the breeze.',
    emoji: '✨',
  },
  '2027-12-31': {
    title: 'Our 2027 Finale',
    note: 'Every single laugh and tear across 2027 brought us right here—still my favourite person.',
    emoji: '🥂',
  },
};

export const DEFAULT_VAULT: VaultData = {
  code: '2027',
  hint: 'Try our New Year (2027) or the word "love"',
  secretTitle: 'You Found the Key to My Heart',
  secretMessage:
    'No lock on earth could ever keep my heart closed to you. If you unlocked this secret chamber, know this: you are the safest, sweetest, most irreplaceable part of my life—today, in 2027, and in every chapter after.',
};

export const DEFAULT_BOTTLE_MSG =
  'If this little glass bottle floated all the way across the midnight ocean to your hands, let it remind you of one simple truth: you are my calmest shore, my brightest horizon, and the love I would sail every sea to find again.';

export const DEFAULT_LIVE_LETTER = `Hey love...

It's late and the whole sky feels quiet tonight, so I sat right here to type this directly to you—word by word.

I just wanted you to pause for a moment and remember how deeply loved you are. Not only on big celebrations or midnight countdowns, but on ordinary Tuesdays, tired evenings, and every quiet moment in between.

Thank you for being my favourite smile, my softest safe place, and the person I want to tell everything to first.

Here's to 2027—to more laughter, more warmth, and never stopping choosing each other.

I'm right here, always yours.`;

export function getDefaultBalloonWishes(partnerOne = 'Me', partnerTwo = 'You'): BalloonWishItem[] {
  return [
    {
      id: 'bw-1',
      text: `Every quiet evening with ${partnerTwo} in 2027 feels like home.`,
      sender: partnerOne,
      themeId: 'rose-dusk',
      releasedAt: 'New Year Eve',
    },
    {
      id: 'bw-2',
      text: 'May our laughter always travel higher than every worry.',
      sender: `${partnerOne} & ${partnerTwo}`,
      themeId: 'golden-hour',
      releasedAt: 'Midnight Wish',
    },
    {
      id: 'bw-3',
      text: 'Under every moon ahead, keep my hand safely inside yours.',
      sender: partnerOne,
      themeId: 'lavender-night',
      releasedAt: 'Starlight Note',
    },
  ];
}

export function getDefaultCoupleQuiz(partnerOne = 'Me', partnerTwo = 'You'): CoupleQuizData {
  return {
    title: 'How Well Do You Know Me?',
    subtitle: `A playful little quiz made just for ${partnerTwo} — answer each memory and discover a sweet note behind every card.`,
    completionMessage: `No matter what score shows up, knowing you and loving you is ${partnerOne}'s favorite thing in the whole world.`,
    questions: [
      {
        id: 'qz-1',
        question: 'What is my absolute favorite time to talk with you?',
        options: [
          'Late at night when everything is quiet',
          'First thing in the morning',
          'Random sunny afternoon breaks',
          'All of the above, honestly',
        ],
        correctIndex: 3,
        note: 'Honestly, there is no wrong hour — hearing from you instantly makes any part of my day better.',
      },
      {
        id: 'qz-2',
        question: 'Which kind of date sounds most like my dream evening together?',
        options: [
          'Loud crowded mall shopping',
          'Cozy rainy night, warm tea, and talking for hours',
          'A super formal restaurant',
          'Waiting in traffic somewhere busy',
        ],
        correctIndex: 1,
        note: 'Soft lights, warm tea, and zero rush with you beats every fancy place on earth.',
      },
      {
        id: 'qz-3',
        question: 'What tiny thing about you makes me smile without even trying?',
        options: [
          'The sound of your laugh',
          'Your random cute stories',
          'When you pretend to be mad for two seconds',
          'Every single one of these',
        ],
        correctIndex: 3,
        note: 'Trick question — it is genuinely all of them, and probably ten more things you do not even notice.',
      },
      {
        id: 'qz-4',
        question: 'If I am having a tired day, what helps me feel better fastest?',
        options: [
          'Scrolling alone for hours',
          'Five minutes of talking with you',
          'Skipping dinner',
          'Checking my emails again',
        ],
        correctIndex: 1,
        note: 'You are my calmest safe place — even a short message from you resets my whole mood.',
      },
      {
        id: 'qz-5',
        question: 'What is my biggest wish for us in 2027?',
        options: [
          'Taking way more cute photos & making new memories',
          'Staying kind and gentle with each other always',
          'Celebrating every little win together',
          'All of it, hand in hand',
        ],
        correctIndex: 3,
        note: 'Here is to 365 fresh days of photos, patience, laughter, and choosing each other first.',
      },
      {
        id: 'qz-6',
        question: 'Who loves who a little bit more?',
        options: [
          'Me (obviously)',
          'You (nice try!)',
          'It is a permanent tie',
          'We will keep trying to beat each other forever',
        ],
        correctIndex: 3,
        note: 'A lifelong competition where both of us win every single day.',
      },
    ],
  };
}

export function getDefaultCoupleCertificate(
  partnerOne = 'Tamim',
  partnerTwo = 'Anta Akter Bristi'
): CoupleCertificateData {
  return {
    badge: 'Official Keepsake · New Year 2027',
    title: 'Official Certificate of Love',
    subtitle: 'This certifies with all our hearts that',
    promiseText:
      'We officially promise to carry kindness, laughter, patience, and quiet warmth into every single day of 2027—choosing each other first, celebrating every small joy, and never letting go.',
    issuedDate: 'January 1, 2027',
    certificateNo: 'OUR-2027-FOREVER',
    sealLabel: 'Sealed With Love',
    partnerOneSignature: partnerOne,
    partnerTwoSignature: partnerTwo,
    partnerOneLabel: 'Partner One Signature',
    partnerTwoLabel: 'Partner Two Signature',
  };
}

export function getDefaultLoveNotes(partnerOne = 'Me'): LoveNoteItem[] {
  const starters: { text: string; mood: LoveNoteMood }[] = [
    { text: 'The way your eyes soften when you genuinely smile is pure magic.', mood: 'Romantic' },
    { text: 'You turn even the busiest, loudest days into somewhere peaceful.', mood: 'Sweet' },
    { text: 'Every song makes a little more sense when I think of you.', mood: 'Romantic' },
    { text: 'Your kindness is the quietest and strongest thing about you.', mood: 'Proud of You' },
    { text: 'Out of billions of people, meeting you still feels like winning the universe.', mood: 'Romantic' },
    { text: 'I adore the tiny details you probably think nobody notices.', mood: 'Sweet' },
    { text: 'Talking to you feels like exhaling after holding my breath all day.', mood: 'Late Night' },
    { text: 'You look unfairly lovely even when you think you look messy.', mood: 'Playful' },
    { text: 'My favourite sound in 2027 is still going to be your laugh.', mood: 'Playful' },
    { text: 'Thank you for being soft with my heart and honest with your own.', mood: 'Sweet' },
    { text: 'Home stopped being a place on a map the day I met you.', mood: 'Romantic' },
    { text: 'I am so proud of how hard you keep trying, even on heavy days.', mood: 'Proud of You' },
  ];
  return starters.map((s, idx) => ({
    id: `ln-${idx + 1}`,
    text: s.text,
    author: partnerOne,
    mood: s.mood,
  }));
}

export function getDefaultAnniversary(partnerOne = 'Tamim', partnerTwo = 'Anta Akter Bristi'): AnniversaryData {
  return {
    title: 'Our Anniversary Universe',
    subtitle: `Every sunrise, quiet laugh, and passing second since we started in love on 20/04/2025 (${partnerOne} & ${partnerTwo}).`,
    startDate: '2025-04-20',
    headlineLabel: 'Time Together Since 20/04/2025',
    anniversaryNote:
      'Every number on this clock is just a gentle proof of something much softer: that choosing you has been my favorite decision every single day, and I cannot wait to watch these years grow alongside you.',
    celebrationBanner: 'Happy Anniversary, My Love! Here is to celebrating us today and always.',
    showHeartbeats: true,
    milestones: [
      {
        id: 'anv-100d',
        label: '100 Days Together',
        unit: 'days',
        count: 100,
        note: 'One hundred days of learning your laugh, your habits, and how warm life feels beside you.',
      },
      {
        id: 'anv-6m',
        label: '6 Months Together',
        unit: 'months',
        count: 6,
        note: 'Half a year turned into my favorite chapter without even trying.',
      },
      {
        id: 'anv-1y',
        label: 'First Anniversary',
        unit: 'years',
        count: 1,
        note: 'One full trip around the sun together—365 days of warmth, patience, and falling for you again.',
      },
      {
        id: 'anv-500d',
        label: '500 Days Together',
        unit: 'days',
        count: 500,
        note: 'Five hundred mornings made softer just knowing you exist in my world.',
      },
      {
        id: 'anv-2y',
        label: 'Second Anniversary',
        unit: 'years',
        count: 2,
        note: 'Two golden years of inside jokes, growing stronger, and still feeling butterflies.',
      },
      {
        id: 'anv-1000d',
        label: '1,000 Days Together',
        unit: 'days',
        count: 1000,
        note: 'A thousand days of memories—and still only the beginning of forever.',
      },
      {
        id: 'anv-5y',
        label: 'Five Years Together',
        unit: 'years',
        count: 5,
        note: 'A quiet promise waiting on our horizon: still holding hands, still choosing us.',
      },
    ],
  };
}

export function getDefaultSiteSettings(): SiteSettingsData {
  return {
    passcodeEnabled: false,
    passcode: '2027',
    passcodeHint: 'Try our New Year (2027) or our special date.',
    passcodeTitle: 'For Your Eyes Only',
    passcodeSubtitle: 'Enter our secret code to step inside our universe.',
    defaultLanguage: 'en',
    hiddenSections: [],
    dismissedVoicePresets: [],
  };
}

export function getDefaultTimeCapsule(partnerOne = 'Tamim', partnerTwo = 'Anta Akter Bristi'): TimeCapsuleData {
  return {
    title: 'Our 2028 Time Capsule',
    subtitle: `A sealed letter saved across time for ${partnerTwo} — waiting quietly until the future arrives.`,
    unlockDateISO: '2028-01-01T00:00:00+06:00',
    lockedMessage:
      'Patience, my love. This envelope holds a promise written for our future selves—it opens automatically when the clock reaches zero.',
    sealLabel: '2028',
    letterTitle: 'To Us, One Year From Tonight',
    letterBody: `Hey my love,\n\nIf you are reading this, we made it through an entire new chapter together.\n\nPause for a second and smile at how far we have come—every tiny laugh, every hard day we softened together, and every ordinary morning that felt brighter because of you.\n\nWhatever this next year holds, my promise is still the exact same: I choose you gently, proudly, and completely.`,
    signature: `Always yours, ${partnerOne}`,
  };
}

export function getDefaultExtras(): ExtrasData {
  return {
    vouchers: [
      {
        id: 'ice-cream',
        title: 'Midnight Ice Cream Run',
        detail: 'Any flavour, any night, zero excuses allowed.',
        code: 'SWEET-2027',
        accent: '#f7a8b8',
      },
      {
        id: 'movie',
        title: 'Movie Night Your Choice',
        detail: 'Full remote control, cozy snacks & zero complaints.',
        code: 'COZY-NIGHT',
        accent: '#d8b4fe',
      },
      {
        id: 'hug',
        title: 'Emergency 10-Minute Hug',
        detail: 'Redeemable instantly whenever the day feels heavy.',
        code: 'WARM-HUG',
        accent: '#f6dca6',
      },
      {
        id: 'coffee',
        title: 'Long Walk & Warm Coffee',
        detail: 'Phones away, hands held, talking till sunset.',
        code: 'US-TIME',
        accent: '#b7dbff',
      },
      {
        id: 'win',
        title: 'Instant Argument Forgiveness',
        detail: 'One gentle smile & instant soft reset between us.',
        code: 'PEACE-CARD',
        accent: '#f0b6ad',
      },
      {
        id: 'surprise',
        title: 'Secret Mystery Date',
        detail: 'Dress pretty—I will plan every single detail.',
        code: 'JUST-FOR-YOU',
        accent: '#fad7de',
      },
    ],
    dateOptions: [
      { id: 'do-1', label: 'Sunset Walk & Chai', detail: 'Hand in hand while the sky turns rose-gold.' },
      { id: 'do-2', label: 'Cozy Movie Night', detail: 'Soft blankets, warm snacks, and zero interruptions.' },
      { id: 'do-3', label: 'Late-Night Ice Cream', detail: 'Two scoops and giggles under streetlights.' },
      { id: 'do-4', label: 'Stargazing & Music', detail: 'Our favourite playlist beneath the quiet moon.' },
      { id: 'do-5', label: 'Cook Dinner Together', detail: 'Playful mess in the kitchen and sweet rewards.' },
      { id: 'do-6', label: 'Surprise Photo Date', detail: 'Capture five silly & sweet new memories.' },
      { id: 'do-7', label: 'Coffee & Long Talks', detail: 'No phones, just hours disappearing together.' },
      { id: 'do-8', label: 'Rooftop Wish Night', detail: 'Hot cocoa and planning our 2027 dreams.' },
    ],
    fortunes: [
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
    ],
    moods: [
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
          'Consider yourself officially wrapped in a giant zero-escape hug until every heavy thought melts away completely.',
        careTip: 'Take three slow deep breaths and drop your shoulders softly.',
      },
      {
        id: 'stressed',
        label: 'Long Heavy Day',
        emoji: '🌙',
        sky: 'violet',
        title: 'You Did Enough Today',
        message:
          'Even when everything feels loud or overwhelming, I am endlessly proud of how gently and bravely you keep moving forward.',
        careTip: 'Put today down for tonight. Tomorrow will wait while you recharge.',
      },
      {
        id: 'playful',
        label: 'Feeling Playful',
        emoji: '✨',
        sky: 'champagne',
        title: 'Trouble Alert Detected!',
        message:
          'Uh oh—that adorable smile means somebody is up to sweet mischief tonight. Go spin the Date Wheel or claim a voucher right now!',
        careTip: 'Send one silly selfie or teasing message immediately.',
      },
    ],
  };
}

export function getDefaultKeepsakes(partnerOne = 'Tamim', partnerTwo = 'Anta Akter Bristi'): KeepsakesData {
  return {
    timeline: DEFAULT_TIMELINE,
    songDedication: `Every time this melody plays, ${partnerTwo}, it feels like the quietest, safest corner of the whole world—right beside you.`,
    openWhenSix: DEFAULT_OPEN_WHEN_SIX,
    dreams: DEFAULT_DREAMS,
    bottleMessage: DEFAULT_BOTTLE_MSG,
    specialDates: DEFAULT_SPECIAL_DATES,
    vault: DEFAULT_VAULT,
    liveLetter: DEFAULT_LIVE_LETTER,
    balloonWishes: getDefaultBalloonWishes(partnerOne, partnerTwo),
    scratchSecret: {
      secretTitle: 'My Secret Midnight Promise',
      secretMessage: `No matter how busy 2027 gets, ${partnerTwo}, I promise to always listen closely, hold your hand tighter, and love you softer every single day.`,
    },
    coupleQuiz: getDefaultCoupleQuiz(partnerOne, partnerTwo),
    coupleCertificate: getDefaultCoupleCertificate(partnerOne, partnerTwo),
    loveNotes: getDefaultLoveNotes(partnerOne),
    anniversary: getDefaultAnniversary(partnerOne, partnerTwo),
    siteSettings: getDefaultSiteSettings(),
    timeCapsule: getDefaultTimeCapsule(partnerOne, partnerTwo),
    extras: getDefaultExtras(),
  };
}

export function loadSavedKeepsakes(partnerOne = 'Me', partnerTwo = 'You'): KeepsakesData {
  const defaults = getDefaultKeepsakes(partnerOne, partnerTwo);
  if (typeof window === 'undefined') return defaults;

  try {
    const unified = window.localStorage.getItem(KEEPSAKES_STORAGE_KEY);
    if (unified) {
      const parsed = JSON.parse(unified) as Partial<KeepsakesData>;
      return {
        ...defaults,
        ...parsed,
        timeline: Array.isArray(parsed.timeline) ? parsed.timeline : defaults.timeline,
        openWhenSix: Array.isArray(parsed.openWhenSix) ? parsed.openWhenSix : defaults.openWhenSix,
        dreams: Array.isArray(parsed.dreams) ? parsed.dreams : defaults.dreams,
        specialDates:
          parsed.specialDates && typeof parsed.specialDates === 'object'
            ? parsed.specialDates
            : defaults.specialDates,
        vault: { ...defaults.vault, ...(parsed.vault ?? {}) },
        balloonWishes: Array.isArray(parsed.balloonWishes)
          ? parsed.balloonWishes
          : defaults.balloonWishes,
        songDedication:
          !parsed.songDedication || parsed.songDedication.includes(', You,')
            ? defaults.songDedication
            : parsed.songDedication,
        scratchSecret: {
          ...defaults.scratchSecret,
          ...(parsed.scratchSecret ?? {}),
          secretMessage:
            !parsed.scratchSecret?.secretMessage ||
            parsed.scratchSecret.secretMessage.includes(', You,')
              ? defaults.scratchSecret.secretMessage
              : parsed.scratchSecret.secretMessage,
        },
        coupleQuiz: {
          ...defaults.coupleQuiz,
          ...(parsed.coupleQuiz ?? {}),
          questions: Array.isArray(parsed.coupleQuiz?.questions)
            ? parsed.coupleQuiz.questions
            : defaults.coupleQuiz.questions,
        },
        coupleCertificate: {
          ...defaults.coupleCertificate,
          ...(parsed.coupleCertificate ?? {}),
          partnerOneSignature:
            !parsed.coupleCertificate?.partnerOneSignature ||
            parsed.coupleCertificate.partnerOneSignature === 'Me'
              ? defaults.coupleCertificate.partnerOneSignature
              : parsed.coupleCertificate.partnerOneSignature,
          partnerTwoSignature:
            !parsed.coupleCertificate?.partnerTwoSignature ||
            parsed.coupleCertificate.partnerTwoSignature === 'You'
              ? defaults.coupleCertificate.partnerTwoSignature
              : parsed.coupleCertificate.partnerTwoSignature,
        },
        loveNotes: Array.isArray(parsed.loveNotes) ? parsed.loveNotes : defaults.loveNotes,
        anniversary: {
          ...defaults.anniversary,
          ...(parsed.anniversary ?? {}),
          startDate:
            !parsed.anniversary?.startDate || parsed.anniversary.startDate === '2026-01-01'
              ? '2025-04-20'
              : parsed.anniversary.startDate,
          headlineLabel:
            !parsed.anniversary?.headlineLabel ||
            parsed.anniversary.headlineLabel === 'Time Together'
              ? defaults.anniversary.headlineLabel
              : parsed.anniversary.headlineLabel,
          subtitle:
            !parsed.anniversary?.subtitle ||
            parsed.anniversary.subtitle.includes('began.') ||
            parsed.anniversary.subtitle.includes('(Me & You)')
              ? defaults.anniversary.subtitle
              : parsed.anniversary.subtitle,
          milestones: Array.isArray(parsed.anniversary?.milestones)
            ? parsed.anniversary.milestones
            : defaults.anniversary.milestones,
        },
        siteSettings: {
          ...defaults.siteSettings,
          ...(parsed.siteSettings ?? {}),
          hiddenSections: Array.isArray(parsed.siteSettings?.hiddenSections)
            ? parsed.siteSettings.hiddenSections
            : defaults.siteSettings.hiddenSections,
          dismissedVoicePresets: Array.isArray(parsed.siteSettings?.dismissedVoicePresets)
            ? parsed.siteSettings.dismissedVoicePresets
            : defaults.siteSettings.dismissedVoicePresets,
        },
        timeCapsule: {
          ...defaults.timeCapsule,
          ...(parsed.timeCapsule ?? {}),
          subtitle:
            !parsed.timeCapsule?.subtitle || parsed.timeCapsule.subtitle.includes('for You ')
              ? defaults.timeCapsule.subtitle
              : parsed.timeCapsule.subtitle,
          signature:
            !parsed.timeCapsule?.signature || parsed.timeCapsule.signature === 'Always yours, Me'
              ? defaults.timeCapsule.signature
              : parsed.timeCapsule.signature,
        },
        extras: {
          vouchers: Array.isArray(parsed.extras?.vouchers)
            ? parsed.extras.vouchers
            : defaults.extras.vouchers,
          dateOptions: Array.isArray(parsed.extras?.dateOptions)
            ? parsed.extras.dateOptions
            : defaults.extras.dateOptions,
          fortunes: Array.isArray(parsed.extras?.fortunes)
            ? parsed.extras.fortunes
            : defaults.extras.fortunes,
          moods: Array.isArray(parsed.extras?.moods)
            ? parsed.extras.moods
            : defaults.extras.moods,
        },
      };
    }

    // Backwards-migrate any earlier individual localStorage keys seamlessly
    const readJson = <T,>(k: string): T | null => {
      const raw = window.localStorage.getItem(k);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    };

    const oldTimeline = readJson<TimelineItem[]>('universe-2027-love-timeline-v1');
    const oldDreams = readJson<DreamItem[]>('universe-2027-future-dreams-v1');
    const oldDates = readJson<Record<string, SpecialDateNote>>('universe-2027-special-calendar-v1');
    const oldVault = readJson<Partial<VaultData>>('universe-2027-vault-secret-v1');
    const oldBalloons = readJson<BalloonWishItem[]>('universe-2027-balloon-wishes-v1');
    const oldSongNote = window.localStorage.getItem('universe-2027-song-dedication-v1');
    const oldBottle = window.localStorage.getItem('universe-2027-bottle-msg-v1');
    const oldLive = window.localStorage.getItem('universe-2027-live-typing-letter-v1');

    return {
      ...defaults,
      timeline: oldTimeline?.length ? oldTimeline : defaults.timeline,
      dreams: oldDreams?.length ? oldDreams : defaults.dreams,
      specialDates: oldDates ? { ...DEFAULT_SPECIAL_DATES, ...oldDates } : defaults.specialDates,
      vault: oldVault ? { ...DEFAULT_VAULT, ...oldVault } : defaults.vault,
      balloonWishes: oldBalloons?.length ? oldBalloons : defaults.balloonWishes,
      songDedication: oldSongNote || defaults.songDedication,
      bottleMessage: oldBottle || defaults.bottleMessage,
      liveLetter: oldLive || defaults.liveLetter,
    };
  } catch {
    return defaults;
  }
}

export function saveKeepsakes(data: KeepsakesData) {
  try {
    window.localStorage.setItem(KEEPSAKES_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}
