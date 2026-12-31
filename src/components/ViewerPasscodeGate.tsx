import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, HelpCircle, Lock, Sparkles } from 'lucide-react';
import type { SiteSettingsData } from '../data/keepsakesStore';
import type { UiStrings } from '../data/uiStrings';

interface ViewerPasscodeGateProps {
  wordmark: string;
  settings: SiteSettingsData;
  strings: UiStrings;
  onUnlock: () => void;
}

export function ViewerPasscodeGate({
  wordmark,
  settings,
  strings,
  onUnlock,
}: ViewerPasscodeGateProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = (settings.passcode || '').trim().toLowerCase();
    const entered = input.trim().toLowerCase();
    if (!expected || entered === expected) {
      setError(false);
      onUnlock();
      return;
    }
    setError(true);
    window.setTimeout(() => setError(false), 600);
  };

  return (
    <div
      data-ui-modal="true"
      className="fixed inset-0 z-[90] overflow-y-auto flex flex-col items-center justify-center p-4 sm:p-6 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 38%, rgba(28,18,52,0.88) 0%, rgba(5,5,16,0.97) 75%)',
      }}
    >
      <p className="font-display italic text-2xl text-[#fff8f4]/90 mb-8">{wordmark}</p>

      <motion.form
        onSubmit={handleSubmit}
        animate={error ? { x: [0, -10, 10, -7, 7, 0] } : { x: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel max-w-md w-full rounded-3xl p-6 sm:p-9 space-y-5 border-[#f6dca6]/35"
      >
        <div className="mx-auto w-14 h-14 rounded-full bg-gradient-to-br from-[#d88394]/35 to-[#7f57a8]/40 border border-[#f6dca6]/50 flex items-center justify-center shadow-[0_12px_32px_-8px_rgba(240,182,173,0.45)]">
          <Lock className="w-6 h-6 text-[#f6dca6]" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.22em] text-[#f6dca6]">
            {strings.lockBadge}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#fffaf7] leading-tight">
            {settings.passcodeTitle}
          </h1>
          <p className="text-sm text-[#dfd1dc] leading-relaxed">{settings.passcodeSubtitle}</p>
        </div>

        <div className="space-y-3 pt-1">
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={strings.lockPlaceholder}
            autoFocus
            className="universe-input w-full rounded-2xl px-4 py-3 text-center text-sm tracking-[0.14em]"
          />

          {error && (
            <p className="text-xs text-[#ffb0c0] flex items-center justify-center gap-1.5">
              <Heart className="w-3 h-3" aria-hidden="true" />
              <span>{strings.lockWrongMsg}</span>
            </p>
          )}

          <button
            type="submit"
            className="glass-btn-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-medium tracking-[0.12em] uppercase cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{strings.lockUnlockBtn}</span>
          </button>
        </div>

        {settings.passcodeHint && (
          <div className="pt-1">
            {showHint ? (
              <p className="text-xs text-[#f6dca6] italic">{settings.passcodeHint}</p>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1.5 text-xs text-[#cfc0cc] hover:text-[#f6dca6] transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{strings.lockHintBtn}</span>
              </button>
            )}
          </div>
        )}
      </motion.form>
    </div>
  );
}
