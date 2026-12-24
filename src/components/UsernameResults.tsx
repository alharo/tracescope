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
import type { UsernameScanResponse } from '../types';

interface UsernameResultsProps {
  data: UsernameScanResponse;
}

const CATEGORIES = ['Semua', 'Sosial', 'Developer', 'Forum', 'Gaming', 'Kreatif'] as const;

export function UsernameResults({ data }: UsernameResultsProps) {
  const [filterCat, setFilterCat] = useState<(typeof CATEGORIES)[number]>('Semua');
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

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-xl shadow-black/30 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-400">
            <Radar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              Pemindaian Jejak Username: <span className="font-mono text-cyan-300">@{data.username}</span>
            </h3>
            <p className="text-xs text-slate-400">
              Terdeteksi aktif di <strong className="text-white">{data.foundCount}</strong> dari{' '}
              {data.scannedCount} platform publik ({(data.durationMs / 1000).toFixed(2)} dtk)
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
          Hanya tampilkan yang aktif
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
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
            {cat}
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
                      Aktif
                    </span>
                  ) : isUnknown ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-full">
                      <HelpCircle className="w-3 h-3" />
                      Cek Manual
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded-full">
                      <XCircle className="w-3 h-3" />
                      Tidak Ada
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400">
                  <span>{item.category}</span>
                  <span>•</span>
                  <span className="font-mono">{item.latencyMs} ms</span>
                  {isFound && item.exposureLevel === 'high' && (
                    <span className="inline-flex items-center gap-0.5 text-rose-300 font-medium">
                      • <ShieldAlert className="w-3 h-3" /> Eksposur Tinggi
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
                  Buka Profil
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          );
        })}
      </div>

      {/* Manual verification links for anti-bot platforms popular in Indonesia */}
      <div className="pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-2 mb-2.5">
          <Globe className="w-4 h-4 text-slate-400" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Verifikasi Cepat Platform Populer Indonesia (Anti-Bot)
          </h4>
        </div>
        <p className="text-xs text-slate-400 mb-3">
          Platform berikut membatasi pemindaian otomatis. Klik langsung untuk memeriksa apakah username{' '}
          <span className="font-mono text-slate-200">@{data.username}</span> aktif di sana:
        </p>
        <div className="flex flex-wrap gap-2">
          {data.manualPlatforms.map((mp) => (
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
