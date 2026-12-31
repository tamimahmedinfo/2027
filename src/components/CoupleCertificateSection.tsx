import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Download, Eraser, Heart, PenTool, Printer, Type } from 'lucide-react';
import type { CoupleCertificateData } from '../data/keepsakesStore';
import type { BurstEvent } from './CelebrationBurst';

interface CoupleCertificateSectionProps {
  certificate: CoupleCertificateData;
  partnerOne: string;
  partnerTwo: string;
  onBurst: (kind: BurstEvent['kind']) => void;
  onPlayChime: (freq?: number) => void;
}

type CertificateTheme = 'midnight' | 'ivory';
type SignMode = 'type' | 'draw';

interface SignaturePadProps {
  label: string;
  inkColor: string;
  dataUrl: string | null;
  onChange: (nextUrl: string | null) => void;
}

function SignaturePad({ label, inkColor, dataUrl, onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const hasStrokeRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasStrokeRef.current = false;
    if (dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        hasStrokeRef.current = true;
      };
      img.src = dataUrl;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    hasStrokeRef.current = true;
  };

  const handleUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange(hasStrokeRef.current ? canvas.toDataURL('image/png') : null);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasStrokeRef.current = false;
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <div className="relative rounded-xl border border-[#f0b6ad]/40 bg-[#fffcf5] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={560}
          height={180}
          aria-label={`Draw ${label}`}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="w-full h-24 touch-none cursor-crosshair block"
        />
        {!dataUrl && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#8f7982]">
            Draw signature with finger or mouse
          </span>
        )}
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 text-[11px] text-[#d6c8d2] hover:text-[#f6dca6] cursor-pointer"
        >
          <Eraser className="w-3 h-3" aria-hidden="true" />
          <span>Clear Pad</span>
        </button>
      </div>
    </div>
  );
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function CoupleCertificateSection({
  certificate,
  partnerOne,
  partnerTwo,
  onBurst,
  onPlayChime,
}: CoupleCertificateSectionProps) {
  const [theme, setTheme] = useState<CertificateTheme>('ivory');
  const [modeOne, setModeOne] = useState<SignMode>('type');
  const [modeTwo, setModeTwo] = useState<SignMode>('type');
  const [sigOneText, setSigOneText] = useState(certificate.partnerOneSignature || partnerOne);
  const [sigTwoText, setSigTwoText] = useState(certificate.partnerTwoSignature || partnerTwo);
  const [sigOneDraw, setSigOneDraw] = useState<string | null>(null);
  const [sigTwoDraw, setSigTwoDraw] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setSigOneText(certificate.partnerOneSignature || partnerOne);
  }, [certificate.partnerOneSignature, partnerOne]);

  useEffect(() => {
    setSigTwoText(certificate.partnerTwoSignature || partnerTwo);
  }, [certificate.partnerTwoSignature, partnerTwo]);

  const isIvory = theme === 'ivory';

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const W = 1800;
      const H = 1240;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      if (isIvory) {
        const bg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1080);
        bg.addColorStop(0, '#fffdf7');
        bg.addColorStop(1, '#f4ead8');
        ctx.fillStyle = bg;
      } else {
        const bg = ctx.createRadialGradient(W / 2, H * 0.35, 100, W / 2, H / 2, 1100);
        bg.addColorStop(0, '#1e193d');
        bg.addColorStop(1, '#070817');
        ctx.fillStyle = bg;
      }
      ctx.fillRect(0, 0, W, H);

      const gold = isIvory ? '#a97b42' : '#f6dca6';
      const rose = isIvory ? '#b86878' : '#f0b6ad';
      const ink = isIvory ? '#2b1e28' : '#fff9f5';
      const muted = isIvory ? '#6c5660' : '#d8c9d4';

      // Ornate double border
      ctx.strokeStyle = gold;
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, W - 96, H - 96);
      ctx.strokeStyle = isIvory ? 'rgba(169,123,66,0.45)' : 'rgba(246,220,166,0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, W - 144, H - 144);

      // Corner ornaments
      const corners: [number, number][] = [
        [96, 96],
        [W - 96, 96],
        [96, H - 96],
        [W - 96, H - 96],
      ];
      ctx.fillStyle = gold;
      for (const [cx, cy] of corners) {
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Badge
      ctx.textAlign = 'center';
      ctx.fillStyle = rose;
      ctx.font = '600 22px "DM Sans", sans-serif';
      ctx.fillText((certificate.badge || 'Official Keepsake · 2027').toUpperCase(), W / 2, 168);

      // Title
      ctx.fillStyle = ink;
      ctx.font = 'italic 84px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(certificate.title || 'Official Certificate of Love', W / 2, 278);

      // Decorative rule
      ctx.strokeStyle = gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 220, 316);
      ctx.lineTo(W / 2 + 220, 316);
      ctx.stroke();

      // Subtitle
      ctx.fillStyle = muted;
      ctx.font = '400 28px "DM Sans", sans-serif';
      ctx.fillText(certificate.subtitle || 'This certifies with all our hearts that', W / 2, 385);

      // Couple names
      ctx.fillStyle = rose;
      ctx.font = 'italic 76px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(`${partnerOne}  &  ${partnerTwo}`, W / 2, 486);

      // Promise text wrapped cleanly
      ctx.fillStyle = ink;
      ctx.font = '400 32px "DM Sans", sans-serif';
      const lines = wrapCanvasText(ctx, certificate.promiseText || '', 1260).slice(0, 5);
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, 578 + idx * 50);
      });

      // Center Wax Seal
      const sealY = 936;
      const sealGrad = ctx.createRadialGradient(W / 2 - 14, sealY - 14, 12, W / 2, sealY, 82);
      sealGrad.addColorStop(0, '#eab0bc');
      sealGrad.addColorStop(1, '#9f4f66');
      ctx.fillStyle = sealGrad;
      ctx.beginPath();
      ctx.arc(W / 2, sealY, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f6dca6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, sealY, 64, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fffaf7';
      ctx.font = '600 20px "DM Sans", sans-serif';
      ctx.fillText('2027', W / 2, sealY - 6);
      ctx.font = 'italic 18px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(certificate.sealLabel || 'Sealed With Love', W / 2, sealY + 22);

      // Signatures
      const drawSigBlock = async (
        cx: number,
        mode: SignMode,
        textVal: string,
        drawVal: string | null,
        roleLabel: string
      ) => {
        if (mode === 'draw' && drawVal) {
          try {
            const img = await loadImg(drawVal);
            if (isIvory) {
              ctx.drawImage(img, cx - 200, 822, 400, 126);
            } else {
              const tmp = document.createElement('canvas');
              tmp.width = img.width || 560;
              tmp.height = img.height || 180;
              const tctx = tmp.getContext('2d');
              if (tctx) {
                tctx.drawImage(img, 0, 0);
                tctx.globalCompositeOperation = 'source-in';
                tctx.fillStyle = '#fff9f5';
                tctx.fillRect(0, 0, tmp.width, tmp.height);
                ctx.drawImage(tmp, cx - 200, 822, 400, 126);
              }
            }
          } catch {
            // Fall through silently
          }
        } else {
          ctx.fillStyle = ink;
          ctx.font = 'italic 58px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(textVal || '—', cx, 926);
        }
        ctx.strokeStyle = gold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 210, 954);
        ctx.lineTo(cx + 210, 954);
        ctx.stroke();
        ctx.fillStyle = muted;
        ctx.font = '500 20px "DM Sans", sans-serif';
        ctx.fillText(roleLabel.toUpperCase(), cx, 992);
      };

      await drawSigBlock(
        420,
        modeOne,
        sigOneText,
        sigOneDraw,
        certificate.partnerOneLabel || `${partnerOne}'s Signature`
      );
      await drawSigBlock(
        W - 420,
        modeTwo,
        sigTwoText,
        sigTwoDraw,
        certificate.partnerTwoLabel || `${partnerTwo}'s Signature`
      );

      // Footer metadata
      ctx.fillStyle = muted;
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`ISSUED: ${certificate.issuedDate || 'January 1, 2027'}`, 128, H - 104);
      ctx.textAlign = 'right';
      ctx.fillText(`NO. ${certificate.certificateNo || 'OUR-2027-FOREVER'}`, W - 128, H - 104);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `Official-Couple-Certificate-${partnerOne}-${partnerTwo}-2027.png`.replace(
        /\s+/g,
        '-'
      );
      a.click();
      onBurst('hearts');
      onPlayChime(880);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    onPlayChime(659.25);
    window.print();
  };

  return (
    <section
      id="couple-certificate"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      {/* Header (hidden when printing) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="no-print max-w-2xl mx-auto text-center px-4 py-3 rounded-3xl mb-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft inline-flex items-center gap-2">
          <Award className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Year Keepsake</span>
        </p>
        <h2 className="font-display italic text-[clamp(2.2rem,5vw,3.9rem)] leading-[1.12] font-normal text-[#fff9f6] mt-3 [text-wrap:balance] text-shadow-hero">
          Sign Our 2027 Certificate
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#e8dce3] leading-relaxed max-w-xl mx-auto text-shadow-soft">
          Add both of your signatures below, pick your favorite frame style, and print or save it as
          a keepsake for the year ahead.
        </p>
      </motion.div>

      {/* Theme Toggle & Actions (hidden when printing) */}
      <div className="no-print w-full max-w-4xl flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex rounded-full border border-white/15 bg-[#0e0f24]/90 p-1">
          <button
            type="button"
            onClick={() => setTheme('ivory')}
            className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
              isIvory ? 'bg-[#f4ead8] text-[#2b1e28] font-medium' : 'text-[#ded2db] hover:text-white'
            }`}
          >
            Ivory Heirloom
          </button>
          <button
            type="button"
            onClick={() => setTheme('midnight')}
            className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
              !isIvory
                ? 'bg-[#2a2252] text-[#f6dca6] font-medium'
                : 'text-[#ded2db] hover:text-white'
            }`}
          >
            Midnight Gold
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handlePrint}
            className="glass-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs text-[#fff8f4] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#f0b6ad]" aria-hidden="true" />
            <span>Print Certificate</span>
          </button>
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownloadPng()}
            className="glass-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full text-xs font-medium tracking-[0.06em] uppercase disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{downloading ? 'Preparing...' : 'Download PNG'}</span>
          </button>
        </div>
      </div>

      {/* Printable Ornate Official Certificate Card */}
      <div
        id="printable-certificate"
        className={`relative w-full max-w-4xl rounded-3xl p-3 sm:p-6 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)] transition-colors ${
          isIvory
            ? 'bg-gradient-to-br from-[#fffdf7] via-[#fbf4e6] to-[#f1e4cc] text-[#2b1e28]'
            : 'bg-gradient-to-br from-[#1b1638] via-[#0d0e26] to-[#060716] text-[#fff9f5]'
        }`}
      >
        <div
          className={`relative rounded-2xl border-2 px-4 sm:px-12 py-8 sm:py-14 text-center ${
            isIvory ? 'border-[#a97b42]/85' : 'border-[#f6dca6]/75'
          }`}
        >
          {/* Inner filigree border */}
          <div
            className={`pointer-events-none absolute inset-2.5 rounded-xl border ${
              isIvory ? 'border-[#a97b42]/40' : 'border-[#f6dca6]/35'
            }`}
            aria-hidden="true"
          />

          <p
            className={`relative text-[11px] font-mono-tabular uppercase tracking-[0.26em] ${
              isIvory ? 'text-[#a65a6b]' : 'text-[#f0b6ad]'
            }`}
          >
            {certificate.badge || 'Official Keepsake · New Year 2027'}
          </p>

          <h3 className="relative font-display italic text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.1] mt-3">
            {certificate.title || 'Official Certificate of Love'}
          </h3>

          <div
            className={`relative mx-auto my-5 h-[1px] w-44 ${
              isIvory ? 'bg-[#a97b42]/70' : 'bg-[#f6dca6]/65'
            }`}
          />

          <p
            className={`relative text-xs sm:text-sm tracking-[0.06em] ${
              isIvory ? 'text-[#6c5660]' : 'text-[#d8c9d4]'
            }`}
          >
            {certificate.subtitle || 'This certifies with all our hearts that'}
          </p>

          <p
            className={`relative font-display italic text-[clamp(2rem,4.5vw,3.3rem)] leading-tight mt-2 ${
              isIvory ? 'text-[#9e4f63]' : 'text-[#f6dca6]'
            }`}
          >
            {partnerOne} &amp; {partnerTwo}
          </p>

          <p
            className={`relative max-w-2xl mx-auto mt-5 text-sm sm:text-base leading-relaxed ${
              isIvory ? 'text-[#3a2a33]' : 'text-[#f3e9ef]'
            }`}
          >
            {certificate.promiseText}
          </p>

          {/* Signature Row & Wax Seal */}
          <div className="relative mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-8">
            {/* Partner One */}
            <div className="space-y-2">
              <div className="min-h-[64px] flex items-end justify-center">
                {modeOne === 'draw' && sigOneDraw ? (
                  <img
                    src={sigOneDraw}
                    alt={`${partnerOne} signature`}
                    className={`max-h-[64px] object-contain ${isIvory ? '' : 'invert brightness-200'}`}
                  />
                ) : (
                  <p className="font-display italic text-3xl sm:text-4xl leading-none">
                    {sigOneText || '—'}
                  </p>
                )}
              </div>
              <div
                className={`h-[1.5px] w-full ${isIvory ? 'bg-[#a97b42]/80' : 'bg-[#f6dca6]/70'}`}
              />
              <p
                className={`text-[10px] font-mono-tabular uppercase tracking-[0.18em] ${
                  isIvory ? 'text-[#6c5660]' : 'text-[#cfc0cc]'
                }`}
              >
                {certificate.partnerOneLabel || `${partnerOne}'s Signature`}
              </p>
            </div>

            {/* Wax Seal */}
            <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-[#eab0bc] via-[#c76a84] to-[#8f435a] border-2 border-[#f6dca6] shadow-[0_10px_28px_rgba(159,79,102,0.45)] flex flex-col items-center justify-center text-[#fffaf7] shrink-0">
              <Heart className="w-4 h-4 fill-current mb-0.5" aria-hidden="true" />
              <span className="font-mono-tabular text-[10px] tracking-[0.18em]">2027</span>
              <span className="font-display italic text-[11px] leading-tight px-2">
                {certificate.sealLabel || 'Sealed'}
              </span>
            </div>

            {/* Partner Two */}
            <div className="space-y-2">
              <div className="min-h-[64px] flex items-end justify-center">
                {modeTwo === 'draw' && sigTwoDraw ? (
                  <img
                    src={sigTwoDraw}
                    alt={`${partnerTwo} signature`}
                    className={`max-h-[64px] object-contain ${isIvory ? '' : 'invert brightness-200'}`}
                  />
                ) : (
                  <p className="font-display italic text-3xl sm:text-4xl leading-none">
                    {sigTwoText || '—'}
                  </p>
                )}
              </div>
              <div
                className={`h-[1.5px] w-full ${isIvory ? 'bg-[#a97b42]/80' : 'bg-[#f6dca6]/70'}`}
              />
              <p
                className={`text-[10px] font-mono-tabular uppercase tracking-[0.18em] ${
                  isIvory ? 'text-[#6c5660]' : 'text-[#cfc0cc]'
                }`}
              >
                {certificate.partnerTwoLabel || `${partnerTwo}'s Signature`}
              </p>
            </div>
          </div>

          {/* Serial & Issued Date */}
          <div
            className={`relative mt-10 pt-4 border-t flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono-tabular tracking-[0.14em] uppercase ${
              isIvory
                ? 'border-[#a97b42]/30 text-[#6c5660]'
                : 'border-[#f6dca6]/25 text-[#cfc0cc]'
            }`}
          >
            <span>Issued: {certificate.issuedDate || 'January 1, 2027'}</span>
            <span>No. {certificate.certificateNo || 'OUR-2027-FOREVER'}</span>
          </div>
        </div>
      </div>

      {/* Interactive Signature Controls (hidden when printing) */}
      <div className="no-print w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {/* Partner One Signer */}
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#f6dca6]">
              Sign as {partnerOne}
            </p>
            <div className="inline-flex rounded-full border border-white/15 bg-[#090a1c] p-0.5">
              <button
                type="button"
                onClick={() => setModeOne('type')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                  modeOne === 'type' ? 'bg-[#f0b6ad]/25 text-[#fffaf7]' : 'text-[#c9bac7]'
                }`}
              >
                <Type className="w-3 h-3" aria-hidden="true" />
                Type
              </button>
              <button
                type="button"
                onClick={() => setModeOne('draw')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                  modeOne === 'draw' ? 'bg-[#f0b6ad]/25 text-[#fffaf7]' : 'text-[#c9bac7]'
                }`}
              >
                <PenTool className="w-3 h-3" aria-hidden="true" />
                Draw
              </button>
            </div>
          </div>

          {modeOne === 'type' ? (
            <input
              type="text"
              maxLength={80}
              value={sigOneText}
              onChange={(e) => setSigOneText(e.target.value)}
              placeholder={`Type ${partnerOne}'s signature...`}
              className="universe-input w-full rounded-xl px-3.5 py-2.5 text-sm font-display italic text-xl"
            />
          ) : (
            <SignaturePad
              label={`${partnerOne} signature pad`}
              inkColor="#2b1e28"
              dataUrl={sigOneDraw}
              onChange={setSigOneDraw}
            />
          )}
        </div>

        {/* Partner Two Signer */}
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#fad7de]">
              Sign as {partnerTwo}
            </p>
            <div className="inline-flex rounded-full border border-white/15 bg-[#090a1c] p-0.5">
              <button
                type="button"
                onClick={() => setModeTwo('type')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                  modeTwo === 'type' ? 'bg-[#f0b6ad]/25 text-[#fffaf7]' : 'text-[#c9bac7]'
                }`}
              >
                <Type className="w-3 h-3" aria-hidden="true" />
                Type
              </button>
              <button
                type="button"
                onClick={() => setModeTwo('draw')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] cursor-pointer ${
                  modeTwo === 'draw' ? 'bg-[#f0b6ad]/25 text-[#fffaf7]' : 'text-[#c9bac7]'
                }`}
              >
                <PenTool className="w-3 h-3" aria-hidden="true" />
                Draw
              </button>
            </div>
          </div>

          {modeTwo === 'type' ? (
            <input
              type="text"
              maxLength={80}
              value={sigTwoText}
              onChange={(e) => setSigTwoText(e.target.value)}
              placeholder={`Type ${partnerTwo}'s signature...`}
              className="universe-input w-full rounded-xl px-3.5 py-2.5 text-sm font-display italic text-xl"
            />
          ) : (
            <SignaturePad
              label={`${partnerTwo} signature pad`}
              inkColor="#2b1e28"
              dataUrl={sigTwoDraw}
              onChange={setSigTwoDraw}
            />
          )}
        </div>
      </div>
    </section>
  );
}
