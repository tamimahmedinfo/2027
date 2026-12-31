export interface ReasonEntry {
  id: number;
  text: string;
  vibe: 'Smile' | 'Comfort' | 'Magic' | 'Forever' | 'Cute';
}

const HANDWRITTEN_OPENERS: string[] = [
  'The soft way your eyes light up when you talk about something you love.',
  'How effortlessly you turn an ordinary afternoon into my favourite memory.',
  'The sound of your laugh right before you try to stop yourself from smiling.',
  'Because talking to you feels like finally coming home after a long journey.',
  'Your patience on days when I am quiet or lost inside my own head.',
  'The warmth you carry into every room without even trying to be noticed.',
  'How you remember tiny details about my day that even I forgot to mention.',
  'Because hearing your voice softens every anxious thought I have.',
  'The way you care about people with a heart that is genuinely rare.',
  'How you make even silent moments together feel full and peaceful.',
  'The little pause right before you tell me a funny story.',
  'Because you always know how to make me feel understood without lecturing me.',
  'How bravely you keep growing even on days that feel heavy.',
  'The comfort of knowing you are just one message away.',
  'Your kindness toward strangers when nobody else is watching.',
  'Because you never ask me to be anyone other than myself.',
  'The way you make rain outside the window feel romantic instead of gloomy.',
  'How excited you get over sweet little surprises and tiny gestures.',
  'Because every good song reminds me of you before the chorus even starts.',
  'Your honesty, even when the truth takes courage to share.',
  'How soft your heart is beneath all your strength.',
  'The way you celebrate my small wins like they are huge victories.',
  'Because you still give me butterflies after all this time.',
  'How safely I can rest my thoughts when I am talking with you.',
  'Your sleepy voice when it is late at night and we still refuse to hang up.',
  'The tiny sparkle of mischief in you when you tease me.',
  'Because my future finally looks warm and bright with you inside it.',
  'How naturally you make gratitude feel easy.',
  'The peace that settles over me whenever I picture your smile.',
  'Because out of billions of souls, finding you still feels miraculous.',
  'The gentleness in your words when you comfort someone who is hurting.',
  'How you make waiting for tomorrow feel exciting.',
  'Your passion for the things that make you feel alive.',
  'Because you turn my worst days into days I can still end with a smile.',
  'The way you stay loyal to the people you truly love.',
  'How effortlessly you make ordinary tea or coffee feel like a date.',
  'Your adorable seriousness when you are focused on something important.',
  'Because loving you has taught me what softness really means.',
  'The fact that I never run out of things I want to tell you.',
  'How you make me feel chosen, not just needed.',
  'The sweet way you look when you are genuinely surprised.',
  'Because every sunset feels incomplete unless I want to share it with you.',
  'Your thoughtfulness in checking in on how I am really doing.',
  'How you forgive with grace instead of holding onto coldness.',
  'The effortless warmth behind every single good-morning wish from you.',
  'Because you make me believe in gentle, lasting love.',
  'The way you brighten every memory just by having been in it.',
  'How cute you are when you pretend not to care about something you adore.',
  'Your steady presence when the rest of the world feels rushed and loud.',
  'Because saying your name still feels like my favourite poem.',
  'The way your smile makes me forget whatever I was annoyed about.',
  'How deeply you feel things—and how bravely you love because of it.',
  'Because even my daydreams always wander right back to you.',
  'The grace you carry when facing things that are out of your control.',
  'How you turn simple walks into moments worth keeping forever.',
  'Your quiet little habits that nobody else gets to know like I do.',
  'Because you inspire me to become a gentler, better version of myself.',
  'The comfort of knowing you truly see the real me—and still stay.',
  'How you never miss a chance to bring warmth where it is needed.',
  'Because every year ahead looks sweeter simply because you are in it.',
  'The way your energy feels like morning sunlight through curtains.',
  'How much I love hearing every random thought that pops into your head.',
  'Your unwavering sweetness even when you are tired yourself.',
  'Because you turned "forever" from a scary word into a cozy one.',
  'How you make laughter feel like medicine.',
];

// Curated distinct stems × poetic endings (65 handwritten + 300 distinct crafted = 365 unique reasons!)
const VIBE_LIST: ReasonEntry['vibe'][] = ['Smile', 'Comfort', 'Magic', 'Forever', 'Cute'];

const PART_A: string[] = [
  'The way you hold onto softness',
  'How your laugh echoes in my memory',
  'Every unhurried late-night talk we share',
  'The quiet warmth behind your words',
  'How you make little traditions feel sacred',
  'The sweetness of your unguarded smile',
  'How you bring light into my quietest corners',
  'Your thoughtful way of listening closely',
  'The gentle courage hidden inside your heart',
  'How naturally you make me feel safe',
  'Every tiny check-in message from you',
  'The joy you find in simple skies and stars',
  'How wonderfully unique your mind truly is',
  'The calm that arrives whenever I think of you',
  'Your effortless grace on busy, messy days',
  'How sweetly you defend the people you love',
  'The comfort of your kindness without conditions',
  'How every season feels warmer with you',
  'Your playful sparkle that makes me grin',
  'The sincerity written inside every promise you keep',
];

const PART_B: string[] = [
  'even when the world forgets to be gentle.',
  'long after our conversations have ended for the night.',
  'and turns ordinary hours into stories worth retelling.',
  'whenever I need reminding that good things stay.',
  'making every small milestone feel like magic.',
  'and makes my heart skip just a little faster.',
  'without asking for anything back except honesty.',
  'like my thoughts truly matter to you.',
  'even on days when nobody sees how hard you try.',
  'no matter how noisy everything else becomes.',
  'that somehow arrives right when I miss you most.',
  'turning small evenings into golden keepsakes.',
  'that keeps me admiring you more each week.',
  'making even long days feel much lighter.',
  'proving again why you are so deeply rare.',
];

const REASON_CACHE: ReasonEntry[] = [];

for (let i = 0; i < 365; i++) {
  if (i < HANDWRITTEN_OPENERS.length) {
    REASON_CACHE.push({
      id: i + 1,
      text: HANDWRITTEN_OPENERS[i],
      vibe: VIBE_LIST[i % VIBE_LIST.length],
    });
  } else {
    const idx = i - HANDWRITTEN_OPENERS.length; // 0..299
    const a = PART_A[idx % PART_A.length];
    const b = PART_B[Math.floor(idx / PART_A.length) % PART_B.length];
    REASON_CACHE.push({
      id: i + 1,
      text: `${a} ${b}`,
      vibe: VIBE_LIST[i % VIBE_LIST.length],
    });
  }
}

export const REASONS_365: ReasonEntry[] = REASON_CACHE;
