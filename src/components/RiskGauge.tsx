import { useState } from 'react';
import { Check, Share2, ShieldAlert, ShieldCheck, ShieldHalf } from 'lucide-react';
import { getCopy } from '../i18n';
import type { Language, PrivacyScoreBreakdown } from '../types';

interface RiskGaugeProps {
  lang: Language;
  breakdown: PrivacyScoreBreakdown;
  projectedScore: number;
  targetLabel: string;
  breachCount?: number;
  foundProfiles?: number;
}

export function RiskGauge({
  lang,
  breakdown,
  projectedScore,
  targetLabel,
  breachCount = 0,
  foundProfiles = 0,
}: RiskGaugeProps) {
  const [copied, setCopied] = useState(false);
  const t = getCopy(lang).risk;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, projectedScore));
  const offset = circumference - (clamped / 100) * circumference;

  const getTheme = (score: number) => {
    if (score >= 75) {
      return {
        stroke: '#f43f5e',
        text: 'text-rose-400',
        bg: 'bg-rose-500/15 border-rose-500/30',
        label: t.levels.critical,
        Icon: ShieldAlert,
      };
    }
    if (score >= 50) {
      return {
        stroke: '#f59e0b',
        text: 'text-amber-400',
        bg: 'bg-amber-500/15 border-amber-500/30',
        label: t.levels.high,
        Icon: ShieldAlert,
      };
    }
    if (score >= 28) {
      return {
        stroke: '#06b6d4',
        text: 'text-cyan-400',
        bg: 'bg-cyan-500/15 border-cyan-500/30',
        label: t.levels.medium,
        Icon: ShieldHalf,
      };
    }
    return {
      stroke: '#10b981',
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/15 border-emerald-500/30',
      label: t.levels.low,
      Icon: ShieldCheck,
    };
  };

  const theme = getTheme(clamped);
  const Icon = theme.Icon;
  const improved = breakdown.score - projectedScore;

  const handleShare = async () => {
    const shareText = [
      t.shareHeader,
      t.shareScore(projectedScore, theme.label),
      t.shareBreaches(breachCount),
      foundProfiles > 0 ? t.shareProfiles(foundProfiles) : null,
      '',
      t.shareCta,
    ]
      .filter((line) => line !== null)
      .join('\n');

    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-xl shadow-black/30">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t.title}</p>
          <p className="text-sm text-slate-300 mt-0.5 font-mono truncate max-w-[260px]">
            {t.target} {targetLabel}
          </p>
        </div>
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 transition cursor-pointer"
          title={t.shareTooltip}
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          {copied ? t.copiedBtn : t.shareBtn}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="rgba(148,163,184,0.14)"
                strokeWidth="12"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={theme.stroke}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-extrabold tracking-tight ${theme.text}`}>
                {projectedScore}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">{t.outOf}</span>
            </div>
          </div>

          <div
            className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${theme.bg} ${theme.text}`}
          >
            <Icon className="w-3.5 h-3.5" />
            {t.riskPrefix} {theme.label}
          </div>

          {improved > 0 && (
            <p className="mt-2 text-xs text-emerald-400 font-medium">{t.improved(improved)}</p>
          )}
        </div>

        <div className="md:col-span-7 space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">{breakdown.summary}</p>

          <div className="space-y-2.5 pt-1">
            {breakdown.pillars.map((pillar) => {
              const pct = Math.min(100, Math.round((pillar.score / pillar.max) * 100));
              const barColor =
                pct >= 75
                  ? 'bg-rose-500'
                  : pct >= 45
                  ? 'bg-amber-500'
                  : pct >= 25
                  ? 'bg-cyan-500'
                  : 'bg-emerald-500';
              return (
                <div key={pillar.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 font-medium">{pillar.label}</span>
                    <span className="font-mono text-slate-400">
                      {pillar.score}/{pillar.max}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
