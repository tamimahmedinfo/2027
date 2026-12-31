import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Heart,
  Sparkles,
  Sunrise,
} from 'lucide-react';
import type {
  AnniversaryData,
  AnniversaryMilestone,
  AnniversaryMilestoneUnit,
} from '../data/keepsakesStore';
import type { UiLanguage } from '../data/uiStrings';
import type { BurstEvent } from './CelebrationBurst';

interface AnniversarySectionProps {
  anniversary: AnniversaryData;
  partnerOne: string;
  partnerTwo: string;
  language?: UiLanguage;
  onBurst: (kind: BurstEvent['kind']) => void;
  onPlayChime: (freq?: number) => void;
}

function parseLocalDate(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  if (!match) return new Date(2025, 3, 20, 0, 0, 0, 0);
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(y, m - 1, d, 0, 0, 0, 0);
  if (Number.isNaN(dt.getTime())) return new Date(2025, 3, 20, 0, 0, 0, 0);
  return dt;
}

function addMonthsClamped(base: Date, monthsToAdd: number): Date {
  const totalMonths = base.getFullYear() * 12 + base.getMonth() + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const maxDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  const targetDay = Math.min(base.getDate(), maxDay);
  return new Date(targetYear, targetMonth, targetDay, 0, 0, 0, 0);
}

function computeMilestoneDate(
  start: Date,
  unit: AnniversaryMilestoneUnit,
  count: number
): Date {
  if (unit === 'days') {
    return new Date(start.getFullYear(), start.getMonth(), start.getDate() + count, 0, 0, 0, 0);
  }
  if (unit === 'months') {
    return addMonthsClamped(start, count);
  }
  return addMonthsClamped(start, count * 12);
}

