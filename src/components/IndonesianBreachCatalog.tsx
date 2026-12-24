import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Database, Globe2, Search, Shield } from 'lucide-react';
import { GLOBAL_BREACH_CATALOG } from '../data/globalBreaches';
import { INDONESIAN_BREACH_CATALOG } from '../data/idBreaches';
import { getCopy } from '../i18n';
import type { BreachCatalogRecord, Language } from '../types';

interface BreachCatalogProps {
  lang: Language;
}

export function IndonesianBreachCatalog({ lang }: BreachCatalogProps) {
  const t = getCopy(lang).catalog;
  const dataset = lang === 'en' ? GLOBAL_BREACH_CATALOG : INDONESIAN_BREACH_CATALOG;

  const sectors = useMemo(() => {
    const unique = Array.from(new Set(dataset.map((item) => item.sector)));
    return [t.allSector, ...unique];
  }, [dataset, t.allSector]);

  const [search, setSearch] = useState('');
  const [sector, setSector] = useState<string>(t.allSector);

  // Reset active sector pill when language switches
  useEffect(() => {
    setSector(t.allSector);
    setSearch('');
  }, [lang, t.allSector]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dataset.filter((item) => {
      if (sector !== t.allSector && item.sector !== sector) return false;
      if (!q) return true;
      return (
        item.platform.toLowerCase().includes(q) ||
        item.sector.toLowerCase().includes(q) ||
        item.exposedFields.some((f) => f.toLowerCase().includes(q)) ||
        String(item.year).includes(q)
      );
    });
  }, [dataset, search, sector, t.allSector]);

  const badgeClass = (sev: BreachCatalogRecord['severity']) => {
    if (sev === 'kritis') return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    if (sev === 'tinggi') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
  };

  return (
    <section id="katalog-indonesia" className="scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
            {lang === 'en' ? <Globe2 className="w-3.5 h-3.5" /> : <Database className="w-3.5 h-3.5" />}
            {t.eyebrow}
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            {t.title}
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">{t.subtitle}</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {sectors.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSector(s)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              sector === s
                ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="glass-panel rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700/80 transition"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-base font-bold text-white">{item.platform}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {item.sector} • <span className="font-mono text-slate-300">{item.year}</span>
                  </p>
                </div>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full border ${badgeClass(
                    item.severity
                  )}`}
                >
                  {t.severities[item.severity]}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300/90 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg mb-3">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t.scaleLabel} {item.scale}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-3">{item.summary}</p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {item.exposedFields.map((field) => (
                  <span
                    key={field}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700/70 text-slate-300"
                  >
                    {field}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80">
              <div className="flex items-start gap-2 text-xs text-emerald-300/90">
                <Shield className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-400" />
                <span className="leading-relaxed">{item.mitigation}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          {t.empty(search)}
        </div>
      )}
    </section>
  );
}
