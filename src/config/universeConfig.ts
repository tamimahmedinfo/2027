export interface StoryMilestone {
  id: string;
  chapter: string;
  date: string;
  title: string;
  message: string;
  location: string;
  image: string;
  accent: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  date: string;
  caption: string;
  image: string;
}

export interface GardenBlossom {
  id: string;
  name: string;
  message: string;
  color: string;
}

export interface RomanticPoem {
  id: string;
  label: string;
  lines: string[];
  author: string;
}

export interface LoveLetterContent {
  heading: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export interface CoupleIdentity {
  universeTitle: string;
  wordmark: string;
  partnerOne: string;
  partnerTwo: string;
  year: number;
  countdownTargetISO: string;
  timezoneLabel: string;
}

export interface UniverseConfig {
  couple: CoupleIdentity;
  opening: {
    lineOne: string;
    lineTwo: string;
    prompt: string;
    cta: string;
  };
  hero: {
    heading: string;
    subtitle: string;
    celebrationHeading: string;
    celebrationMessage: string;
  };
  poems: {
    title: string;
    subtitle: string;
    items: RomanticPoem[];
  };
  story: {
    title: string;
    subtitle: string;
    milestones: StoryMilestone[];
  };
  letter: LoveLetterContent;
  garden: {
    title: string;
    subtitle: string;
    blossoms: GardenBlossom[];
  };
  fireworks: {
    headline: string;
    lines: string[];
    cta: string;
  };
  gallery: {
    title: string;
    subtitle: string;
    photos: GalleryPhoto[];
  };
  surprise: {
    kicker: string;
    prompt: string;
    revealMessage: string;
    wishButton: string;
    wishHeading: string;
  };
  music: {
    title: string;
    artist: string;
    // Set this to your own MP3/OGG path (e.g. "/audio/our-song.mp3") to override the built-in piano music box.
    customAudioUrl: string;
  };
}

export const INITIAL_UNIVERSE_CONFIG: UniverseConfig = {
  couple: {
    universeTitle: 'Our New Year Universe 2027',
    wordmark: 'Our 2027',
    partnerOne: 'Tamim',
    partnerTwo: 'Anta Akter Bristi',
    year: 2027,
    // Midnight on January 1, 2027 in Bangladesh Standard Time (Asia/Dhaka, UTC+06:00)
    countdownTargetISO: '2027-01-01T00:00:00+06:00',
    timezoneLabel: 'Bangladesh Time (UTC+6)',
  },
  opening: {
    lineOne:
      'Some moments may seem ordinary at first, but eventually they turn into beautiful memories that stay with us forever.',
    lineTwo: '',
    prompt: 'Dedicated with all my love to Anta Akter Bristi.',
    cta: 'Enter Our Universe',
  },
  hero: {
    heading: 'Happy New Year 2027',
    subtitle:
      'Dedicated to Anta Akter Bristi — another year, another chapter, another thousand reasons to choose you.',
    celebrationHeading: 'Welcome Home, 2027',
    celebrationMessage:
      'Midnight has arrived across Dhaka—may every star in this new year keep guiding us gently back to each other.',
  },
  poems: {
    title: 'Notes Beneath the Stars',
    subtitle: 'Tap the card or use the controls to turn through quiet poems chosen for us.',
    items: [
      {
        id: 'poem-1',
        label: 'Starlight',
        lines: [
          'If I had a single lantern for every hour with you,',
          'the midnight sky would run out of room to hold them all.',
        ],
        author: 'For My Universe',
      },
      {
        id: 'poem-2',
        label: 'New Year',
        lines: [
          'Let the calendars turn and the fireworks fade—',
          'my favourite beginning is still waking up knowing you are mine.',
        ],
        author: 'Midnight 2027',
      },
      {
        id: 'poem-3',
        label: 'Quiet Love',
        lines: [
          'You did not arrive like thunder or storm;',
          'you arrived like morning tea beside a rain-lit window.',
        ],
        author: 'Always Yours',
      },
      {
        id: 'poem-4',
        label: 'Distance & Home',
        lines: [
          'People search for home in wooden doors and quiet streets,',
          'but mine has always lived in the sound of your laugh.',
        ],
        author: 'Where You Are',
      },
      {
        id: 'poem-5',
        label: 'Constellations',
        lines: [
          'Maybe the stars never knew why they shone so brightly,',
          'until the evening we stood beneath them hand in hand.',
        ],
        author: 'Our Little Sky',
      },
      {
        id: 'poem-6',
        label: 'Forever',
        lines: [
          'Not just for the golden seasons and easy days,',
          'I choose you in the quiet ones, the tired ones, and every tomorrow.',
        ],
        author: '365 Days Ahead',
      },
      {
        id: 'poem-7',
        label: 'Moonlight',
        lines: [
          'Even the moon borrows its light from something warmer—',
          'and tonight, every soft word I write borrows its warmth from you.',
        ],
        author: 'Moonlit Promise',
      },
      {
        id: 'poem-8',
        label: 'Gratitude',
        lines: [
          'Thank you for being the softest chapter in my year,',
          'and the brightest promise waiting on the other side of midnight.',
        ],
        author: 'Welcome 2027',
      },
    ],
  },
  story: {
    title: 'Our Little Universe',
    subtitle: 'Click any memory to step inside the moment, or edit it to make it unmistakably ours.',
    milestones: [
      {
        id: 'day-we-met',
        chapter: '01',
        date: 'Chapter One 20/April/2025',
        title: 'We Started in Love',
        message:
          'Out of a million ordinary hours, somehow the universe paused just long enough for our paths to cross. I still remember how effortlessly the room grew warmer the second you smiled.',
        location: 'Where it began',
        image: '/assets/aistudio/IMG-20260403-WA0025_907844b4.jpg',
        accent: '#e6a9a1',
      },
      {
        id: 'between-one-and-two',
        chapter: '02',
        date: 'Chapter Two 11/june/2025',
        title: 'Our 1st meet',
        message:
          'In the quiet days between our first hello and our next chapter, every smile, late-night message, and shared laugh softly brought our hearts closer together.',
        location: 'Golden moments',
        image: '/src/assets/images/memory_first_chat_1798518949846.jpg',
        accent: '#f6ced6',
      },
      {
        id: 'first-conversation',
        chapter: '03',
        date: 'Chapter Three 06/October/2025',
        title: 'Our 2nd Meet',
        message:
          'What began as a few quiet words turned into hours where the clock stopped mattering. Even the rain against the glass sounded softer once I heard your laugh.',
        location: 'Late evening glow',
        image: '/assets/aistudio/IMG-20251007-WA0020_78815e11.jpg',
        accent: '#f2d49d',
      },
      {
        id: 'first-special-memory',
        chapter: '04',
        date: 'Chapter Four 09/January/2026',
        title: 'Our 3rd Meet',
        message:
          'Walking beneath soft lanterns while the world slowed to a whisper. It was the first moment I knew that simple places become unforgettable when I share them with you.',
        location: 'Under drifting petals',
        image: '/assets/aistudio/IMG-20260109-WA0032_36a84518.jpg',
        accent: '#f6ced6',
      },
      {
        id: 'became-special',
        chapter: '05',
        date: 'Chapter Five 10/January/2025',
        title: 'Our 4th Meet',
        message:
          'There was no grand announcement—just the gentle certainty that every story I wanted to tell, and every quiet night under the stars, felt incomplete without you beside me.',
        location: 'Beneath the quiet sky',
        image: '/assets/aistudio/IMG-20260110-WA0238_3_f659785f.jpg',
        accent: '#b49ee8',
      },
      {
        id: 'happiest-moments',
        chapter: '06',
        date: 'Chapter Six 17/March/2026',
        title: 'Our 5th Meet',
        message:
          'All the inside jokes, spontaneous plans, shared silences, and dusk-lit horizons that turned ordinary weeks into the kind of warmth I want to carry forever.',
        location: 'Golden dusk shoreline',
        image: '/assets/aistudio/IMG-20260317-WA0040_dcff9ecf.jpg',
        accent: '#e6a9a1',
      },
      {
        id: 'all-our-tomorrows',
        chapter: '07',
        date: 'Chapter Seven 20/April/2026',
        title: 'Our 6th Meet',
        message:
          'Standing at the edge of a brand new year with gratitude for every step behind us and quiet excitement for every chapter waiting in 2027.',
        location: 'Here, together',
        image: '/assets/aistudio/IMG_20260420_164647_3eef8938.jpg',
        accent: '#f2d49d',
      },
      {
        id: 'our-7th-meet',
        chapter: '08',
        date: 'Chapter Eight 02/June/2026',
        title: 'Our 7th Meet',
        message:
          'Beneath soft green leaves and dappled sunlight, another afternoon turned into a quiet memory we never wanted to end.',
        location: 'Under the green canopy',
        image: '/assets/aistudio/7th_Date_Of_Us___5__1d478a47.jpeg',
        accent: '#f6ced6',
      },
      {
        id: 'our-8th-meet',
        chapter: '09',
        date: 'Chapter Nine 08/September/2026',
        title: 'Our 8th Meet',
        message:
          'Simple table talks, easy smiles, and the comfort of knowing every place feels like home as long as you are right beside me.',
        location: 'Warm cafe laughter',
        image: '/assets/aistudio/f21c2354-319b-492d-9480-aa28686dace0_eb94a0d6.jpg',
        accent: '#f2d49d',
      },
      {
        id: 'next-meet-soon',
        chapter: '10',
        date: 'Chapter Ten · Coming Soon',
        title: 'Next Meet Soon',
        message:
          'Every chapter so far has been my favorite—and I cannot wait to write the very next one right beside you.',
        location: 'To be continued',
        image: '/src/assets/images/memory_tomorrows_1798518950652.jpg',
        accent: '#f6dca6',
      },
    ],
  },
  letter: {
    heading: 'A Little Letter For You',
    salutation: 'My beautiful Pakhii, ❤️',
    paragraphs: [
      'Happy New Year, my love! 🥹❤️',
      "As we welcome another year, I just want you to know how special you are to me. No matter how many days pass or how far apart we are, you will always have the most beautiful place in my heart. I'm so grateful that life brought you into mine.",
      'I hope this new year brings you endless happiness, good health, peace, success, and countless reasons to smile. I wish I could be beside you tonight, holding your hand and welcoming the new year together. But until that day comes, remember that someone is always thinking of you, missing you, and loving you from miles away.',
      "I don't know what this year has planned for us, but I hope it brings us closer, makes our bond stronger, and gives us more beautiful memories together.",
      'My only wish is that I get to celebrate many more New Years with you, Pakhii.',
      'Stay happy, stay beautiful, and never forget how much you mean to me.',
      'I love you, my beautiful girl. ❤️',
      'Happy New Year 2027, Amar Pakhii! 🫶🏻✨',
    ],
    closing: 'With All my heart,',
    signature: 'Tamim',
  },
  garden: {
    title: 'The Moonlit Love Garden',
    subtitle: 'Tap a glowing blossom in the garden—or choose one below—to reveal a quiet note kept just for you.',
    blossoms: [
      {
        id: 'blossom-1',
        name: 'First Light',
        message: "You're my favourite notification.",
        color: '#f6ced6',
      },
      {
        id: 'blossom-2',
        name: 'Rose Gold',
        message: 'You make ordinary days special.',
        color: '#e6a9a1',
      },
      {
        id: 'blossom-3',
        name: 'Moonpetal',
        message: 'My favourite place is wherever you are.',
        color: '#d2c2f5',
      },
      {
        id: 'blossom-4',
        name: 'Champagne',
        message: "Here's to more beautiful memories together.",
        color: '#f2d49d',
      },
      {
        id: 'blossom-5',
        name: 'Twilight',
        message: 'Your laugh is still my favourite song.',
        color: '#ebb0ca',
      },
      {
        id: 'blossom-6',
        name: 'Starlight',
        message: 'Every tomorrow feels softer knowing you are in it.',
        color: '#c9e0ff',
      },
      {
        id: 'blossom-7',
        name: 'Lantern',
        message: 'Thank you for turning small moments into home.',
        color: '#f5be8e',
      },
      {
        id: 'blossom-8',
        name: 'Sakura',
        message: 'In every lifetime, I would still look for you first.',
        color: '#f7b2c6',
      },
    ],
  },
  fireworks: {
    headline: 'Hello 2027',
    lines: [
      '365 new days.',
      '365 new chances.',
      '365 more days to love.',
    ],
    cta: 'Celebrate With Me',
  },
  gallery: {
    title: 'Favourite Photo Gallery',
    subtitle: '',
    photos: [
      {
        id: 'fav-1',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-10-10_at_1.09.26_PM__1__47d00bad.jpeg',
      },
      {
        id: 'fav-2',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-15-30-264_com.snapchat.android_66d0fdb1.jpg',
      },
      {
        id: 'fav-3',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-13-56-837_com.snapchat.android_117aec92.jpg',
      },
      {
        id: 'fav-4',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-08-24_at_8.19.16_PM__1__3c088f8c.jpeg',
      },
      {
        id: 'fav-5',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Babu__136__f4125232.jpg',
      },
      {
        id: 'fav-6',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-10-10_at_1.09.26_PM__7__2bdbe3f2.jpeg',
      },
      {
        id: 'fav-7',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-10-10_at_1.09.26_PM_4621e163.jpeg',
      },
      {
        id: 'fav-8',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Babu__615__d8fb0008.jpg',
      },
      {
        id: 'fav-9',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-08-24_at_8.18.04_PM__1__5514db91.jpeg',
      },
      {
        id: 'fav-10',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-15-25-485_com.snapchat.android_e803fe71.jpg',
      },
      {
        id: 'fav-11',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-08-24_at_8.18.01_PM_201af29f.jpeg',
      },
      {
        id: 'fav-12',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-14-47-053_com.snapchat.android_28e664a8.jpg',
      },
      {
        id: 'fav-13',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-04-26-808_com.snapchat.android_37a1efd2.jpg',
      },
      {
        id: 'fav-14',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-03-33-672_com.snapchat.android_d7613876.jpg',
      },
      {
        id: 'fav-15',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-14-07-803_com.snapchat.android_5e6a0364.jpg',
      },
      {
        id: 'fav-16',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-08-24_at_8.19.18_PM__1__7aaf70ac.jpeg',
      },
      {
        id: 'fav-17',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-12-03-124_com.snapchat.android_0477c175.jpg',
      },
      {
        id: 'fav-18',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/Screenshot_2026-08-27-13-11-45-540_com.snapchat.android_49103f2a.jpg',
      },
      {
        id: 'fav-19',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-08-24_at_8.19.21_PM__1__feb9d40f.jpeg',
      },
      {
        id: 'fav-20',
        title: '',
        date: '',
        caption: '',
        image: '/assets/aistudio/WhatsApp_Image_2026-08-24_at_8.19.04_PM__2__88c9f608.jpeg',
      },
    ],
  },
  surprise: {
    kicker: 'One Last Question...',
    prompt: 'If I could make one wish for 2027, it would be...',
    revealMessage: 'To spend another beautiful year with you, Anta Akter Bristi.',
    wishButton: 'Make a Wish Together',
    wishHeading: 'Our Wishes for 2027',
  },
  music: {
    title: 'Yeh Pal',
    artist: 'Qazi Touqeer & Ruprekha',
    customAudioUrl: 'https://youtu.be/--bpKigVqI4?si=oi5PxbCAvvhbNtHM',
  },
};

export type SectionId =
  | 'home'
  | 'poems'
  | 'story'
  | 'anniversary'
  | 'letter'
  | 'garden'
  | 'fireworks'
  | 'gallery'
  | 'magic-corner'
  | 'cute-corner'
  | 'forever-collection'
  | 'couple-quiz'
  | 'voice-notes'
  | 'balloon-wishes'
  | 'couple-certificate'
  | 'time-capsule'
  | 'surprise';

export const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'story', label: 'Our Story' },
  { id: 'anniversary', label: 'Anniversary' },
  { id: 'letter', label: 'Love Letter' },
  { id: 'garden', label: 'Love Garden' },
  { id: 'fireworks', label: 'Fireworks' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'surprise', label: 'Surprise' },
];

