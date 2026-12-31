// Unified audio engine supporting:
// 1. YouTube background songs (via official YouTube IFrame Player API)
// 2. Direct MP3/OGG audio URLs
// 3. Built-in procedural romantic piano/music-box fallback (zero external 404s)

export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const u = new URL(trimmed);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx >= 0 && parts[embedIdx + 1]) {
        const id = parts[embedIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    // Not a full URL; fall through to regex fallback
  }

  const m = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (v: number) => void;
  mute: () => void;
  unMute: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace | null> | null = null;

function loadYouTubeApi(): Promise<YTNamespace | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const timeout = window.setTimeout(() => resolve(window.YT ?? null), 8000);

    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      if (typeof prevReady === 'function') prevReady();
      resolve(window.YT ?? null);
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        resolve(null);
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private ytContainer: HTMLElement | null = null;
  private ytPlayer: YTPlayerInstance | null = null;
  private ytReady = false;
  private ytPendingPlay = false;
  private ytVideoId: string | null = null;
  private ytFailed = false;
  private ytInitToken = 0;

  private loopTimer: number | null = null;
  private isPlaying = false;
  private volume = 0.65;
  private chordIndex = 0;
  private customUrl = '';
  private activeMode: 'youtube' | 'audio' | 'synth' = 'synth';
  private onStateChange?: (playing: boolean) => void;

  // Dreamy Dmaj9 -> Bm9 -> Gmaj7#11 -> A6/9 romantic nocturne progression (fallback)
  private readonly chords: number[][] = [
    [293.66, 369.99, 440.0, 554.37, 659.25],
    [246.94, 293.66, 369.99, 440.0, 554.37],
    [196.0, 293.66, 369.99, 440.0, 587.33],
    [220.0, 329.63, 369.99, 493.88, 554.37],
  ];

  public setPlaybackStateListener(cb: (playing: boolean) => void) {
    this.onStateChange = cb;
  }

  public attachYouTubeContainer(el: HTMLElement | null) {
    this.ytContainer = el;
    if (el && this.ytVideoId && !this.ytPlayer && !this.ytFailed) {
      void this.ensureYouTubePlayer(this.ytVideoId, this.ytPendingPlay);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.5;

      this.delayNode = this.ctx.createDelay(1.2);
      this.delayNode.delayTime.value = 0.42;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.34;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.delayNode);
      this.delayNode.connect(filter);
      filter.connect(feedback);
      feedback.connect(this.delayNode);
      filter.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private destroyYouTubePlayer() {
    this.ytInitToken += 1;
    this.ytReady = false;
    if (this.ytPlayer) {
      try {
        this.ytPlayer.destroy();
      } catch {
        // Ignore teardown issues
      }
      this.ytPlayer = null;
    }
    if (this.ytContainer) {
      this.ytContainer.innerHTML = '';
    }
  }

  private async ensureYouTubePlayer(videoId: string, autoPlayWhenReady: boolean): Promise<boolean> {
    if (!this.ytContainer) {
      this.ytPendingPlay = autoPlayWhenReady;
      return false;
    }
    if (this.ytPlayer && this.ytReady && this.ytVideoId === videoId) {
      if (autoPlayWhenReady) {
        this.ytPlayer.setVolume(Math.round(this.volume * 100));
        if (this.volume === 0) this.ytPlayer.mute();
        else this.ytPlayer.unMute();
        this.ytPlayer.playVideo();
      }
      return true;
    }

    const token = ++this.ytInitToken;
    this.ytFailed = false;
    this.ytPendingPlay = autoPlayWhenReady;
    const YT = await loadYouTubeApi();
    if (token !== this.ytInitToken) return false;
    if (!YT || !YT.Player || !this.ytContainer) {
      this.ytFailed = true;
      return false;
    }

    // Create a fresh mount child inside the container so YT replaces only that node
    this.ytContainer.innerHTML = '';
    const mount = document.createElement('div');
    this.ytContainer.appendChild(mount);

    return new Promise((resolve) => {
      try {
        this.ytPlayer = new YT.Player(mount, {
          width: '220',
          height: '124',
          videoId,
          playerVars: {
            autoplay: autoPlayWhenReady ? 1 : 0,
            controls: 1,
            loop: 1,
            playlist: videoId,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              if (token !== this.ytInitToken) return;
              this.ytReady = true;
              e.target.setVolume(Math.round(this.volume * 100));
              if (this.volume === 0) e.target.mute();
              else e.target.unMute();
              if (this.ytPendingPlay) {
                e.target.playVideo();
                this.isPlaying = true;
                this.activeMode = 'youtube';
                this.onStateChange?.(true);
              }
              resolve(true);
            },
            onStateChange: (e) => {
              if (token !== this.ytInitToken) return;
              // 0 = ENDED -> seamlessly loop
              if (e.data === 0) {
                e.target.seekTo(0, true);
                e.target.playVideo();
              } else if (e.data === 1) {
                this.stopSynthLoop();
                this.isPlaying = true;
                this.activeMode = 'youtube';
                this.onStateChange?.(true);
              } else if (e.data === 2 && this.activeMode === 'youtube') {
                this.isPlaying = false;
                this.onStateChange?.(false);
              }
            },
            onError: () => {
              if (token !== this.ytInitToken) return;
              this.ytFailed = true;
              if (this.ytPendingPlay) {
                this.startSynthFallback();
              }
              resolve(false);
            },
          },
        });
      } catch {
        this.ytFailed = true;
        resolve(false);
      }
    });
  }

  public setCustomUrl(url: string) {
    const cleaned = url.trim();
    if (cleaned === this.customUrl) return;
    const wasPlaying = this.isPlaying;
    this.customUrl = cleaned;

    // Reset previous players
    this.stopSynthLoop();
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }

    const ytId = extractYouTubeId(cleaned);
    if (ytId) {
      if (this.ytVideoId !== ytId) {
        this.destroyYouTubePlayer();
        this.ytVideoId = ytId;
        this.ytFailed = false;
      }
      this.activeMode = 'youtube';
      if (this.ytContainer && wasPlaying) {
        void this.ensureYouTubePlayer(ytId, true);
      }
    } else {
      this.destroyYouTubePlayer();
      this.ytVideoId = null;
      this.ytFailed = false;
      this.activeMode = cleaned ? 'audio' : 'synth';
      if (wasPlaying) {
        void this.play();
      }
    }
  }

  public isYouTubeMode(): boolean {
    return Boolean(this.ytVideoId);
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.5, this.ctx.currentTime, 0.08);
    }
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.setVolume(Math.round(this.volume * 100));
        if (this.volume === 0) this.ytPlayer.mute();
        else this.ytPlayer.unMute();
      } catch {
        // Ignore player state timing
      }
    }
  }

  public getVolume() {
    return this.volume;
  }

  public getIsPlaying() {
    return this.isPlaying;
  }

  private playNote(
    freq: number,
    startTime: number,
    duration: number,
    gainPeak: number,
    isPad = false
  ) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = isPad ? 'sine' : 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(isPad ? freq * 0.5 : freq * 2, startTime);

    const mix = this.ctx.createGain();
    mix.gain.value = isPad ? 0.25 : 0.14;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isPad ? 680 : 2100, startTime);
    filter.frequency.exponentialRampToValueAtTime(isPad ? 420 : 620, startTime + duration);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(gainPeak, startTime + (isPad ? 0.8 : 0.035));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    osc2.connect(mix);
    mix.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  private scheduleBar = () => {
    if (!this.isPlaying || this.activeMode !== 'synth' || !this.ctx) return;
    const chord = this.chords[this.chordIndex % this.chords.length];
    this.chordIndex += 1;
    const now = this.ctx.currentTime + 0.04;

    this.playNote(chord[0], now, 4.6, 0.14, true);
    this.playNote(chord[1], now + 0.08, 4.4, 0.09, true);

    const pattern = [0, 2, 3, 4, 2, 3];
    pattern.forEach((noteIdx, step) => {
      const freq = chord[noteIdx % chord.length] * (step >= 3 ? 2 : 1);
      this.playNote(freq, now + step * 0.62, 2.2, step === 0 ? 0.11 : 0.075, false);
    });

    this.loopTimer = window.setTimeout(this.scheduleBar, 3900);
  };

  private stopSynthLoop() {
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private startSynthFallback() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    this.activeMode = 'synth';
    this.isPlaying = true;
    this.onStateChange?.(true);
    this.stopSynthLoop();
    this.scheduleBar();
  }

  public async play(): Promise<boolean> {
    // 1. YouTube song mode
    if (this.ytVideoId && !this.ytFailed) {
      this.stopSynthLoop();
      this.activeMode = 'youtube';
      this.ytPendingPlay = true;

      if (this.ytPlayer && this.ytReady) {
        try {
          this.ytPlayer.setVolume(Math.round(this.volume * 100));
          if (this.volume === 0) this.ytPlayer.mute();
          else this.ytPlayer.unMute();
          this.ytPlayer.playVideo();
          this.isPlaying = true;
          this.onStateChange?.(true);
          return true;
        } catch {
          // Fall through to re-init / fallback
        }
      }

      this.isPlaying = true;
      this.onStateChange?.(true);
      void this.ensureYouTubePlayer(this.ytVideoId, true);
      return true;
    }

    // 2. Direct MP3/OGG mode
    if (this.customUrl && !this.ytVideoId) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(this.customUrl);
          this.audioEl.loop = true;
          this.audioEl.volume = this.volume;
        }
        await this.audioEl.play();
        this.activeMode = 'audio';
        this.isPlaying = true;
        this.onStateChange?.(true);
        return true;
      } catch {
        // Fall through smoothly to built-in piano music box
      }
    }

    // 3. Built-in procedural music box fallback
    this.startSynthFallback();
    return true;
  }

  public pause() {
    this.isPlaying = false;
    this.ytPendingPlay = false;
    this.stopSynthLoop();
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // Ignore
      }
    }
    this.onStateChange?.(false);
  }

  public playChime(pitch = 659.25) {
    // Skip chime notes if YouTube/custom song is playing so we don't clash with vocals
    if (!this.isPlaying || this.activeMode !== 'synth') return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    this.playNote(pitch, ctx.currentTime, 1.8, 0.08, false);
  }

  public playBurstSound() {
    if (!this.isPlaying || this.activeMode !== 'synth') return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, i) => this.playNote(n, now + i * 0.045, 1.6, 0.06, false));
  }
}

export const romanticAudio = new RomanticAudioEngine();
