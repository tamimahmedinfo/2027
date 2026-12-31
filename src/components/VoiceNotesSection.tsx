import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  formatAudioTime,
  getStarterVoiceNotes,
  loadCustomVoiceNotes,
  loadDismissedPresets,
  type StoredVoiceNote,
  type VoiceMood,
  type VoiceNoteMeta,
} from '../utils/voiceNotesStore';
import { PresetVoiceSynth } from '../audio/voiceMemoryAudio';
import { loadVoiceNotesCloud } from '../services/universeCloud';

interface VoiceNotesSectionProps {
  partnerOne: string;
  partnerTwo: string;
  isBgMusicPlaying: boolean;
  onPauseBgMusic: () => void;
  reducedMotion: boolean;
  refreshKey?: number;
  activeSlug?: string | null;
  dismissedPresets?: string[];
}

const MOOD_FILTERS: Array<'All' | VoiceMood> = ['All', 'Tender', 'Midnight', 'Promise'];

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

interface WaveformCanvasProps {
  peaks: number[];
  progress: number; // 0..1
  isPlaying: boolean;
  reducedMotion: boolean;
  analyser: AnalyserNode | null;
  onSeek: (ratio: number) => void;
}

function WaveformCanvas({
  peaks,
  progress,
  isPlaying,
  reducedMotion,
  analyser,
  onSeek,
}: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const seekFromEvent = useCallback(
    (clientX: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      onSeek(ratio);
    },
    [onSeek]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const draw = () => {
      const parent = canvas.parentElement;
      const width = parent ? parent.clientWidth : 520;
      const height = 118;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const bars = peaks.length;
      const gap = width < 380 ? 2.5 : 3.5;
      const barW = Math.max(2, (width - gap * (bars - 1)) / bars);
      const centerY = height / 2;
      const maxAmp = height * 0.43;

      let freqBins: Uint8Array<ArrayBuffer> | null = null;
      if (isPlaying && analyser && !reducedMotion) {
        if (!freqDataRef.current || freqDataRef.current.length !== analyser.frequencyBinCount) {
          freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        }
        analyser.getByteFrequencyData(freqDataRef.current);
        freqBins = freqDataRef.current;
      }

      phase += isPlaying ? 0.11 : 0.015;

      // Soft horizontal center hairline
      ctx.fillStyle = 'rgba(240, 182, 173, 0.14)';
      ctx.fillRect(0, centerY - 0.5, width, 1);

      // Played gradient
      const playedGrad = ctx.createLinearGradient(0, 0, width, 0);
      playedGrad.addColorStop(0, '#f0b6ad');
      playedGrad.addColorStop(0.52, '#fad7de');
      playedGrad.addColorStop(1, '#f6dca6');

      for (let i = 0; i < bars; i++) {
        const x = i * (barW + gap);
        const ratio = i / Math.max(1, bars - 1);
        const isPlayed = ratio <= progress;

        let ampFactor = peaks[i] ?? 0.3;
        if (isPlaying && !reducedMotion) {
          const waveRipple = Math.sin(phase * 1.4 - i * 0.28) * 0.16;
          let liveBoost = 0;
          if (freqBins && freqBins.length > 0) {
            const binIdx = Math.min(freqBins.length - 1, Math.floor((i / bars) * freqBins.length * 0.72));
            liveBoost = (freqBins[binIdx] / 255) * 0.42;
          }
          const nearPlayhead = Math.max(0, 1 - Math.abs(ratio - progress) * 8);
          ampFactor = Math.max(
            0.12,
            Math.min(1, ampFactor * (0.76 + waveRipple + nearPlayhead * 0.24) + liveBoost)
          );
        }

        const halfH = Math.max(3, ampFactor * maxAmp);
        const radius = Math.min(barW / 2, halfH, 3);

        ctx.fillStyle = isPlayed
          ? playedGrad
          : 'rgba(232, 220, 227, 0.24)';

        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, centerY - halfH, barW, halfH * 2, radius);
        } else {
          ctx.rect(x, centerY - halfH, barW, halfH * 2);
        }
        ctx.fill();

        // Warm subtle glow right around the active playhead bar
        if (isPlaying && Math.abs(ratio - progress) < 0.045) {
          ctx.fillStyle = 'rgba(246, 220, 166, 0.26)';
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(x - 1.5, centerY - halfH - 3, barW + 3, halfH * 2 + 6, radius + 2);
          } else {
            ctx.rect(x - 1.5, centerY - halfH - 3, barW + 3, halfH * 2 + 6);
          }
          ctx.fill();
        }
      }

      // Playhead marker line
      const px = Math.max(1, Math.min(width - 1, progress * width));
      ctx.fillStyle = '#fff9f6';
      ctx.fillRect(px - 1, 8, 2, height - 16);

      ctx.restore();

      if (isPlaying && !reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    const onResize = () => {
      if (!isPlaying || reducedMotion) draw();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [peaks, progress, isPlaying, reducedMotion, analyser]);

  return (
    <div
      className="relative w-full h-[118px] select-none touch-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] rounded-lg"
      role="slider"
      tabIndex={0}
      aria-label="Audio playback progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          onSeek(Math.min(1, progress + 0.05));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          onSeek(Math.max(0, progress - 0.05));
        }
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        seekFromEvent(e.clientX);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) seekFromEvent(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
    >
      <canvas ref={canvasRef} className="block w-full h-[118px]" />
    </div>
  );
}

