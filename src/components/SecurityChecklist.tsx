import { CheckCircle2, Circle, ExternalLink, ShieldCheck } from 'lucide-react';
import { getCopy } from '../i18n';
import type { ChecklistAction, Language } from '../types';

interface SecurityChecklistProps {
  lang: Language;
  actions: ChecklistAction[];
  completedIds: string[];
  onToggle: (id: string) => void;
}

export function SecurityChecklist({
  lang,
  actions,
  completedIds,
  onToggle,
}: SecurityChecklistProps) {
  const t = getCopy(lang).checklist;

  const priorityStyle = (p: ChecklistAction['priority']) => {
    if (p === 'kritis') return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    if (p === 'tinggi') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
  };

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-xl shadow-black/30">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{t.title}</h3>
            <p className="text-xs text-slate-400">{t.subtitle}</p>
          </div>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300">
          {completedIds.length}/{actions.length} {t.doneSuffix}
        </span>
      </div>

      <div className="space-y-3">
        {actions.map((action) => {
          const done = completedIds.includes(action.id);
          return (
            <div
              key={action.id}
              onClick={() => onToggle(action.id)}
              className={`group rounded-xl border p-4 transition cursor-pointer ${
                done
                  ? 'border-emerald-500/30 bg-emerald-950/20'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  aria-label={action.title}
                  className="mt-0.5 shrink-0 text-slate-400 group-hover:text-emerald-400 transition"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        done ? 'line-through text-slate-400' : 'text-slate-100'
                      }`}
                    >
                      {action.title}
                    </span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${priorityStyle(
                        action.priority
                      )}`}
                    >
                      {t.priorities[action.priority]}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400 ml-auto">
                      {t.riskReduction(action.impactPoints)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {action.description}
                  </p>
                  {action.link && (
                    <a
                      href={action.link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 mt-2 text-xs font-medium text-cyan-400 hover:text-cyan-300"
                    >
                      {action.link.label}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
