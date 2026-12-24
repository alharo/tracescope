import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  HelpCircle,
  Radar,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { getCopy } from '../i18n';
import type { Language, UsernameScanResponse } from '../types';

interface UsernameResultsProps {
  lang: Language;
  data: UsernameScanResponse;
}

const RAW_CATEGORIES = ['Semua', 'Sosial', 'Developer', 'Forum', 'Gaming', 'Kreatif'] as const;

export function UsernameResults({ lang, data }: UsernameResultsProps) {
  const t = getCopy(lang).username;
  const [filterCat, setFilterCat] = useState<(typeof RAW_CATEGORIES)[number]>('Semua');
  const [onlyFound, setOnlyFound] = useState(false);

  const filtered = useMemo(() => {
    return data.results
      .filter((r) => (filterCat === 'Semua' ? true : r.category === filterCat))
      .filter((r) => (onlyFound ? r.status === 'found' : true))
      .sort((a, b) => {
        const order = { found: 0, unknown: 1, not_found: 2 };
        return order[a.status] - order[b.status];
      });
  }, [data.results, filterCat, onlyFound]);

  const manualLinks = useMemo(() => {
    const u = data.username;
    if (lang === 'en') {
      return [
        { platform: 'Instagram', url: `https://www.instagram.com/${u}/` },
        { platform: 'TikTok', url: `https://www.tiktok.com/@${u}` },
        { platform: 'X (Twitter)', url: `https://x.com/${u}` },
        { platform: 'Facebook', url: `https://www.facebook.com/${u}` },
        { platform: 'LinkedIn', url: `https://www.linkedin.com/in/${u}` },
        { platform: 'YouTube', url: `https://www.youtube.com/@${u}` },
        { platform: 'Twitch', url: `https://www.twitch.tv/${u}` },
        { platform: 'Pinterest', url: `https://www.pinterest.com/${u}/` },
      ];
    }
    return data.manualPlatforms;
  }, [lang, data.username, data.manualPlatforms]);

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-xl shadow-black/30 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-400">
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              {t.title} <span className="font-mono text-cyan-300">@{data.username}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {t.subtitle(data.foundCount, data.scannedCount, (data.durationMs / 1000).toFixed(2))}
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyFound}
            onChange={(e) => setOnlyFound(e.target.checked)}
            className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500/40"
          />
          {t.onlyFound}
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {RAW_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
              filterCat === cat
                ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {t.categories[cat] || cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((item) => {
          const isFound = item.status === 'found';
          const isUnknown = item.status === 'unknown';
          return (
            <div
              key={item.platform}
              className={`rounded-xl border p-3.5 transition flex flex-col justify-between ${
                isFound
                  ? 'border-emerald-500/35 bg-emerald-950/15 hover:border-emerald-400/60'
                  : isUnknown
                  ? 'border-amber-500/20 bg-slate-900/50'
                  : 'border-slate-800/90 bg-slate-900/35 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-100">{item.platform}</span>
                  {isFound ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.statusFound}
                    </span>
                  ) : isUnknown ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-full">
                      <HelpCircle className="w-3 h-3" />
                      {t.statusUnknown}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded-full">
                      <XCircle className="w-3 h-3" />
                      {t.statusNotFound}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400">
                  <span>{t.categories[item.category] || item.category}</span>
                  <span>•</span>
                  <span className="font-mono">{item.latencyMs} ms</span>
                  {isFound && item.exposureLevel === 'high' && (
                    <span className="inline-flex items-center gap-0.5 text-rose-300 font-medium">
                      • <ShieldAlert className="w-3 h-3" /> {t.highExposure}
                    </span>
                  )}
                </div>

                {item.details && (
                  <p className="text-xs text-slate-300 mt-2 truncate" title={item.details}>
                    {item.details}
                  </p>
                )}
              </div>

              {(isFound || isUnknown) && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
                >
                  {t.openProfile}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-2 mb-2.5">
          <Globe className="w-4 h-4 text-slate-400" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {t.manualTitle}
          </h4>
        </div>
        <p className="text-xs text-slate-400 mb-3">{t.manualDesc}</p>
        <div className="flex flex-wrap gap-2">
          {manualLinks.map((mp) => (
            <a
              key={mp.platform}
              href={mp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-300 transition"
            >
              {mp.platform}
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
