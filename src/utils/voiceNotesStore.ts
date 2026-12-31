export type VoiceMood = 'Tender' | 'Joyful' | 'Midnight' | 'Promise';
export type VoiceSourceType = 'preset' | 'recorded' | 'uploaded';

export interface VoiceNoteMeta {
  id: string;
  title: string;
  speaker: string;
  date: string;
  mood: VoiceMood;
  note: string;
  duration: number; // seconds
  waveform: number[]; // normalized 0.08..1 peaks
  sourceType: VoiceSourceType;
  presetKey?: 'promise' | 'miss' | 'laugh' | 'goodnight';
  createdAt: number;
  mimeType?: string;
  audioDataUrl?: string;
  audioUrl?: string;
  isCloud?: boolean;
}

export interface StoredVoiceNote extends VoiceNoteMeta {
  blob?: Blob;
}

export const MAX_CLOUD_AUDIO_BYTES = 650_000;

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to encode audio file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Encoded audio data was empty.'));
        return;
      }
      resolve(result);
    };
    reader.readAsDataURL(blob);
  });
}

const DB_NAME = 'universe-2027-voice-notes-db';
const DB_VERSION = 1;
const STORE_NAME = 'voice-notes';
const META_BACKUP_KEY = 'universe-2027-voice-meta-v1';

function generateWaveShape(seed: number, count = 64, style: 'calm' | 'swell' | 'sparkle' = 'swell'): number[] {
  const peaks: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const envelope = Math.sin(t * Math.PI);
    const w1 = Math.sin(i * 0.42 + seed * 1.7) * 0.34;
    const w2 = Math.cos(i * 0.91 + seed * 0.9) * 0.24;
    const w3 = Math.sin(i * 1.67 + seed * 2.3) * 0.14;
    const base =
      style === 'sparkle'
        ? 0.44 + Math.abs(w1 + w2) * 0.72 + w3 * 0.5
        : style === 'calm'
          ? 0.28 + Math.abs(w1) * 0.65 + Math.abs(w2) * 0.35
          : 0.32 + Math.abs(w1 + w3) * 0.68 + w2 * 0.2;
    const shaped = (0.22 + 0.78 * Math.pow(envelope, 0.58)) * base;
    peaks.push(Math.max(0.12, Math.min(0.98, Number(shaped.toFixed(3)))));
  }
  return peaks;
}

export function getStarterVoiceNotes(_partnerOne: string, _partnerTwo: string): VoiceNoteMeta[] {
  return [
    {
      id: 'preset-promise',
      title: 'Happy New Year, My Dear Pakhii',
      speaker: 'Tamim',
      date: 'Jan 1, 2027',
      mood: 'Promise',
      note: 'My Dear Pakhii — এই নতুন বছরে তোমাকে জানাই অনেক অনেক শুভেচ্ছা। আমার একটাই স্বপ্ন, একদিন যেন আমরা আর দূর থেকে নয়, সারাজীবন একসাথে একই ছাদের নিচে থাকতে পারি। Happy New Year, Pakhii.',
      duration: 39.3,
      waveform: [
        0.914, 0.751, 0.526, 0.589, 0.753, 0.593, 0.641, 0.612,
        0.722, 0.613, 0.54, 0.203, 0.98, 0.676, 0.515, 0.692,
        0.626, 0.508, 0.65, 0.567, 0.274, 0.638, 0.703, 0.651,
        0.609, 0.696, 0.644, 0.456, 0.624, 0.598, 0.553, 0.614,
        0.594, 0.504, 0.718, 0.607, 0.689, 0.645, 0.682, 0.61,
        0.571, 0.555, 0.529, 0.621, 0.61, 0.179, 0.636, 0.603,
        0.603, 0.645, 0.588, 0.645, 0.578, 0.674, 0.678, 0.669,
        0.601, 0.642, 0.602, 0.605, 0.594, 0.329, 0.212, 0.171,
      ],
      sourceType: 'recorded',
      audioUrl: '/assets/aistudio/Recording_548c96e2.m4a',
      mimeType: 'audio/mp4',
      createdAt: 1,
    },
    {
      id: 'preset-miss',
      title: 'When You Miss My Voice',
      speaker: 'Tamim',
      date: 'For Quiet Nights',
      mood: 'Tender',
      note: 'যখন তোমার আমার কণ্ঠ শুনতে ইচ্ছা করবে, চোখ বন্ধ করে আমার এই কথাগুলো শুনো। মনে রেখো, দূরে থাকলেও তোমার প্রতি আমার ভালোবাসা কখনো কমবে না—খুব শীঘ্রই পাশে বসে কথা বলবো।',
      duration: 42.3,
      waveform: [
        0.851, 0.773, 0.558, 0.637, 0.613, 0.626, 0.615, 0.656,
        0.479, 0.842, 0.816, 0.565, 0.601, 0.646, 0.682, 0.689,
        0.652, 0.674, 0.593, 0.652, 0.315, 0.802, 0.734, 0.689,
        0.683, 0.692, 0.565, 0.613, 0.532, 0.637, 0.566, 0.629,
        0.492, 0.741, 0.388, 0.661, 0.98, 0.82, 0.752, 0.611,
        0.658, 0.557, 0.506, 0.614, 0.575, 0.664, 0.182, 0.8,
        0.662, 0.77, 0.638, 0.643, 0.555, 0.609, 0.595, 0.481,
        0.84, 0.78, 0.577, 0.597, 0.7, 0.757, 0.203, 0.185,
      ],
      sourceType: 'recorded',
      audioUrl: '/assets/aistudio/Recording_bd75b838.m4a',
      mimeType: 'audio/mp4',
      createdAt: 2,
    },
    {
      id: 'preset-goodnight',
      title: 'A Goodnight Whisper',
      speaker: 'Tamim',
      date: 'Before You Sleep',
      mood: 'Midnight',
      note: 'চোখ দুটো বন্ধ করে শান্তিতে ঘুমিয়ে পড়ো, আমার পাখি। দিনের শেষে হাজার ব্যস্ততার মাঝেও আমার শেষ ভাবনা আর প্রতি সকালের প্রথম ইচ্ছেটা শুধু তুমি। শুভরাত্রি, স্বপ্নে দেখা হবে।',
      duration: 30.6,
      waveform: [
        0.208, 0.641, 0.775, 0.465, 0.561, 0.603, 0.458, 0.44,
        0.551, 0.47, 0.521, 0.614, 0.483, 0.499, 0.516, 0.768,
        0.506, 0.615, 0.621, 0.656, 0.63, 0.645, 0.561, 0.609,
        0.694, 0.576, 0.469, 0.606, 0.519, 0.386, 0.65, 0.581,
        0.537, 0.194, 0.393, 0.98, 0.933, 0.491, 0.577, 0.558,
        0.533, 0.416, 0.526, 0.513, 0.556, 0.553, 0.523, 0.475,
        0.191, 0.564, 0.576, 0.387, 0.194, 0.649, 0.485, 0.27,
        0.598, 0.575, 0.54, 0.547, 0.425, 0.186, 0.17, 0.17,
      ],
      sourceType: 'recorded',
      audioUrl: '/assets/aistudio/Recording_de1cc398.m4a',
      mimeType: 'audio/mp4',
      createdAt: 3,
    },
  ];
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open database'));
  });
}

