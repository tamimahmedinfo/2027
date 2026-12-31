import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MonitorPlay, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { extractYouTubeId, romanticAudio } from '../audio/ambientAudio';

interface MusicPlayerProps {
  title: string;
  artist: string;
  customAudioUrl: string;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onVolumeChange: (v: number) => void;
}

export function MusicPlayer({
  title,
  artist,
  customAudioUrl,
  isPlaying,
  volume,
  onTogglePlay,
  onVolumeChange,
}: MusicPlayerProps) {
  const [expanded, setExpanded] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const ytHostRef = useRef<HTMLDivElement>(null);
  const isYouTube = Boolean(extractYouTubeId(customAudioUrl));

  // Keep the YouTube iframe host mounted at all times so background audio never stops
  useEffect(() => {
    romanticAudio.attachYouTubeContainer(ytHostRef.current);
    return () => romanticAudio.attachYouTubeContainer(null);
  }, []);

  return (
    <div
      data-ui-modal="true"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] sm:left-4 z-40 flex flex-col items-start gap-2 max-w-[calc(100vw-1.5rem)]"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {/* Persistent YouTube player host (visible when toggled, discreetly tucked otherwise) */}
      <div
        className={`rounded-2xl overflow-hidden border border-[#f0b6ad]/40 bg-[#070816] shadow-2xl transition-all duration-300 w-[min(220px,calc(100vw-2rem))] aspect-video ${
          isYouTube && showVideo
            ? 'opacity-100 scale-100 pointer-events-auto relative'
            : 'opacity-0 pointer-events-none fixed -left-[9999px] bottom-0'
        }`}
        aria-hidden={!showVideo}
      >
        <div ref={ytHostRef} className="w-full h-full" />
      </div>

      {/* Sleek Floating Pill Control */}
      <div
        className="flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full max-w-[calc(100vw-6.5rem)] sm:max-w-none"
        style={{
          background: 'rgba(9, 10, 26, 0.94)',
          border: '1px solid rgba(240, 182, 173, 0.36)',
          boxShadow: '0 14px 36px -12px rgba(0,0,0,0.88)',
        }}
      >
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="w-8 h-8 rounded-full inline-flex items-center justify-center bg-gradient-to-br from-[#d88394] to-[#7f57a8] text-[#fffaf7] hover:brightness-110 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>

        {/* Animated Equalizer Bars */}
        <div className="flex items-end gap-[3px] h-4 px-0.5" aria-hidden="true">
          <span
            className={`w-[2.5px] h-full rounded-full bg-[#f0b6ad] ${
              isPlaying ? 'eq-bar-a' : 'eq-bar-paused'
            }`}
          />
          <span
            className={`w-[2.5px] h-full rounded-full bg-[#f6dca6] ${
              isPlaying ? 'eq-bar-b' : 'eq-bar-paused'
            }`}
          />
          <span
            className={`w-[2.5px] h-full rounded-full bg-[#fad7de] ${
              isPlaying ? 'eq-bar-c' : 'eq-bar-paused'
            }`}
          />
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="hidden sm:flex flex-col text-left pr-1 cursor-pointer"
        >
          <span className="text-[11px] font-medium text-[#fff8f4] leading-tight whitespace-nowrap">
            {title}
          </span>
          <span className="text-[10px] text-[#dfd3dc] leading-tight whitespace-nowrap">
            {isPlaying ? `Playing · ${artist}` : artist}
          </span>
        </button>

        {/* Compact mobile volume toggle */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? 'Hide volume control' : 'Show volume control'}
          aria-expanded={expanded}
          className="sm:hidden w-7 h-7 rounded-full inline-flex items-center justify-center text-[#f6dca6] hover:bg-white/10 cursor-pointer shrink-0"
        >
          {volume === 0 ? (
            <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>

        {isYouTube && (
          <button
            type="button"
            onClick={() => setShowVideo((v) => !v)}
            aria-label={showVideo ? 'Hide mini player' : 'Show mini video player'}
            aria-pressed={showVideo}
            className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              showVideo
                ? 'bg-[#f0b6ad]/28 text-[#f6dca6]'
                : 'text-[#d9cbd5] hover:text-[#fff8f4] hover:bg-white/10'
            }`}
          >
            <MonitorPlay className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 overflow-hidden pl-1 pr-2 border-l border-white/16"
            >
              <button
                type="button"
                onClick={() => onVolumeChange(volume > 0 ? 0 : 0.65)}
                aria-label={volume === 0 ? 'Unmute' : 'Mute'}
                className="text-[#f6dca6] hover:text-white cursor-pointer"
              >
                {volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                aria-label="Music volume"
                className="w-16 accent-[#f0b6ad] cursor-pointer"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
