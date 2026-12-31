import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { LoveLetterContent } from '../config/universeConfig';

interface LetterSectionProps {
  letter: LoveLetterContent;
  onOpenEffect: () => void;
}

export function LetterSection({ letter, onOpenEffect }: LetterSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 12, y: px * 14 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const handleOpen = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) onOpenEffect();
  };

  return (
    <section
      id="letter"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-xl mx-auto mb-14 px-4 py-3 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.6) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          Sealed for 2027
        </p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.1] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          {letter.heading}
        </h2>
        <p className="mt-3 text-sm text-[#ebe0e7] text-shadow-soft">
          {isOpen
            ? 'Read slowly, written just for you.'
            : 'Click the glowing heart seal to break open the envelope.'}
        </p>
      </motion.div>

      {/* Interactive 3D Envelope with luminous rose-gold rim glow for clear visibility */}
      <div
        className={`perspective-1200 w-full max-w-[460px] flex flex-col items-center ${
          !isOpen ? 'envelope-float' : ''
        }`}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
      >
        <motion.div
          animate={{
            rotateX: isOpen ? 4 : tilt.x,
            rotateY: isOpen ? 0 : tilt.y,
          }}
          transition={{ type: 'spring', stiffness: 180, damping: 22 }}
          className="relative w-full aspect-[16/10] cursor-pointer select-none preserve-3d"
          onClick={!isOpen ? handleOpen : undefined}
          role="button"
          tabIndex={0}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Letter opened' : 'Open love letter envelope'}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !isOpen) {
              e.preventDefault();
              handleOpen();
            }
          }}
        >
          {/* Warm outer ambient halo separating the envelope cleanly from deep night */}
          <div
            className="absolute -inset-4 rounded-[2rem] pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(240,182,173,0.22) 0%, rgba(125,98,190,0.12) 48%, transparent 74%)',
            }}
            aria-hidden="true"
          />

          {/* Envelope back body */}
          <div
            className="absolute inset-0 rounded-2xl overflow-hidden"
            style={{
              background: 'linear-gradient(155deg, #4b336b 0%, #2c1e4a 100%)',
              border: '1.5px solid rgba(246, 220, 166, 0.56)',
              boxShadow: '0 32px 72px -18px rgba(0, 0, 0, 0.88)',
            }}
          />

          {/* Subtle golden paper edge peeking inside */}
          <motion.div
            animate={{ y: isOpen ? -38 : 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-6 top-4 bottom-6 rounded-xl bg-gradient-to-b from-[#fff7ee] to-[#f4e2cf] shadow-lg"
            aria-hidden="true"
          />

          {/* Left/Right & Bottom envelope folds with crisp champagne borders */}
          <svg
            viewBox="0 0 460 288"
            className="absolute inset-0 w-full h-full pointer-events-none rounded-2xl"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon points="0,0 230,152 0,288" fill="#3a2757" stroke="rgba(246,220,166,0.34)" strokeWidth="1.2" />
            <polygon points="460,0 230,152 460,288" fill="#33224e" stroke="rgba(246,220,166,0.34)" strokeWidth="1.2" />
            <polygon points="0,288 230,136 460,288" fill="#422d61" stroke="rgba(246,220,166,0.44)" strokeWidth="1.4" />
          </svg>

          {/* Animated Top Flap */}
          <motion.div
            animate={{ rotateX: isOpen ? -175 : 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top center', zIndex: isOpen ? 1 : 20 }}
            className="absolute inset-x-0 top-0 h-[58%] pointer-events-none"
          >
            <svg viewBox="0 0 460 168" className="w-full h-full" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#583c7c" />
                  <stop offset="100%" stopColor="#3c285a" />
                </linearGradient>
              </defs>
              <polygon
                points="0,0 460,0 230,162"
                fill="url(#flapGrad)"
                stroke="rgba(246,220,166,0.58)"
                strokeWidth="1.5"
              />
            </svg>
          </motion.div>

          {/* Glowing Heart Wax Seal */}
          <motion.div
            animate={{
              opacity: isOpen ? 0 : 1,
              scale: isOpen ? 0.4 : 1,
            }}
            transition={{ duration: 0.35 }}
            className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center w-14 h-14 rounded-full"
            style={{
              background: 'radial-gradient(circle at 35% 30%, #f8b2c2 0%, #c65379 65%, #842e50 100%)',
              boxShadow: '0 0 36px rgba(240, 160, 180, 0.78), inset 0 2px 4px rgba(255,244,246,0.55)',
              border: '1.5px solid rgba(255, 232, 222, 0.68)',
            }}
          >
            <Heart className="w-6 h-6 text-[#fff9f6] fill-[#fff9f6]" aria-hidden="true" />
          </motion.div>
        </motion.div>

        {/* Action controls beneath envelope */}
        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpen}
            className="glass-btn-primary px-6 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.06em] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6]"
          >
            {isOpen ? 'Fold Envelope' : 'Open Letter'}
          </button>
        </div>
      </div>

      {/* Unfolded Letter Paper Reveal with crisp dark ink contrast */}
      <AnimatePresence>
        {isOpen && (
          <motion.article
            key="opened-paper"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-10 w-full max-w-2xl rounded-2xl p-6 sm:p-12 text-[#23151d]"
            style={{
              background: 'linear-gradient(175deg, #fff8f0 0%, #f6e7d8 100%)',
              boxShadow:
                '0 34px 84px -20px rgba(0,0,0,0.88), inset 0 0 0 1px rgba(154, 106, 92, 0.35)',
            }}
          >
            <p className="font-display italic text-2xl sm:text-3xl font-medium text-[#6c2944]">
              {letter.salutation}
            </p>
            <div className="mt-6 space-y-4 font-display text-lg sm:text-[1.32rem] leading-[1.72] text-[#281821]">
              {letter.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="mt-8 pt-6 border-t border-[#8a5565]/28">
              <p className="font-display italic text-lg text-[#562f40]">{letter.closing}</p>
              <p className="font-display text-2xl sm:text-3xl font-medium text-[#712643] mt-1">
                {letter.signature}
              </p>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </section>
  );
}
