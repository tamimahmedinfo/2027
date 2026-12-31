import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface LiveTypingLetterProps {
  fullText: string;
  partnerOne: string;
  partnerTwo: string;
}

export function LiveTypingLetter({ fullText, partnerOne, partnerTwo }: LiveTypingLetterProps) {
  const [shownCount, setShownCount] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');

  useEffect(() => {
    setShownCount(0);
    setPlaying(true);
  }, [fullText]);

  useEffect(() => {
    if (!playing) return;
    if (shownCount >= fullText.length) {
      setPlaying(false);
      return;
    }
    const ch = fullText[shownCount];
    const baseDelay = speed === 'slow' ? 68 : speed === 'fast' ? 18 : 38;
    const pauseExtra =
      ch === '.' || ch === '!' || ch === '?' ? 220 : ch === '\n' ? 280 : ch === ',' ? 110 : 0;
    const timer = window.setTimeout(() => {
      setShownCount((c) => Math.min(fullText.length, c + 1));
    }, baseDelay + pauseExtra);
    return () => window.clearTimeout(timer);
  }, [playing, shownCount, fullText, speed]);

  const handleRestart = () => {
    setShownCount(0);
    setPlaying(true);
  };

  const isDone = shownCount >= fullText.length;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="text-center">
        <h3 className="font-display text-3xl text-[#fff9f6]">Live Typing Love Letter</h3>
        <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
          Watch your letter appear live, character by character—as if I am sitting right here
          writing it to you right now.
        </p>
      </div>

      {/* Live Writer Terminal Window */}
      <div className="rounded-2xl border border-[#f0b6ad]/35 bg-[#090a19] overflow-hidden shadow-[0_24px_65px_-16px_rgba(0,0,0,0.85)]">
        {/* Window Top Bar */}
        <div className="px-4 py-3 border-b border-white/10 bg-[#11122b] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f08ca3] shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#f6dca6] shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#9dd6c8] shrink-0" />
            <span className="ml-1.5 sm:ml-2 text-xs font-mono-tabular text-[#d6c8d2] truncate max-w-[165px] sm:max-w-none">
              {partnerOne.toLowerCase()}_to_{partnerTwo.toLowerCase()}.love
            </span>
          </div>
          <span className="text-[11px] font-mono-tabular text-[#f6dca6]">
            {isDone ? 'Finished with love' : playing ? 'typing live...' : 'paused'}
          </span>
        </div>

        {/* Letter Body */}
        <div className="p-4 sm:p-8 min-h-[220px] sm:min-h-[260px] text-left">
          <p className="whitespace-pre-wrap font-display text-xl sm:text-2xl leading-relaxed text-[#fff8f4]">
            {fullText.slice(0, shownCount)}
            <span
              className={`inline-block w-[2px] h-[1.1em] ml-0.5 align-middle bg-[#f6dca6] ${
                isDone ? 'opacity-40' : 'animate-pulse'
              }`}
            />
          </p>
        </div>

        {/* Controls Footer */}
        <div className="px-4 py-3 border-t border-white/10 bg-[#0d0e22] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isDone) handleRestart();
                else setPlaying((p) => !p);
              }}
              className="glass-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            >
              {playing && !isDone ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isDone ? 'Watch Again' : playing ? 'Pause' : 'Resume'}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="glass-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Replay</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {(['slow', 'normal', 'fast'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono-tabular capitalize cursor-pointer border ${
                  speed === s
                    ? 'border-[#f6dca6]/65 bg-[#f6dca6]/20 text-[#fff8f4]'
                    : 'border-white/12 text-[#cbbcc9] hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
