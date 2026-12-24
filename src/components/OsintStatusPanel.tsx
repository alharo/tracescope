import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  Radio,
  RefreshCw,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import osintFeed from '../data/osintFeed.json';
import osintHealth from '../data/osintHealth.json';
import type { Language } from '../types';

interface OsintStatusPanelProps {
  lang: Language;
}

function formatSyncDate(iso: string, lang: Language): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(d);
  } catch {
    return iso;
  }
}

export function OsintStatusPanel({ lang }: OsintStatusPanelProps) {
  const [showAllSources, setShowAllSources] = useState(false);

  const isEn = lang === 'en';
  const latestBreaches = isEn
    ? osintFeed.latestGlobalBreaches.slice(0, 6)
    : osintFeed.detectedIndonesianBreaches.length >= 4
    ? osintFeed.detectedIndonesianBreaches.slice(0, 6)
    : osintFeed.latestGlobalBreaches.slice(0, 6);

  const visibleSources = showAllSources ? osintHealth.sources : osintHealth.sources.slice(0, 8);

  return (
    <section id="osint-status" className="scroll-mt-24">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              {isEn ? 'Periodic OSINT Automation' : 'Pemantauan OSINT Periodik'}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {isEn
                ? 'OSINT Source Health & Daily Breach Feed'
                : 'Status Sumber OSINT & Sinkronisasi Feed Harian'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              {isEn
                ? 'Automatically synced every 24 hours via GitHub Actions Cron to track new public breaches and verify the health of all 20 OSINT endpoints.'
                : 'Disinkronkan otomatis setiap 24 jam via GitHub Actions Cron untuk menarik daftar kebocoran terbaru dan memantau kesehatan seluruh 20 endpoint OSINT.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300">
              <Activity className="w-4 h-4" />
              {osintHealth.operationalCount}/{osintHealth.totalCount}{' '}
              {isEn ? 'Sources Live' : 'Sumber Aktif'}
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-[11px] font-mono text-slate-300">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              {formatSyncDate(osintFeed.lastSyncedAt, lang)}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              {isEn ? 'Global Breaches Indexed' : 'Total Insiden Global Terpantau'}
            </div>
            <p className="text-2xl font-extrabold text-white font-mono">
              {osintFeed.totalGlobalBreachesTracked.toLocaleString(isEn ? 'en-US' : 'id-ID')}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Have I Been Pwned + XposedOrNot
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              {isEn ? 'Sync Schedule' : 'Jadwal Sinkronisasi Otomatis'}
            </div>
            <p className="text-lg font-bold text-white mt-1">
              {isEn ? 'Every 24 Hours' : 'Setiap 24 Jam'}
            </p>
            <p className="text-[11px] text-slate-500 font-mono mt-1">{osintFeed.schedule}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {isEn ? 'Breach Feed Sources' : 'Status Feed Intelijen'}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {osintFeed.sources.map((s) => (
                <span
                  key={s.name}
                  className={`inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                    s.status === 'operational'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}
                >
                  {s.name}: {s.count} ({s.latencyMs}ms)
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Live Synced Breaches Strip */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            {isEn
              ? 'Latest Verified Breaches from Automated Global OSINT Feed'
              : 'Insiden Regional/Indonesia Terdeteksi dari Feed OSINT Otomatis'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {latestBreaches.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-3.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-100 truncate">{b.platform}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300 shrink-0">
                      {b.source} • {b.year || 'N/A'}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-amber-300/90 mt-1">{b.scale}</p>
                  {b.exposedFields.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {b.exposedFields.slice(0, 3).map((f) => (
                        <span
                          key={f}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Endpoint Health Monitor Grid */}
        <div className="pt-4 border-t border-slate-800/80">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isEn
                ? `OSINT Endpoint Health Monitor (${osintHealth.operationalCount}/${osintHealth.totalCount} Operational)`
                : `Monitor Kesehatan Endpoint OSINT (${osintHealth.operationalCount}/${osintHealth.totalCount} Aktif)`}
            </h3>
            <button
              type="button"
              onClick={() => setShowAllSources((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
            >
              {showAllSources
                ? isEn
                  ? 'Show Less'
                  : 'Tampilkan Ringkas'
                : isEn
                ? `Show All ${osintHealth.totalCount} Sources`
                : `Lihat Semua ${osintHealth.totalCount} Sumber`}
              {showAllSources ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {visibleSources.map((src) => {
              const isOk = src.status === 'operational';
              const isDegraded = src.status === 'degraded';
              return (
                <div
                  key={src.name}
                  className="rounded-xl border border-slate-800/90 bg-slate-900/45 px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-200 truncate">{src.name}</p>
                    <p className="text-[10px] font-mono text-slate-500">{src.latencyMs} ms</p>
                  </div>
                  {isOk ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : isDegraded ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