export function VoiceNotesSection({
  partnerOne,
  partnerTwo,
  isBgMusicPlaying,
  onPauseBgMusic,
  reducedMotion,
  refreshKey = 0,
  activeSlug = null,
  dismissedPresets: propDismissedPresets,
}: VoiceNotesSectionProps) {
  const [cloudNotes, setCloudNotes] = useState<VoiceNoteMeta[]>([]);
  const [customNotes, setCustomNotes] = useState<StoredVoiceNote[]>([]);
  const [localDismissed, setLocalDismissed] = useState<string[]>(() => loadDismissedPresets());
  const [moodFilter, setMoodFilter] = useState<'All' | VoiceMood>('All');
  const [activeId, setActiveId] = useState<string>('preset-promise');

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(39.3);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const [pausedBgNotice, setPausedBgNotice] = useState(false);
  const [activeAnalyser, setActiveAnalyser] = useState<AnalyserNode | null>(null);

  const synthRef = useRef<PresetVoiceSynth | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const externalAudioElRef = useRef<HTMLAudioElement | null>(null);
  const activeHtmlModeRef = useRef<'analyser' | 'external' | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const mediaCtxRef = useRef<AudioContext | null>(null);
  const mediaAnalyserRef = useRef<AnalyserNode | null>(null);
  const mediaSourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Load saved local & cloud voice notes whenever activeSlug or refreshKey updates
  useEffect(() => {
    let cancelled = false;
    setLocalDismissed(loadDismissedPresets());
    loadCustomVoiceNotes()
      .then((items) => {
        if (!cancelled) setCustomNotes(items);
      })
      .catch(() => {
        if (!cancelled) setCustomNotes([]);
      });
    if (activeSlug) {
      loadVoiceNotesCloud(activeSlug)
        .then((items) => {
          if (!cancelled) setCloudNotes(items);
        })
        .catch(() => {
          if (!cancelled) setCloudNotes([]);
        });
    } else {
      setCloudNotes([]);
    }
    return () => {
      cancelled = true;
    };
  }, [activeSlug, refreshKey]);

  const effectiveDismissed = useMemo(
    () =>
      activeSlug && Array.isArray(propDismissedPresets)
        ? propDismissedPresets
        : localDismissed,
    [activeSlug, propDismissedPresets, localDismissed]
  );

  const starterNotes = useMemo(
    () =>
      getStarterVoiceNotes(partnerOne, partnerTwo).filter(
        (n) => !effectiveDismissed.includes(n.id)
      ),
    [partnerOne, partnerTwo, effectiveDismissed]
  );

  const allNotes = useMemo<(VoiceNoteMeta & { blob?: Blob })[]>(() => {
    const cloudIds = new Set(cloudNotes.map((n) => n.id));
    const uniqueLocals = customNotes.filter((n) => !cloudIds.has(n.id));
    return [...cloudNotes, ...uniqueLocals, ...starterNotes];
  }, [cloudNotes, customNotes, starterNotes]);

  const filteredNotes = useMemo(
    () =>
      moodFilter === 'All'
        ? allNotes
        : allNotes.filter((n) => n.mood === moodFilter),
    [allNotes, moodFilter]
  );

  const activeNote = useMemo(
    () =>
      allNotes.find((n) => n.id === activeId) ??
      filteredNotes[0] ??
      allNotes[0] ??
      null,
    [allNotes, filteredNotes, activeId]
  );

  // Keep activeId valid when list changes
  useEffect(() => {
    if (activeNote && activeNote.id !== activeId) {
      setActiveId(activeNote.id);
      setCurrentTime(0);
      setDuration(activeNote.duration);
    }
  }, [activeNote, activeId]);

  const stopAllPlayback = useCallback(() => {
    synthRef.current?.stop();
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    if (externalAudioElRef.current) {
      externalAudioElRef.current.pause();
    }
    activeHtmlModeRef.current = null;
    setIsPlaying(false);
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      synthRef.current?.stop();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      if (externalAudioElRef.current) {
        externalAudioElRef.current.pause();
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const ensureSynth = () => {
    if (!synthRef.current) {
      synthRef.current = new PresetVoiceSynth();
    }
    synthRef.current.setVolume(muted ? 0 : volume);
    return synthRef.current;
  };

  const attachHtmlListeners = (el: HTMLAudioElement) => {
    el.preload = 'metadata';
    el.addEventListener('timeupdate', () => {
      setCurrentTime(el.currentTime);
      if (Number.isFinite(el.duration) && el.duration > 0) {
        setDuration(el.duration);
      }
    });
    el.addEventListener('ended', () => {
      setIsPlaying(false);
      setCurrentTime(0);
    });
  };

  const ensureHtmlAudio = (source: Blob | string, useAnalyser: boolean) => {
    if (!useAnalyser) {
      if (!externalAudioElRef.current) {
        const el = new Audio();
        attachHtmlListeners(el);
        externalAudioElRef.current = el;
      }
      if (typeof source === 'string' && externalAudioElRef.current.dataset.activeSrc !== source) {
        externalAudioElRef.current.src = source;
        externalAudioElRef.current.dataset.activeSrc = source;
      }
      externalAudioElRef.current.volume = muted ? 0 : volume;
      externalAudioElRef.current.playbackRate = speed;
      activeHtmlModeRef.current = 'external';
      return externalAudioElRef.current;
    }

    if (!audioElRef.current) {
      const el = new Audio();
      attachHtmlListeners(el);
      audioElRef.current = el;
    }

    if (source instanceof Blob) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      const url = URL.createObjectURL(source);
      objectUrlRef.current = url;
      audioElRef.current.src = url;
      audioElRef.current.dataset.activeSrc = url;
    } else if (audioElRef.current.dataset.activeSrc !== source) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      audioElRef.current.src = source;
      audioElRef.current.dataset.activeSrc = source;
    }
    audioElRef.current.volume = muted ? 0 : volume;
    audioElRef.current.playbackRate = speed;
    activeHtmlModeRef.current = 'analyser';

    // Hook up AnalyserNode once per audio element (same-origin / data URL / blob only)
    if (!mediaCtxRef.current) {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.8;
          const sourceNode = ctx.createMediaElementSource(audioElRef.current);
          sourceNode.connect(analyser);
          analyser.connect(ctx.destination);
          mediaCtxRef.current = ctx;
          mediaAnalyserRef.current = analyser;
          mediaSourceRef.current = sourceNode;
        }
      } catch {
        // Fallback smoothly to animated waveform envelope without analyser
      }
    }

    return audioElRef.current;
  };

  // Keep volume & speed synced live
  useEffect(() => {
    const eff = muted ? 0 : volume;
    synthRef.current?.setVolume(eff);
    if (audioElRef.current) {
      audioElRef.current.volume = eff;
      audioElRef.current.playbackRate = speed;
    }
    if (externalAudioElRef.current) {
      externalAudioElRef.current.volume = eff;
      externalAudioElRef.current.playbackRate = speed;
    }
  }, [volume, muted, speed]);

  const startPlayback = useCallback(
    async (note: VoiceNoteMeta & { blob?: Blob }, fromSeconds: number) => {
      if (isBgMusicPlaying) {
        onPauseBgMusic();
        setPausedBgNotice(true);
        window.setTimeout(() => setPausedBgNotice(false), 4500);
      }

      synthRef.current?.stop();
      if (audioElRef.current) audioElRef.current.pause();
      if (externalAudioElRef.current) externalAudioElRef.current.pause();

      if (note.sourceType === 'preset' && note.presetKey) {
        activeHtmlModeRef.current = null;
        const synth = ensureSynth();
        setDuration(note.duration);
        setCurrentTime(fromSeconds);
        setIsPlaying(true);
        synth.play(
          note.presetKey,
          fromSeconds,
          (cur, dur) => {
            setCurrentTime(cur);
            setDuration(dur);
          },
          () => {
            setIsPlaying(false);
            setCurrentTime(0);
          }
        );
        setActiveAnalyser(synth.getAnalyser());
        return;
      }

      const inlineSource: Blob | string | null = note.blob ?? (note.audioDataUrl || null);
      if (inlineSource) {
        const el = ensureHtmlAudio(inlineSource, true);
        if (mediaCtxRef.current?.state === 'suspended') {
          void mediaCtxRef.current.resume().catch(() => {});
        }
        el.currentTime = Math.max(0, Math.min(note.duration || 3600, fromSeconds));
        setActiveAnalyser(mediaAnalyserRef.current);
        try {
          await el.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
        return;
      }

      if (note.audioUrl) {
        const isSameOrigin = note.audioUrl.startsWith('/');
        const el = ensureHtmlAudio(note.audioUrl, isSameOrigin);
        if (isSameOrigin && mediaCtxRef.current?.state === 'suspended') {
          void mediaCtxRef.current.resume().catch(() => {});
        }
        const safeTime = Math.max(0, Math.min(note.duration || 3600, fromSeconds));
        if (el.readyState >= 1) {
          el.currentTime = safeTime;
        } else if (safeTime > 0) {
          const onMeta = () => {
            el.currentTime = safeTime;
            el.removeEventListener('loadedmetadata', onMeta);
          };
          el.addEventListener('loadedmetadata', onMeta);
        }
        setActiveAnalyser(isSameOrigin ? mediaAnalyserRef.current : null);
        try {
          await el.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isBgMusicPlaying, onPauseBgMusic, volume, muted, speed]
  );

  const handleTogglePlay = () => {
    if (!activeNote) return;
    if (isPlaying) {
      stopAllPlayback();
      return;
    }
    const startAt = currentTime >= duration - 0.15 ? 0 : currentTime;
    void startPlayback(activeNote, startAt);
  };

  const handleSelectNote = (note: VoiceNoteMeta & { blob?: Blob }, autoPlay = true) => {
    if (activeNote?.id === note.id && autoPlay) {
      handleTogglePlay();
      return;
    }
    stopAllPlayback();
    setActiveId(note.id);
    setCurrentTime(0);
    setDuration(note.duration);
    if (autoPlay) {
      void startPlayback(note, 0);
    }
  };

  const handleSeek = useCallback(
    (ratio: number) => {
      if (!activeNote) return;
      const target = ratio * (duration || activeNote.duration);
      setCurrentTime(target);
      if (activeNote.sourceType === 'preset' && activeNote.presetKey) {
        if (isPlaying) {
          void startPlayback(activeNote, target);
        }
      } else if (activeHtmlModeRef.current === 'external' && externalAudioElRef.current) {
        externalAudioElRef.current.currentTime = target;
      } else if (audioElRef.current) {
        audioElRef.current.currentTime = target;
      }
    },
    [activeNote, duration, isPlaying, startPlayback]
  );

  const handleStep = (dir: -1 | 1) => {
    const list = filteredNotes.length > 0 ? filteredNotes : allNotes;
    if (list.length === 0) return;
    const idx = Math.max(
      0,
      list.findIndex((n) => n.id === activeNote?.id)
    );
    const nextIdx = (idx + dir + list.length) % list.length;
    handleSelectNote(list[nextIdx], isPlaying);
  };



  const progressRatio = activeNote && duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;

  return (
    <section
      id="voice-notes"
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
            'radial-gradient(ellipse at center, rgba(6,6,18,0.64) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.22em] text-[#f6dca6] font-mono-tabular text-shadow-soft">
          Audio Keepsakes
        </p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,3.9rem)] leading-[1.1] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          Voice Notes for Your Heart
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#f0e4eb] leading-relaxed text-shadow-soft">
          Press play on quiet audio memories with live waveforms, saved just for you.
        </p>
      </motion.div>

      <div className="w-full max-w-6xl space-y-6">
        {/* Mood Filter Bar */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div
            role="tablist"
            aria-label="Filter voice notes by mood"
            className="flex flex-nowrap sm:flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0e0f24]/90 border border-white/10 max-w-full overflow-x-auto no-scrollbar"
          >
            {MOOD_FILTERS.map((m) => {
              const active = moodFilter === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMoodFilter(m)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] ${
                    active
                      ? 'bg-[#2a224a] text-[#fff9f6] border border-[#f6dca6]/35'
                      : 'text-[#d8c9d4] hover:text-[#fff9f6] border border-transparent'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Feedback Messages */}
        <AnimatePresence>
          {pausedBgNotice && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="text-xs text-center text-[#e8dce3]"
            >
              Paused background music so you can hear this voice memory clearly.
            </motion.p>
          )}
        </AnimatePresence>

        {/* Main 2-Column Stage: Featured Waveform Player + Memory Shelf */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.22fr_0.82fr] gap-5 sm:gap-6 items-stretch">
          {/* Left: Featured Audio Player */}
          <div className="min-w-0 glass-panel rounded-3xl p-5 sm:p-9 flex flex-col justify-between">
            {activeNote ? (
              <>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#d6c8d3]">
                    <span>{activeNote.mood}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeNote.speaker}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeNote.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeNote.sourceType === 'recorded'
                        ? 'Recorded voice'
                        : activeNote.sourceType === 'uploaded'
                          ? 'Uploaded audio'
                          : 'Melody memory'}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-[2.6rem] leading-[1.12] text-[#fff9f6] mt-3 [text-wrap:balance]">
                    {activeNote.title}
                  </h3>

                  <p className="mt-4 text-sm sm:text-base text-[#ebd9e3] leading-relaxed max-w-[58ch]">
                    &ldquo;{activeNote.note}&rdquo;
                  </p>
                </div>

                {/* Live Interactive Waveform Canvas */}
                <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
                  <WaveformCanvas
                    peaks={activeNote.waveform}
                    progress={progressRatio}
                    isPlaying={isPlaying}
                    reducedMotion={reducedMotion}
                    analyser={activeAnalyser}
                    onSeek={handleSeek}
                  />

                  <div className="flex items-center justify-between text-xs font-mono-tabular text-[#d9cbd6]">
                    <span>{formatAudioTime(currentTime)}</span>
                    <span>{formatAudioTime(duration || activeNote.duration)}</span>
                  </div>

                  {/* Transport Controls */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 sm:gap-4 pt-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleStep(-1)}
                        aria-label="Previous voice note"
                        className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
                        className="glass-btn-primary w-14 h-14 rounded-full inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStep(1)}
                        aria-label="Next voice note"
                        className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void startPlayback(activeNote, 0)}
                        aria-label="Replay from start"
                        className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      {activeNote.sourceType !== 'preset' && (
                        <button
                          type="button"
                          onClick={() =>
                            setSpeed((prev) => {
                              const idx = SPEED_OPTIONS.indexOf(prev);
                              return SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
                            })
                          }
                          aria-label="Playback speed"
                          className="glass-btn-secondary px-3 py-1.5 rounded-full text-xs font-mono-tabular whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {speed}x
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setMuted((m) => !m)}
                        aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                        className="text-[#e3d7df] hover:text-[#f6dca6] p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] rounded-full"
                      >
                        {muted || volume === 0 ? (
                          <VolumeX className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>

                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={muted ? 0 : volume}
                        onChange={(e) => {
                          setMuted(false);
                          setVolume(parseFloat(e.target.value));
                        }}
                        aria-label="Voice note volume"
                        className="w-20 sm:w-24 accent-[#f0b6ad] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-16 text-center space-y-2">
                <p className="font-display text-3xl text-[#fff9f6]">No voice memories yet</p>
                <p className="text-sm text-[#d6c8d3]">
                  New audio keepsakes will appear right here once added.
                </p>
              </div>
            )}
          </div>

          {/* Right: Memory Shelf */}
          <div className="min-w-0 glass-panel rounded-3xl p-5 sm:p-7 flex flex-col">
            <div className="flex items-baseline justify-between pb-4 border-b border-white/10">
              <h3 className="font-display text-2xl text-[#fff9f6]">Memory Shelf</h3>
              <span className="text-xs font-mono-tabular text-[#d3c5d0]">
                {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            <div className="divide-y divide-white/10 mt-1 flex-1 overflow-y-auto max-h-[430px] pr-1">
              {filteredNotes.length > 0 ? (
                filteredNotes.map((item) => {
                  const isActive = activeNote?.id === item.id;
                  const itemPlaying = isActive && isPlaying;
                  const miniBars = item.waveform.filter((_, i) => i % 3 === 0).slice(0, 20);

                  return (
                    <div
                      key={item.id}
                      className={`group py-4 flex items-center gap-3 transition-colors ${
                        isActive ? 'text-[#fff9f6]' : 'text-[#e3d7df]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectNote(item, true)}
                        aria-label={itemPlaying ? `Pause ${item.title}` : `Play ${item.title}`}
                        className={`w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] ${
                          isActive
                            ? 'bg-gradient-to-br from-[#d88394] to-[#7f57a8] text-white'
                            : 'bg-[#171636] text-[#f0b6ad] hover:bg-[#242152]'
                        }`}
                      >
                        {itemPlaying ? (
                          <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectNote(item, false)}
                        className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] rounded"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className={`text-sm font-medium truncate ${
                              isActive ? 'text-[#f6dca6]' : 'text-[#fff9f6] group-hover:text-[#fad7de]'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="text-xs font-mono-tabular text-[#cbbdc8] shrink-0">
                            {formatAudioTime(item.duration)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-[#cbbdc8] mt-0.5 truncate">
                          <span>{item.speaker}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.mood}</span>
                        </div>

                        {/* Compact Static Mini-Waveform */}
                        <div className="flex items-center gap-[2.5px] h-4 mt-2" aria-hidden="true">
                          {miniBars.map((p, idx) => {
                            const barRatio = idx / Math.max(1, miniBars.length - 1);
                            const lit = isActive && barRatio <= progressRatio;
                            return (
                              <span
                                key={idx}
                                className={`flex-1 rounded-full transition-colors ${
                                  lit
                                    ? 'bg-[#f6dca6]'
                                    : isActive
                                      ? 'bg-[#f0b6ad]/50'
                                      : 'bg-white/20'
                                }`}
                                style={{ height: `${Math.max(22, p * 100)}%` }}
                              />
                            );
                          })}
                        </div>
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="py-10 text-center space-y-2">
                  <p className="text-sm text-[#e3d7df]">No {moodFilter.toLowerCase()} voice notes here yet.</p>
                  <button
                    type="button"
                    onClick={() => setMoodFilter('All')}
                    className="text-xs text-[#f6dca6] hover:underline cursor-pointer"
                  >
                    Show all memories
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
