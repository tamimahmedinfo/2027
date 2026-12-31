import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface ScratchSecret {
  tag: string;
  message: string;
  sub: string;
}

const SECRETS: ScratchSecret[] = [
  {
    tag: 'Secret Promise 01',
    message: 'I still smile every single time your name lights up my screen.',
    sub: 'And I hope I never stop feeling that little spark.',
  },
  {
    tag: 'Secret Promise 02',
    message: 'On your hardest days, you never have to be strong alone.',
    sub: 'My shoulder, my time, and my quietest patience are always yours.',
  },
  {
    tag: 'Secret Promise 03',
    message: 'You are my favourite person to share silence, laughter, and late-night thoughts with.',
    sub: 'Every ordinary moment becomes gold with you.',
  },
  {
    tag: 'Secret Promise 04',
    message: 'In 2027, I promise more tiny surprises, warmer hugs, and zero rushed goodbyes.',
    sub: 'One more reason to fall for you all over again.',
  },
  {
    tag: 'Secret Promise 05',
    message: 'If I could live every chapter of this life twice, I would still find you first.',
    sub: 'Always you. Always us.',
  },
];

interface ScratchSecretCardProps {
  onRevealBurst: () => void;
  customSecret?: {
    secretTitle: string;
    secretMessage: string;
  };
}

export function ScratchSecretCard({ onRevealBurst, customSecret }: ScratchSecretCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const revealedRef = useRef(false);

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [percent, setPercent] = useState(0);

  const allSecrets = customSecret?.secretMessage?.trim()
    ? [
        {
          tag: 'Secret Promise 01',
          message: customSecret.secretMessage,
          sub: customSecret.secretTitle || 'Hidden just for you',
        },
        ...SECRETS.slice(1),
      ]
    : SECRETS;

  const secret = allSecrets[index % allSecrets.length];

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';

    // Luxurious rose-gold metallic foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c78c96');
    grad.addColorStop(0.32, '#f2d49d');
    grad.addColorStop(0.6, '#d998a4');
    grad.addColorStop(0.85, '#f6dca6');
    grad.addColorStop(1, '#a97496');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer diagonal stripes
    ctx.fillStyle = 'rgba(255, 250, 245, 0.16)';
    for (let x = -h; x < w + h; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x - h + 12, h);
      ctx.lineTo(x - h, h);
      ctx.closePath();
      ctx.fill();
    }

    // Center prompt etched on foil
    ctx.fillStyle = '#2d1428';
    ctx.font = '600 25px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦ Scratch Here With Your Finger or Mouse ✦', w / 2, h / 2 - 12);
    ctx.font = '500 15px "DM Sans", sans-serif';
    ctx.fillText('A hidden promise awaits beneath the gold', w / 2, h / 2 + 22);
  }, []);

  useEffect(() => {
    revealedRef.current = false;
    setRevealed(false);
    setPercent(0);
    paintFoil();
  }, [index, paintFoil]);

  const measureProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clearCount = 0;
    const step = 32; // fast sampling
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * step) {
      total += 1;
      if (data[i] < 120) clearCount += 1;
    }
    const pct = Math.round((clearCount / Math.max(1, total)) * 100);
    setPercent(pct);
    if (pct >= 48) {
      revealedRef.current = true;
      setRevealed(true);
      onRevealBurst();
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    measureProgress();
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % SECRETS.length);
  };

  const handleRevealAll = () => {
    revealedRef.current = true;
    setRevealed(true);
    setPercent(100);
    onRevealBurst();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
          {secret.tag} · {index + 1} / {SECRETS.length}
        </p>
        <p className="text-xs text-[#e8dce3]">
          {revealed ? 'Unlocked!' : `Scratched: ${percent}%`}
        </p>
      </div>

      {/* Scratch Frame */}
      <div className="relative mx-auto w-full max-w-xl h-[190px] sm:h-[230px] rounded-2xl overflow-hidden border border-[#f6dca6]/45 bg-gradient-to-br from-[#231538] via-[#1a1332] to-[#2c162d] select-none shadow-[0_20px_50px_-18px_rgba(0,0,0,0.85)]">
        {/* Revealed Hidden Promise Underneath */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-8 text-center">
          <Sparkles className="w-5 h-5 text-[#f6dca6] mb-3" aria-hidden="true" />
          <p className="font-display italic text-2xl sm:text-3xl text-[#fff9f6] leading-snug">
            &ldquo;{secret.message}&rdquo;
          </p>
          <p className="mt-2.5 text-xs sm:text-sm text-[#f3bfb6]">{secret.sub}</p>
        </div>

        {/* Foil Canvas Overlay */}
        <canvas
          ref={canvasRef}
          width={620}
          height={230}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`absolute inset-0 w-full h-full touch-none cursor-crosshair transition-opacity duration-700 ${
            revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {!revealed && (
          <button
            type="button"
            onClick={handleRevealAll}
            className="glass-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs text-[#f6dca6] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reveal Instantly</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          className="glass-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium tracking-[0.06em] uppercase cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Next Secret Card</span>
        </button>
      </div>
    </div>
  );
}