export const CHAPTER_ITEMS: { id: SectionId; label: string; number: string }[] = [
  { id: 'home', label: 'Welcome & Countdown', number: '01' },
  { id: 'poems', label: 'Star Poems', number: '02' },
  { id: 'story', label: 'Our Story', number: '03' },
  { id: 'anniversary', label: 'Our Anniversary', number: '04' },
  { id: 'letter', label: 'Love Letter', number: '05' },
  { id: 'garden', label: 'Moonlit Garden', number: '06' },
  { id: 'fireworks', label: '2027 Fireworks', number: '07' },
  { id: 'gallery', label: 'Photo Gallery', number: '08' },
  { id: 'magic-corner', label: 'Surprise Lounge', number: '09' },
  { id: 'cute-corner', label: 'Sweet Corner', number: '10' },
  { id: 'forever-collection', label: 'Keepsakes & Letters', number: '11' },
  { id: 'couple-quiz', label: 'Couple Quiz', number: '12' },
  { id: 'voice-notes', label: 'Voice Notes', number: '13' },
  { id: 'balloon-wishes', label: 'Sky Balloons', number: '14' },
  { id: 'couple-certificate', label: 'Couple Certificate', number: '15' },
  { id: 'time-capsule', label: 'Time Capsule', number: '16' },
  { id: 'surprise', label: 'Gift Box & Wishes', number: '17' },
];
