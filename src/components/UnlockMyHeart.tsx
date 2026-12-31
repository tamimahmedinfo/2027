import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Lock, LockOpen, Sparkles } from 'lucide-react';
import type { VaultData } from '../data/keepsakesStore';

interface UnlockMyHeartProps {
  vault: VaultData;
  partnerOne: string;
  partnerTwo: string;
  onBurst: (kind: 'hearts' | 'petals' | 'stars' | 'kisses') => void;
  onReleaseLantern: (hex: number) => void;
  onPlayChime: (freq?: number) => void;
}

export function UnlockMyHeart({
  vault,
  partnerOne,
  partnerTwo,
  onBurst,
  onReleaseLantern,
  onPlayChime,
}: UnlockMyHeartProps) {
  const [input, setInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim().toLowerCase();
    const target = vault.code.trim().toLowerCase();
    if (!cleaned) return;

    const accepted =
      cleaned === target ||
      (target === '2027' && ['love', 'forever', 'you', 'us'].includes(cleaned));

    if (accepted) {
      setUnlocked(true);
      setError('');
      onBurst('kisses');
      onReleaseLantern(0xf7a8b8);
      window.setTimeout(() => onReleaseLantern(0xf6dca6), 240);
      onPlayChime(880);
    } else {
      setError('Not quite right—check the tiny hint below and try again.');
      onPlayChime(330);
    }
  };

  return (
    <div className="max-w-xl mx-auto text-center space-y-6 py-2">
      <div>
        <h3 className="font-display text-3xl text-[#fff9f6]">Unlock My Heart</h3>
        <p className="text-xs sm:text-sm text-[#e3d7df] mt-1">
          Enter our special date or secret word to unlock a hidden treasure note kept just for you.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!unlocked ? (
          <motion.form
            key="vault-locked"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            onSubmit={handleUnlock}
            className="rounded-3xl border border-[#f0b6ad]/40 bg-gradient-to-br from-[#21183c] to-[#111026] p-5 sm:p-7 space-y-5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.8)]"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-[#f0b6ad]/18 border border-[#f6dca6]/45 flex items-center justify-center shadow-[0_0_32px_rgba(240,182,173,0.3)]">
              <Lock className="w-7 h-7 text-[#f6dca6]" />
            </div>

            <div className="space-y-2">
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setError('');
                }}
                placeholder="Enter secret date or word..."
                className="universe-input w-full rounded-xl px-4 py-3 text-center text-sm font-mono-tabular tracking-wider"
              />
              <p className="text-xs text-[#cbbcc9]">Hint: {vault.hint}</p>
              {error && <p className="text-xs text-rose-200">{error}</p>}
            </div>

            <button
              type="submit"
              className="glass-btn-primary inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-[0.06em] uppercase cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>Unlock Secret</span>
            </button>
          </motion.form>
        ) : (
          <motion.div
            key="vault-unlocked"
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-[#f6dca6]/65 bg-gradient-to-br from-[#2a1c3f] via-[#1c1638] to-[#2c1932] p-6 sm:p-8 space-y-4 shadow-[0_0_55px_rgba(246,220,166,0.28)]"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#f6dca6] to-[#e496aa] flex items-center justify-center text-[#281224]">
              <LockOpen className="w-7 h-7" />
            </div>
            <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#f6dca6] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Secret Chamber Unlocked</span>
            </p>
            <h4 className="font-display italic text-3xl sm:text-4xl text-[#fff9f6]">
              {vault.secretTitle}
            </h4>
            <p className="text-sm sm:text-base text-[#f7ecf0] leading-relaxed">
              &ldquo;{vault.secretMessage}&rdquo;
            </p>
            <p className="font-display text-xl text-[#f6dca6] pt-2">
              — Forever {partnerOne} &amp; {partnerTwo} ♥
            </p>
            <button
              type="button"
              onClick={() => {
                setUnlocked(false);
                setInput('');
              }}
              className="glass-btn-secondary px-4 py-1.5 rounded-full text-xs cursor-pointer"
            >
              Lock Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
