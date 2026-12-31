import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { CoupleQuizData } from '../data/keepsakesStore';
import type { BurstEvent } from './CelebrationBurst';

interface CoupleQuizSectionProps {
  quiz: CoupleQuizData;
  partnerOne: string;
  partnerTwo: string;
  onBurst: (kind: BurstEvent['kind']) => void;
  onPlayChime: (freq?: number) => void;
}

type QuizPhase = 'intro' | 'playing' | 'results';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function CoupleQuizSection({
  quiz,
  partnerOne,
  partnerTwo,
  onBurst,
  onPlayChime,
}: CoupleQuizSectionProps) {
  const questions = useMemo(
    () => (quiz.questions ?? []).filter((q) => q.question.trim().length > 0 && q.options.length >= 2),
    [quiz.questions]
  );

  const [phase, setPhase] = useState<QuizPhase>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [showReview, setShowReview] = useState(false);

  if (questions.length === 0) return null;

  const currentQ = questions[Math.min(currentIndex, questions.length - 1)];
  const currentChoice = selectedAnswers[currentQ.id];
  const answeredCurrent = currentChoice !== undefined;
  const isCurrentCorrect = answeredCurrent && currentChoice === currentQ.correctIndex;

  const score = questions.reduce(
    (acc, q) => (selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const percentage = Math.round((score / questions.length) * 100);

  const tier =
    percentage === 100
      ? {
          badge: 'Perfect Match',
          headline: `100% Soulmate Energy, ${partnerTwo}!`,
          accent: 'text-[#f6dca6]',
        }
      : percentage >= 75
        ? {
            badge: 'Heart Synced',
            headline: 'You Know My Heart So Well!',
            accent: 'text-[#fad7de]',
          }
        : percentage >= 50
          ? {
              badge: 'Sweet Start',
              headline: 'So Close — And Honestly Cute!',
              accent: 'text-[#f0b6ad]',
            }
          : {
              badge: 'Cute Rematch',
              headline: 'Perfect Excuse for More Late-Night Talks!',
              accent: 'text-[#d8b4fe]',
            };

  const handleStart = () => {
    setPhase('playing');
    setCurrentIndex(0);
    setSelectedAnswers({});
    setStreak(0);
    setBestStreak(0);
    setShowReview(false);
    onPlayChime(659.25);
  };

  const handlePickOption = (optionIdx: number) => {
    if (answeredCurrent) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
    if (optionIdx === currentQ.correctIndex) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((prev) => Math.max(prev, nextStreak));
      onBurst('hearts');
      onPlayChime(783.99);
    } else {
      setStreak(0);
      onPlayChime(440);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setPhase('results');
      onBurst(percentage >= 75 ? 'hearts' : 'stars');
      onPlayChime(880);
    } else {
      setCurrentIndex((prev) => prev + 1);
      onPlayChime(587.33);
    }
  };

  const progressRatio =
    phase === 'results'
      ? 100
      : Math.round(((currentIndex + (answeredCurrent ? 1 : 0)) / questions.length) * 100);

  return (
    <section
      id="couple-quiz"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-center"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl mx-auto text-center px-4 py-3 rounded-3xl mb-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft inline-flex items-center gap-2">
          <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Just For Fun</span>
        </p>
        <h2 className="font-display italic text-[clamp(2.2rem,5vw,3.9rem)] leading-[1.12] font-normal text-[#fff9f6] mt-3 [text-wrap:balance] text-shadow-hero">
          {quiz.title || 'How Well Do You Know Me?'}
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#e8dce3] leading-relaxed max-w-xl mx-auto text-shadow-soft">
          {quiz.subtitle}
        </p>
      </motion.div>

      {/* Quiz Card */}
      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {phase === 'intro' && (
            <motion.div
              key="quiz-intro"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-3xl p-6 sm:p-11 text-center space-y-6"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#f0b6ad]/28 to-[#7d62be]/28 border border-[#f6dca6]/45 flex items-center justify-center shadow-[0_0_32px_rgba(246,220,166,0.22)]">
                <Heart className="w-7 h-7 text-[#fad7de] fill-[#e895a6]" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <p className="font-display italic text-2xl sm:text-3xl text-[#fff9f6]">
                  Ready to play, {partnerTwo}?
                </p>
                <p className="text-xs sm:text-sm text-[#d8cbd5] font-mono-tabular">
                  {questions.length} sweet questions · instant notes from {partnerOne}
                </p>
              </div>
              <button
                type="button"
                onClick={handleStart}
                className="glass-btn-primary inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-sm font-medium tracking-[0.08em] uppercase cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Start the Quiz</span>
              </button>
            </motion.div>
          )}

          {phase === 'playing' && (
            <motion.div
              key={`quiz-q-${currentQ.id}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-3xl p-5 sm:p-9 space-y-5 sm:space-y-6"
            >
              {/* Progress & Stats Row */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
                  <span className="text-[#f6dca6]">
                    Question {currentIndex + 1} / {questions.length}
                  </span>
                  <div className="flex items-center gap-3 text-[#e8dce3]">
                    <span>Score: {score}</span>
                    {streak >= 2 && (
                      <span className="text-[#fad7de] inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        {streak} streak
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#f0b6ad] via-[#f6dca6] to-[#d8b4fe] transition-all duration-500"
                    style={{ width: `${progressRatio}%` }}
                  />
                </div>
              </div>

              {/* Question */}
              <h3 className="font-display italic text-2xl sm:text-3xl text-[#fff9f6] leading-snug">
                {currentQ.question}
              </h3>

              {/* Options */}
              <div className="grid grid-cols-1 gap-3">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = currentChoice === idx;
                  const isCorrect = idx === currentQ.correctIndex;

                  let cardStyle =
                    'border-white/15 bg-[#11122a]/85 text-[#fff6f2] hover:border-[#f6dca6]/55 hover:bg-[#1a183b]';
                  if (answeredCurrent) {
                    if (isCorrect) {
                      cardStyle =
                        'border-emerald-300/70 bg-emerald-500/18 text-emerald-50 shadow-[0_0_24px_-8px_rgba(110,231,183,0.45)]';
                    } else if (isSelected && !isCorrect) {
                      cardStyle = 'border-rose-300/65 bg-rose-500/16 text-rose-50';
                    } else {
                      cardStyle = 'border-white/8 bg-[#0c0d20]/60 text-[#bfb2be] opacity-75';
                    }
                  }

                  return (
                    <button
                      key={`${currentQ.id}-opt-${idx}`}
                      type="button"
                      disabled={answeredCurrent}
                      onClick={() => handlePickOption(idx)}
                      className={`w-full text-left rounded-2xl border px-4 py-3.5 transition-all flex items-center justify-between gap-3 ${
                        answeredCurrent ? 'cursor-default' : 'cursor-pointer'
                      } ${cardStyle}`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded-full border border-current/35 flex items-center justify-center font-mono-tabular text-[11px] shrink-0">
                          {OPTION_LETTERS[idx] ?? idx + 1}
                        </span>
                        <span className="text-sm sm:text-[15px] leading-snug">{opt}</span>
                      </span>
                      {answeredCurrent && isCorrect && (
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-300 shrink-0" aria-hidden="true" />
                      )}
                      {answeredCurrent && isSelected && !isCorrect && (
                        <XCircle className="w-4.5 h-4.5 text-rose-300 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Sweet Feedback Note */}
              <AnimatePresence>
                {answeredCurrent && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-2 ${
                      isCurrentCorrect
                        ? 'border-emerald-300/40 bg-emerald-500/10'
                        : 'border-[#f0b6ad]/40 bg-[#231738]/75'
                    }`}
                  >
                    <p
                      className={`text-xs font-mono-tabular uppercase tracking-[0.16em] ${
                        isCurrentCorrect ? 'text-emerald-200' : 'text-[#fad7de]'
                      }`}
                    >
                      {isCurrentCorrect ? 'You nailed it!' : 'Aww, close one!'}
                    </p>
                    {currentQ.note && (
                      <p className="font-display italic text-xl text-[#fff9f6] leading-snug">
                        &ldquo;{currentQ.note}&rdquo;
                      </p>
                    )}
                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={handleNext}
                        className="glass-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium tracking-[0.06em] uppercase cursor-pointer"
                      >
                        <span>
                          {currentIndex + 1 >= questions.length
                            ? 'See My Result'
                            : 'Next Question'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {phase === 'results' && (
            <motion.div
              key="quiz-results"
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel rounded-3xl p-6 sm:p-10 text-center space-y-6"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#f6dca6]/30 to-[#e895a6]/30 border border-[#f6dca6]/55 flex items-center justify-center shadow-[0_0_36px_rgba(246,220,166,0.28)]">
                <Trophy className="w-7 h-7 text-[#f6dca6]" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <p className={`text-xs font-mono-tabular uppercase tracking-[0.22em] ${tier.accent}`}>
                  {tier.badge}
                </p>
                <p className="font-display text-5xl sm:text-6xl text-[#fffaf6]">
                  {score}
                  <span className="text-3xl text-[#d6c8d2]"> / {questions.length}</span>
                </p>
                <h3 className="font-display italic text-2xl sm:text-3xl text-[#fff9f6]">
                  {tier.headline}
                </h3>
                <p className="text-xs font-mono-tabular text-[#c9bac7]">
                  {percentage}% match · Best streak: {bestStreak}
                </p>
              </div>

              {quiz.completionMessage && (
                <div className="rounded-2xl border border-[#f6dca6]/30 bg-[#14132e]/85 p-5 max-w-lg mx-auto">
                  <p className="font-display italic text-xl sm:text-2xl text-[#fff8f4] leading-snug">
                    &ldquo;{quiz.completionMessage}&rdquo;
                  </p>
                  <p className="mt-2 text-xs font-mono-tabular text-[#f6dca6]">
                    — {partnerOne}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleStart}
                  className="glass-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-medium tracking-[0.08em] uppercase cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReview((prev) => !prev)}
                  className="glass-btn-secondary inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs text-[#f6dca6] cursor-pointer"
                >
                  <span>{showReview ? 'Hide Answers' : 'Review Answers'}</span>
                </button>
              </div>

              <AnimatePresence>
                {showReview && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden text-left pt-2"
                  >
                    <div className="space-y-3 pt-3 border-t border-white/12">
                      {questions.map((q, idx) => {
                        const picked = selectedAnswers[q.id];
                        const right = picked === q.correctIndex;
                        return (
                          <div
                            key={`rev-${q.id}`}
                            className="rounded-2xl border border-white/12 bg-[#0c0d20]/80 p-4 space-y-1.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium text-[#fff8f4]">
                                {idx + 1}. {q.question}
                              </p>
                              {right ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" aria-hidden="true" />
                              )}
                            </div>
                            <p className="text-xs text-[#d6c8d2]">
                              Your pick:{' '}
                              <span className={right ? 'text-emerald-200' : 'text-rose-200'}>
                                {picked !== undefined ? q.options[picked] : '—'}
                              </span>
                            </p>
                            {!right && (
                              <p className="text-xs text-emerald-200">
                                Sweet truth: {q.options[q.correctIndex]}
                              </p>
                            )}
                            {q.note && (
                              <p className="text-xs italic text-[#f6dca6]/90 pt-0.5">{q.note}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