export async function loadCustomVoiceNotes(): Promise<StoredVoiceNote[]> {
  try {
    const db = await openDB();
    return await new Promise<StoredVoiceNote[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as StoredVoiceNote[]) ?? [];
        items.sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read voice notes'));
    });
  } catch {
    return [];
  }
}

export async function saveCustomVoiceNote(note: StoredVoiceNote): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(note);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save voice note'));
    });
  } catch {
    // Graceful fallback: keep metadata only notice handled by caller
    throw new Error('Could not save audio in browser storage.');
  }
}

export async function deleteCustomVoiceNote(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete voice note'));
    });
  } catch {
    // Ignore deletion errors on unavailable IndexedDB
  }
}

export function loadDismissedPresets(): string[] {
  try {
    const raw = window.localStorage.getItem(META_BACKUP_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { dismissedPresets?: string[] };
    return Array.isArray(parsed.dismissedPresets) ? parsed.dismissedPresets : [];
  } catch {
    return [];
  }
}

export function saveDismissedPresets(ids: string[]) {
  try {
    window.localStorage.setItem(META_BACKUP_KEY, JSON.stringify({ dismissedPresets: ids }));
  } catch {
    // Ignore quota issues
  }
}

export async function extractAudioPeaks(blob: Blob, bars = 64): Promise<{ duration: number; waveform: number[] }> {
  const fallbackDuration = 12;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return { duration: fallbackDuration, waveform: generateWaveShape(Math.random() * 10, bars) };
    }
    const ctx = new AudioCtx();
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const duration = Math.max(0.5, audioBuffer.duration);
    const channelData = audioBuffer.getChannelData(0);
    const blockSize = Math.max(1, Math.floor(channelData.length / bars));
    const rawPeaks: number[] = [];

    for (let i = 0; i < bars; i++) {
      const start = i * blockSize;
      let sum = 0;
      let count = 0;
      for (let j = 0; j < blockSize && start + j < channelData.length; j += Math.max(1, Math.floor(blockSize / 64))) {
        const val = Math.abs(channelData[start + j]);
        if (val > sum) sum = val;
        count++;
      }
      rawPeaks.push(count > 0 ? sum : 0.08);
    }

    const maxPeak = Math.max(...rawPeaks, 0.01);
    const waveform = rawPeaks.map((p) =>
      Math.max(0.1, Math.min(1, Number((0.12 + 0.88 * Math.pow(p / maxPeak, 0.72)).toFixed(3))))
    );

    void ctx.close().catch(() => {});
    return { duration, waveform };
  } catch {
    return { duration: fallbackDuration, waveform: generateWaveShape(Math.random() * 10, bars) };
  }
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