function formatNiceDate(d: Date): string {
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatSlashDate(d: Date): string {
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function ordinalSuffix(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function computeCalendarBreakdown(start: Date, end: Date) {
  const isFuture = end.getTime() < start.getTime();
  const from = isFuture ? end : start;
  const to = isFuture ? start : end;

  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();

  let hours = to.getHours() - from.getHours();
  let minutes = to.getMinutes() - from.getMinutes();
  let seconds = to.getSeconds() - from.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonthEnd = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
    days += prevMonthEnd;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const diffMs = Math.max(0, to.getTime() - from.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalHeartbeats = Math.floor((diffMs / 60000) * 72);

  return {
    isFuture,
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: Math.max(0, hours),
    minutes: Math.max(0, minutes),
    seconds: Math.max(0, seconds),
    totalMonthsLeft: Math.max(0, years * 12 + months),
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
    totalHeartbeats,
  };
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

interface ComputedMilestone extends AnniversaryMilestone {
  targetDate: Date;
  status: 'reached' | 'today' | 'upcoming';
  daysDiff: number;
  progressPct: number;
}

export function AnniversarySection({
  anniversary,
  partnerOne,
  partnerTwo,
  language = 'en',
  onBurst,
  onPlayChime,
}: AnniversarySectionProps) {
  const isBn = language === 'bn';
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const startDate = useMemo(() => parseLocalDate(anniversary.startDate), [anniversary.startDate]);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const todayStart = useMemo(() => startOfDay(now), [now]);

  const elapsed = useMemo(() => computeCalendarBreakdown(startDate, now), [startDate, now]);

  const {
    isYearlyToday,
    isMonthlyToday,
    nextYearly,
    nextMonthly,
    yearsCompleted,
    monthsCompleted,
    lastYearlyDate,
    lastMonthlyDate,
    completedYearlyList,
  } = useMemo(() => {
    const startDay = startOfDay(startDate);
    const msPerDay = 1000 * 60 * 60 * 24;

    if (now.getTime() < startDay.getTime()) {
      const countdown = computeCalendarBreakdown(now, startDay);
      return {
        isYearlyToday: false,
        isMonthlyToday: false,
        nextYearly: {
          date: startDay,
          ordinal: isBn ? 'শুরুর দিন' : 'Start Day',
          daysLeft: countdown.totalDays,
          countdown,
          progressPct: 0,
        },
        nextMonthly: {
          date: startDay,
          ordinal: isBn ? 'প্রথম মাস' : 'First Month',
          daysLeft: countdown.totalDays,
          countdown,
          progressPct: 0,
        },
        yearsCompleted: 0,
        monthsCompleted: 0,
        lastYearlyDate: null as Date | null,
        lastMonthlyDate: null as Date | null,
        completedYearlyList: [] as { year: number; date: Date }[],
      };
    }

    let yr = todayStart.getFullYear() - startDay.getFullYear();
    let annivThisYear = addMonthsClamped(startDay, yr * 12);
    if (annivThisYear.getTime() > todayStart.getTime()) {
      yr -= 1;
      annivThisYear = addMonthsClamped(startDay, yr * 12);
    }
    const yearlyToday = yr >= 1 && annivThisYear.getTime() === todayStart.getTime();
    const nextAnnivDate = addMonthsClamped(startDay, (yr + 1) * 12);
    const yearlySpanMs = Math.max(msPerDay, nextAnnivDate.getTime() - annivThisYear.getTime());
    const yearlyProgPct = yearlyToday
      ? 100
      : Math.min(
          99,
          Math.max(0, Math.round(((now.getTime() - annivThisYear.getTime()) / yearlySpanMs) * 100))
        );
    const nextYearlyCountdown = computeCalendarBreakdown(now, yearlyToday ? now : nextAnnivDate);

    let mo =
      (todayStart.getFullYear() - startDay.getFullYear()) * 12 +
      (todayStart.getMonth() - startDay.getMonth());
    let monthAnniv = addMonthsClamped(startDay, mo);
    if (monthAnniv.getTime() > todayStart.getTime()) {
      mo -= 1;
      monthAnniv = addMonthsClamped(startDay, mo);
    }
    const monthlyToday = !yearlyToday && mo >= 1 && monthAnniv.getTime() === todayStart.getTime();
    const nextMonthDate = addMonthsClamped(startDay, mo + 1);
    const monthlySpanMs = Math.max(msPerDay, nextMonthDate.getTime() - monthAnniv.getTime());
    const monthlyProgPct = monthlyToday
      ? 100
      : Math.min(
          99,
          Math.max(0, Math.round(((now.getTime() - monthAnniv.getTime()) / monthlySpanMs) * 100))
        );
    const nextMonthlyCountdown = computeCalendarBreakdown(now, monthlyToday ? now : nextMonthDate);

    const completedList: { year: number; date: Date }[] = [];
    for (let i = 1; i <= yr; i++) {
      completedList.push({ year: i, date: addMonthsClamped(startDay, i * 12) });
    }

    return {
      isYearlyToday: yearlyToday,
      isMonthlyToday: monthlyToday,
      nextYearly: {
        date: yearlyToday ? annivThisYear : nextAnnivDate,
        ordinal: isBn
          ? `${yearlyToday ? yr : yr + 1} তম এনিভার্সারি`
          : `${ordinalSuffix(yearlyToday ? yr : yr + 1)} Anniversary`,
        daysLeft: yearlyToday ? 0 : nextYearlyCountdown.totalDays,
        countdown: nextYearlyCountdown,
        progressPct: yearlyProgPct,
      },
      nextMonthly: {
        date: monthlyToday ? monthAnniv : nextMonthDate,
        ordinal: isBn
          ? `${monthlyToday ? mo : mo + 1} তম মাসপূর্তি`
          : `${ordinalSuffix(monthlyToday ? mo : mo + 1)} Monthiversary`,
        daysLeft: monthlyToday ? 0 : nextMonthlyCountdown.totalDays,
        countdown: nextMonthlyCountdown,
        progressPct: monthlyProgPct,
      },
      yearsCompleted: yr,
      monthsCompleted: mo,
      lastYearlyDate: yr >= 1 ? annivThisYear : null,
      lastMonthlyDate: mo >= 1 ? monthAnniv : null,
      completedYearlyList: completedList,
    };
  }, [startDate, todayStart, now, isBn]);

  const milestones: ComputedMilestone[] = useMemo(() => {
    const startDay = startOfDay(startDate);
    const msPerDay = 1000 * 60 * 60 * 24;

    return [...anniversary.milestones]
      .map((m) => {
        const targetDate = computeMilestoneDate(startDay, m.unit, Math.max(1, m.count));
        const diffDays = Math.round((targetDate.getTime() - todayStart.getTime()) / msPerDay);
        const status: ComputedMilestone['status'] =
          diffDays === 0 ? 'today' : diffDays < 0 ? 'reached' : 'upcoming';
        const totalSpan = Math.max(1, Math.round((targetDate.getTime() - startDay.getTime()) / msPerDay));
        const doneSpan = Math.max(0, Math.round((todayStart.getTime() - startDay.getTime()) / msPerDay));
        const progressPct =
          status === 'reached' || status === 'today'
            ? 100
            : Math.min(99, Math.max(0, Math.round((doneSpan / totalSpan) * 100)));

        return {
          ...m,
          targetDate,
          status,
          daysDiff: Math.abs(diffDays),
          progressPct,
        };
      })
      .sort((a, b) => a.targetDate.getTime() - b.targetDate.getTime());
  }, [anniversary.milestones, startDate, todayStart]);

  const selectedMilestone =
    milestones.find((m) => m.id === selectedId) ??
    milestones.find((m) => m.status === 'today') ??
    milestones.find((m) => m.status === 'upcoming') ??
    milestones[milestones.length - 1] ??
    null;

  const counterSegments = [
    { label: isBn ? 'বছর' : 'Years', value: String(elapsed.years) },
    { label: isBn ? 'মাস' : 'Months', value: pad2(elapsed.months) },
    { label: isBn ? 'দিন' : 'Days', value: pad2(elapsed.days) },
    { label: isBn ? 'ঘণ্টা' : 'Hours', value: pad2(elapsed.hours) },
    { label: isBn ? 'মিনিট' : 'Minutes', value: pad2(elapsed.minutes) },
    { label: isBn ? 'সেকেন্ড' : 'Seconds', value: pad2(elapsed.seconds) },
  ];

  const nextYearlySegments = [
    { label: isBn ? 'মাস' : 'Mo', value: pad2(nextYearly.countdown.totalMonthsLeft) },
    { label: isBn ? 'দিন' : 'Days', value: pad2(nextYearly.countdown.days) },
    { label: isBn ? 'ঘণ্টা' : 'Hrs', value: pad2(nextYearly.countdown.hours) },
    { label: isBn ? 'মিনিট' : 'Min', value: pad2(nextYearly.countdown.minutes) },
    { label: isBn ? 'সেকেন্ড' : 'Sec', value: pad2(nextYearly.countdown.seconds) },
  ];

  const nextMonthlySegments = [
    { label: isBn ? 'দিন' : 'Days', value: pad2(nextMonthly.countdown.totalDays) },
    { label: isBn ? 'ঘণ্টা' : 'Hrs', value: pad2(nextMonthly.countdown.hours) },
    { label: isBn ? 'মিনিট' : 'Min', value: pad2(nextMonthly.countdown.minutes) },
    { label: isBn ? 'সেকেন্ড' : 'Sec', value: pad2(nextMonthly.countdown.seconds) },
  ];

  const handleCelebrate = () => {
    onBurst('hearts');
    onPlayChime(783.99);
    window.setTimeout(() => onPlayChime(1046.5), 160);
  };

  const formattedStart = formatSlashDate(startDate);
  const reachedCount = milestones.filter((m) => m.status === 'reached' || m.status === 'today').length;

  return (
    <section
      id="anniversary"
      className="relative min-h-[100svh] w-full py-20 sm:py-24 px-4 sm:px-6 flex flex-col items-center justify-center"
    >
      <div className="w-full max-w-5xl mx-auto space-y-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto px-4"
        >
          <p className="inline-flex items-center gap-2 text-xs tracking-[0.22em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
            <CalendarHeart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isBn ? 'ভালোবাসার শুরু' : 'Started in Love'} · {formattedStart} · {partnerOne} &amp; {partnerTwo}
            </span>
          </p>
          <h2 className="font-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.08] font-normal text-[#fffaf7] mt-3 [text-wrap:balance] text-shadow-hero">
            {anniversary.title}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#e6d8e1] leading-relaxed text-shadow-soft">
            {anniversary.subtitle}
          </p>
        </motion.div>

        {/* Automatic Anniversary / Monthiversary Celebration Banner */}
        {(isYearlyToday || isMonthlyToday) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="glass-panel rounded-3xl p-6 text-center border-[#f6dca6]/55 bg-gradient-to-r from-[#3a1f3d]/80 via-[#2a1d44]/85 to-[#3d2536]/80 space-y-3"
          >
            <p className="text-xs font-mono-tabular uppercase tracking-[0.22em] text-[#f6dca6]">
              {isYearlyToday
                ? isBn
                  ? `আজ আমাদের ${yearsCompleted} তম এনিভার্সারি!`
                  : `${ordinalSuffix(yearsCompleted)} Year Anniversary Today`
                : isBn
                ? `আজ আমাদের ${monthsCompleted} তম মাসপূর্তি!`
                : `${ordinalSuffix(monthsCompleted)} Monthiversary Today`}
            </p>
            <p className="font-display italic text-2xl sm:text-3xl text-[#fff9f5] leading-snug">
              {anniversary.celebrationBanner}
            </p>
            <button
              type="button"
              onClick={handleCelebrate}
              className="glass-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium tracking-[0.08em] uppercase cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isBn ? 'উদযাপন করো' : 'Celebrate Us'}</span>
            </button>
          </motion.div>
        )}

        {/* Live Ticking Anniversary Clock & Complete Love Summary */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden glass-panel rounded-3xl p-4 sm:p-8 border-[#f0b6ad]/30"
        >
          {/* Animated Low-Opacity Couple Character Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center sm:justify-end sm:pr-6 md:pr-10 overflow-hidden"
          >
            <div
              className="absolute w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full blur-3xl opacity-25"
              style={{
                background:
                  'radial-gradient(circle, rgba(246,206,214,0.45) 0%, rgba(242,212,157,0.18) 48%, transparent 72%)',
              }}
            />
            <motion.img
              src="/assets/aistudio/anniversary_couple_cutout.png"
              alt=""
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{
                opacity: [0.22, 0.3, 0.22],
                y: [0, -12, 0],
                scale: [1, 1.03, 1],
                rotate: [-0.8, 0.8, -0.8],
              }}
              transition={{
                duration: 7.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative h-[78%] sm:h-[88%] max-h-[540px] w-auto object-contain drop-shadow-[0_12px_32px_rgba(240,182,173,0.22)]"
            />
          </div>

          <div className="relative z-10 space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 fill-[#f0b6ad] text-[#f0b6ad]" aria-hidden="true" />
              <span className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#fad7de]">
                {elapsed.isFuture
                  ? isBn
                    ? 'আমাদের দিনের কাউন্টডাউন'
                    : 'Counting Down To Our Day'
                  : isBn
                  ? `একসাথে ভালোবাসার সময় · ${formattedStart} থেকে`
                  : anniversary.headlineLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCelebrate}
              className="glass-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs text-[#f6dca6] cursor-pointer"
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>{isBn ? 'স্পার্কল পাঠাও' : 'Send Sparkle'}</span>
            </button>
          </div>

          {/* Primary Live Elapsed Time Breakdown */}
          <div
            aria-label={elapsed.isFuture ? 'Countdown until anniversary start date' : 'Live time spent together'}
            className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3"
          >
            {counterSegments.map((seg) => (
              <div
                key={seg.label}
                className="rounded-2xl border border-white/12 bg-[#0b0d22]/65 px-2 sm:px-3 py-3 sm:py-4 text-center min-w-0"
              >
                <span className="block font-mono-tabular text-[clamp(1.35rem,4vw,2.65rem)] leading-none text-[#fff9f5] tracking-tight">
                  {seg.value}
                </span>
                <span className="block mt-1.5 sm:mt-2 text-[9px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.1em] sm:tracking-[0.18em] text-[#dfd0db] truncate">
                  {seg.label}
                </span>
              </div>
            ))}
          </div>

          {/* At-a-Glance Love & Anniversary Summary Info */}
          {!elapsed.isFuture && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
              <div className="rounded-2xl border border-[#f6dca6]/28 bg-[#14132d]/72 p-3.5 sm:p-4 space-y-1">
                <p className="text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#f6dca6]">
                  {isBn ? 'এনিভার্সারি সম্পন্ন' : 'Yearly Anniversaries'}
                </p>
                <p className="font-mono-tabular text-2xl sm:text-3xl text-[#fff9f5] leading-tight">
                  {yearsCompleted}
                </p>
                <p className="text-[11px] text-[#d6c8d2]">
                  {lastYearlyDate
                    ? isBn
                      ? `সর্বশেষ: ${formatSlashDate(lastYearlyDate)}`
                      : `Passed · Last ${formatSlashDate(lastYearlyDate)}`
                    : isBn
                    ? 'প্রথম এনিভার্সারি আসছে'
                    : 'First year in progress'}
                </p>
              </div>

              <div className="rounded-2xl border border-[#f0b6ad]/28 bg-[#14132d]/72 p-3.5 sm:p-4 space-y-1">
                <p className="text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#fad7de]">
                  {isBn ? 'মাসপূর্তি সম্পন্ন' : 'Monthversaries Passed'}
                </p>
                <p className="font-mono-tabular text-2xl sm:text-3xl text-[#fff9f5] leading-tight">
                  {monthsCompleted}
                </p>
                <p className="text-[11px] text-[#d6c8d2]">
                  {lastMonthlyDate
                    ? isBn
                      ? `সর্বশেষ: ${formatSlashDate(lastMonthlyDate)}`
                      : `Passed · Last ${formatSlashDate(lastMonthlyDate)}`
                    : isBn
                    ? 'প্রথম মাস চলছে'
                    : 'First month in progress'}
                </p>
              </div>

              <div className="rounded-2xl border border-[#d8b4fe]/28 bg-[#14132d]/72 p-3.5 sm:p-4 space-y-1">
                <p className="text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#e6d1ff]">
                  {isBn ? 'মোট ভালোবাসার দিন' : 'Total Days in Love'}
                </p>
                <p className="font-mono-tabular text-2xl sm:text-3xl text-[#fff9f5] leading-tight">
                  {elapsed.totalDays.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#d6c8d2]">
                  {isBn ? `শুরু: ${formattedStart}` : `Since ${formattedStart}`}
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-[#14132d]/72 p-3.5 sm:p-4 space-y-1">
                <p className="text-[10px] sm:text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#f2d49d]">
                  {isBn ? 'মোট মিনিট একসাথে' : 'Total Love Minutes'}
                </p>
                <p className="font-mono-tabular text-xl sm:text-2xl text-[#fff9f5] leading-tight truncate">
                  {elapsed.totalMinutes.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#d6c8d2] truncate">
                  {elapsed.totalSeconds.toLocaleString()} {isBn ? 'সেকেন্ড' : 'secs'}
                </p>
              </div>
            </div>
          )}

          {/* Completed Yearly Anniversaries Strip */}
          {completedYearlyList.length > 0 && (
            <div className="rounded-2xl border border-[#f6dca6]/20 bg-[#0e1026]/60 px-4 py-3 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#f6dca6] shrink-0">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isBn ? 'সম্পন্ন এনিভার্সারি:' : 'Passed Anniversaries:'}</span>
              </span>
              {completedYearlyList.map((item) => (
                <span
                  key={item.year}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#f6dca6]/35 bg-[#f6dca6]/10 px-3 py-1 text-xs text-[#fff4de] font-mono-tabular"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#f6dca6]" aria-hidden="true" />
                  <span>
                    {isBn
                      ? `${item.year} তম এনিভার্সারি · ${formatSlashDate(item.date)}`
                      : `${ordinalSuffix(item.year)} · ${formatSlashDate(item.date)}`}
                  </span>
                </span>
              ))}
            </div>
          )}

          {/* Live Next Yearly & Next Monthly Anniversary Countdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
            {/* Next Yearly Anniversary Full Countdown */}
            <div className="rounded-2xl border border-[#f6dca6]/30 bg-[#12132b]/75 p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
                    {isBn ? 'পরবর্তী বার্ষিক এনিভার্সারি' : 'Next Yearly Anniversary'}
                  </p>
                  <p className="font-display text-2xl sm:text-[1.75rem] text-[#fff9f5] mt-0.5 leading-tight">
                    {nextYearly.ordinal}
                  </p>
                  <p className="text-xs text-[#d6c8d2] mt-0.5 font-mono-tabular">
                    {formatNiceDate(nextYearly.date)} ({formatSlashDate(nextYearly.date)})
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-tabular text-2xl text-[#f6dca6]">
                    {nextYearly.daysLeft}
                  </span>
                  <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#d6c8d2]">
                    {isYearlyToday
                      ? isBn
                        ? 'আজই!'
                        : 'Today!'
                      : isBn
                      ? 'দিন বাকি'
                      : nextYearly.daysLeft === 1
                      ? 'Day Left'
                      : 'Days Left'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {nextYearlySegments.map((seg) => (
                  <div
                    key={seg.label}
                    className="rounded-xl border border-[#f6dca6]/20 bg-[#0a0b1d]/80 py-2.5 px-1 text-center min-w-0"
                  >
                    <span className="block font-mono-tabular text-base sm:text-xl text-[#fff9f5] leading-none">
                      {seg.value}
                    </span>
                    <span className="block mt-1 text-[9px] font-mono-tabular uppercase tracking-[0.08em] text-[#e7cf9e] truncate">
                      {seg.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#f0b6ad] via-[#f6dca6] to-[#fad7de] transition-all duration-700"
                    style={{ width: `${nextYearly.progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#c8bac6] flex items-center justify-between">
                  <span>{isBn ? 'বার্ষিক চক্রের অগ্রগতি' : 'Year cycle progress'}</span>
                  <span className="font-mono-tabular text-[#f6dca6]">{nextYearly.progressPct}%</span>
                </p>
              </div>
            </div>

            {/* Next Monthly Anniversary Full Countdown */}
            <div className="rounded-2xl border border-[#f0b6ad]/30 bg-[#12132b]/75 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#fad7de]">
                    {isBn ? 'পরবর্তী মাসপূর্তি' : 'Next Monthly Anniversary'}
                  </p>
                  <p className="font-display text-2xl sm:text-[1.75rem] text-[#fff9f5] mt-0.5 leading-tight">
                    {nextMonthly.ordinal}
                  </p>
                  <p className="text-xs text-[#d6c8d2] mt-0.5 font-mono-tabular">
                    {formatNiceDate(nextMonthly.date)} ({formatSlashDate(nextMonthly.date)})
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-tabular text-2xl text-[#fad7de]">
                    {nextMonthly.daysLeft}
                  </span>
                  <span className="block text-[10px] font-mono-tabular uppercase tracking-[0.14em] text-[#d6c8d2]">
                    {isMonthlyToday
                      ? isBn
                        ? 'আজই!'
                        : 'Today!'
                      : isBn
                      ? 'দিন বাকি'
                      : nextMonthly.daysLeft === 1
                      ? 'Day Left'
                      : 'Days Left'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {nextMonthlySegments.map((seg) => (
                  <div
                    key={seg.label}
                    className="rounded-xl border border-[#f0b6ad]/20 bg-[#0a0b1d]/80 py-2.5 px-1 text-center min-w-0"
                  >
                    <span className="block font-mono-tabular text-base sm:text-xl text-[#fff9f5] leading-none">
                      {seg.value}
                    </span>
                    <span className="block mt-1 text-[9px] font-mono-tabular uppercase tracking-[0.08em] text-[#f3bfd0] truncate">
                      {seg.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#d8b4fe] via-[#f0b6ad] to-[#fad7de] transition-all duration-700"
                    style={{ width: `${nextMonthly.progressPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#c8bac6] flex items-center justify-between">
                  <span>{isBn ? 'মাসিক চক্রের অগ্রগতি' : 'Month cycle progress'}</span>
                  <span className="font-mono-tabular text-[#fad7de]">{nextMonthly.progressPct}%</span>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3.5 text-center text-xs sm:text-sm text-[#e7d9e3] leading-relaxed italic">
            &ldquo;{anniversary.anniversaryNote}&rdquo;
          </div>

          {/* Fun Love Stats Row */}
          {anniversary.showHeartbeats && !elapsed.isFuture && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 flex items-center gap-3">
                <Sunrise className="w-5 h-5 text-[#f6dca6] shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono-tabular text-lg text-[#fff9f5] leading-tight">
                    {elapsed.totalDays.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-[#d6c8d2]">
                    {isBn ? 'একসাথে কাটানো সকাল' : 'Sunrises shared together'}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#fad7de] shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono-tabular text-lg text-[#fff9f5] leading-tight">
                    {elapsed.totalHours.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-[#d6c8d2]">
                    {isBn ? 'স্মৃতিময় ঘণ্টা' : 'Hours of memories'}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 flex items-center gap-3">
                <Heart className="w-5 h-5 text-[#f0b6ad] fill-[#f0b6ad]/40 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono-tabular text-lg text-[#fff9f5] leading-tight">
                    ~{elapsed.totalHeartbeats.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-[#d6c8d2]">
                    {isBn ? 'আমাদের জন্য হৃদস্পন্দন' : 'Heartbeats beating for us'}
                  </p>
                </div>
              </div>
            </div>
          )}
          </div>
        </motion.div>

        {/* Interactive Milestone Roadmap */}
        {milestones.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel rounded-3xl p-4 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#fff9f5]">
                  {isBn ? 'ভালোবাসার মাইলফলক' : 'Milestone Roadmap'}
                </h3>
                <p className="text-xs text-[#d6c8d2] mt-1">
                  {isBn
                    ? 'যেকোনো মাইলফলকে ট্যাপ করে নোটটি দেখো।'
                    : 'Tap any milestone below to open its keepsake note.'}
                </p>
              </div>
              <span className="text-xs font-mono-tabular text-[#f6dca6]">
                {reachedCount} / {milestones.length} {isBn ? 'সম্পন্ন' : 'Reached'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {milestones.map((m) => {
                const isSelected = selectedMilestone?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(m.id);
                      onPlayChime(m.status === 'reached' ? 659.25 : 587.33);
                    }}
                    className={`text-left rounded-2xl p-4 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] ${
                      isSelected
                        ? 'border-[#f6dca6]/65 bg-[#1d183b]/90 shadow-[0_12px_28px_-14px_rgba(246,220,166,0.45)]'
                        : m.status === 'today'
                        ? 'border-[#f0b6ad]/60 bg-[#2b1a36]/80'
                        : m.status === 'reached'
                        ? 'border-white/16 bg-[#12132b]/72 hover:border-[#f0b6ad]/40'
                        : 'border-white/10 bg-[#0d0e22]/55 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-mono-tabular uppercase tracking-[0.14em] text-[#d6c8d2]">
                        {formatNiceDate(m.targetDate)}
                      </span>
                      {m.status === 'reached' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#f6dca6] shrink-0" aria-hidden="true" />
                      ) : m.status === 'today' ? (
                        <Sparkles className="w-4 h-4 text-[#fad7de] shrink-0" aria-hidden="true" />
                      ) : (
                        <span className="text-[10px] font-mono-tabular text-[#c8bac6]">
                          in {m.daysDiff}d
                        </span>
                      )}
                    </div>
                    <p className="font-display text-xl text-[#fff9f5] mt-1.5 leading-snug">
                      {m.label}
                    </p>
                    <div className="mt-3 w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          m.status === 'reached' || m.status === 'today'
                            ? 'bg-gradient-to-r from-[#f6dca6] to-[#f0b6ad]'
                            : 'bg-[#d8b4fe]/75'
                        }`}
                        style={{ width: `${m.progressPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Milestone Keepsake Note */}
            <AnimatePresence mode="wait">
              {selectedMilestone && (
                <motion.div
                  key={selectedMilestone.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                  className="rounded-2xl border border-[#f6dca6]/30 bg-gradient-to-r from-[#181432]/85 to-[#231630]/85 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono-tabular uppercase tracking-[0.18em] text-[#f6dca6]">
                      {selectedMilestone.status === 'today'
                        ? isBn
                          ? 'আজ উদযাপন'
                          : 'Celebrating Today'
                        : selectedMilestone.status === 'reached'
                        ? isBn
                          ? `সম্পন্ন · ${selectedMilestone.daysDiff.toLocaleString()} দিন আগে`
                          : `Reached · ${selectedMilestone.daysDiff.toLocaleString()} ${selectedMilestone.daysDiff === 1 ? 'day' : 'days'} ago`
                        : isBn
                        ? `আসছে · ${selectedMilestone.daysDiff.toLocaleString()} দিন বাকি`
                        : `Upcoming · ${selectedMilestone.daysDiff.toLocaleString()} ${selectedMilestone.daysDiff === 1 ? 'day' : 'days'} away`}
                    </p>
                    <h4 className="font-display text-2xl text-[#fff9f5]">
                      {selectedMilestone.label}
                    </h4>
                    <p className="text-sm text-[#e8d9e3] leading-relaxed">
                      {selectedMilestone.note}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#fad7de]">
                      {formatNiceDate(selectedMilestone.targetDate)}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
