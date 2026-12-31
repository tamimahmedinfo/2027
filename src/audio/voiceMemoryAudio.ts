// Dedicated procedural romantic melody synth for built-in starter voice memories
// Supports progress seeking, play/pause, volume, and live Web Audio AnalyserNode data.

type PresetKey = 'promise' | 'miss' | 'laugh' | 'goodnight';

interface MelodySequence {
  duration: number;
  chords: number[][];
  pattern: number[];
  stepSec: number;
  wave: OscillatorType;
  cutoff: number;
}

const PRESET_SEQUENCES: Record<PresetKey, MelodySequence> = {
  promise: {
    duration: 16,
    chords: [
      [293.66, 369.99, 440.0, 554.37, 659.25], // Dmaj9
      [246.94, 293.66, 369.99, 440.0, 554.37], // Bm9
      [196.0, 293.66, 369.99, 440.0, 587.33],  // Gmaj7#11
      [220.0, 329.63, 440.0, 493.88, 659.25],  // A6/9
    ],
    pattern: [0, 2, 3, 4, 3, 2, 1, 3],
    stepSec: 0.5,
    wave: 'triangle',
    cutoff: 1950,
  },
  miss: {
    duration: 18,
    chords: [
      [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
      [220.0, 261.63, 329.63, 392.0, 493.88],  // Am9
      [174.61, 261.63, 329.63, 392.0, 440.0],  // Fmaj9
      [196.0, 246.94, 293.66, 392.0, 493.88],  // G6
    ],
    pattern: [0, 1, 3, 2, 4, 2],
    stepSec: 0.75,
    wave: 'sine',
    cutoff: 1500,
  },
  laugh: {
    duration: 14,
    chords: [
      [349.23, 440.0, 523.25, 659.25, 783.99], // Fmaj9
      [293.66, 349.23, 440.0, 523.25, 659.25], // Dm9
      [233.08, 293.66, 349.23, 440.0, 587.33], // Bbmaj7
      [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
    ],
    pattern: [0, 2, 4, 3, 2, 4, 1, 3],
    stepSec: 0.4375,
    wave: 'triangle',
    cutoff: 2600,
  },
  goodnight: {
    duration: 20,
    chords: [
      [220.0, 277.18, 329.63, 415.3, 493.88],  // Amaj9
      [185.0, 220.0, 277.18, 329.63, 415.3],   // F#m9
      [146.83, 220.0, 277.18, 329.63, 369.99], // Dmaj9
      [164.81, 207.65, 246.94, 329.63, 415.3], // Eadd9
    ],
    pattern: [0, 2, 1, 3, 4],
    stepSec: 1.0,
    wave: 'sine',
    cutoff: 1200,
  },
};

export class PresetVoiceSynth {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timer: number | null = null;
  private startedAtCtx = 0;
  private offsetSec = 0;
  private activeKey: PresetKey = 'promise';
  private volume = 0.78;
  private playing = false;
  private lastStepIdx = -1;
  private onProgress?: (current: number, duration: number) => void;
  private onEnded?: () => void;

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.gain = this.ctx.createGain();
      this.gain.gain.value = this.volume * 0.55;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.36;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.3;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1750;

      this.gain.connect(this.analyser);
      this.gain.connect(delay);
      delay.connect(lp);
      lp.connect(fb);
      fb.connect(delay);
      lp.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private triggerNote(freq: number, dur: number, peak: number, seq: MelodySequence, pad = false) {
    if (!this.ctx || !this.gain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = pad ? 'sine' : seq.wave;
    harm.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harm.frequency.setValueAtTime(pad ? freq * 0.5 : freq * 2, now);

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = pad ? 0.22 : 0.16;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(pad ? 620 : seq.cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(pad ? 360 : 540, now + dur);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + (pad ? 0.45 : 0.03));
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(this.gain);

    osc.start(now);
    harm.start(now);
    osc.stop(now + dur + 0.04);
    harm.stop(now + dur + 0.04);
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(this.volume * 0.55, this.ctx.currentTime, 0.05);
    }
  }

  public play(
    key: PresetKey,
    fromSec: number,
    onProgress: (current: number, duration: number) => void,
    onEnded: () => void
  ) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();

    this.activeKey = key;
    const seq = PRESET_SEQUENCES[key];
    this.offsetSec = Math.max(0, Math.min(seq.duration - 0.1, fromSec));
    this.startedAtCtx = ctx.currentTime;
    this.lastStepIdx = -1;
    this.playing = true;
    this.onProgress = onProgress;
    this.onEnded = onEnded;

    const tick = () => {
      if (!this.playing || !this.ctx) return;
      const elapsed = this.offsetSec + (this.ctx.currentTime - this.startedAtCtx);
      const currentSeq = PRESET_SEQUENCES[this.activeKey];
      if (elapsed >= currentSeq.duration) {
        this.onProgress?.(currentSeq.duration, currentSeq.duration);
        this.stop();
        this.onEnded?.();
        return;
      }

      const stepIdx = Math.floor(elapsed / currentSeq.stepSec);
      if (stepIdx !== this.lastStepIdx) {
        this.lastStepIdx = stepIdx;
        const barLen = currentSeq.pattern.length;
        const chordIdx = Math.floor(stepIdx / barLen) % currentSeq.chords.length;
        const stepInBar = stepIdx % barLen;
        const chord = currentSeq.chords[chordIdx];

        if (stepInBar === 0) {
          this.triggerNote(chord[0] * 0.5, currentSeq.stepSec * barLen + 0.8, 0.16, currentSeq, true);
          this.triggerNote(chord[2] * 0.5, currentSeq.stepSec * barLen + 0.6, 0.09, currentSeq, true);
        }
        const notePos = currentSeq.pattern[stepInBar] % chord.length;
        const freq = chord[notePos] * (stepInBar >= Math.floor(barLen / 2) ? 2 : 1);
        this.triggerNote(freq, currentSeq.stepSec * 2.8, stepInBar === 0 ? 0.15 : 0.11, currentSeq, false);
      }

      this.onProgress?.(elapsed, currentSeq.duration);
      this.timer = window.setTimeout(tick, 60);
    };

    tick();
  }

  public stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  public getCurrentTime(): number {
    if (!this.playing || !this.ctx) return this.offsetSec;
    return this.offsetSec + (this.ctx.currentTime - this.startedAtCtx);
  }
}
