import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AtSign,
  Eye,
  EyeOff,
  Fingerprint,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Radar,
  Search,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { BreachResults } from './components/BreachResults';
import { IndonesianBreachCatalog } from './components/IndonesianBreachCatalog';
import { OsintStatusPanel } from './components/OsintStatusPanel';
import { RiskGauge } from './components/RiskGauge';
import { SecurityChecklist } from './components/SecurityChecklist';
import { UsernameResults } from './components/UsernameResults';
import {
  analyzePhone,
  calculatePrivacyScore,
  generateActionChecklist,
} from './data/idBreaches';
import { getCopy } from './i18n';
import type {
  EmailBreachResponse,
  Language,
  PasswordCheckResult,
  PhoneCarrierInfo,
  ScanMode,
  UsernameScanResponse,
} from './types';
import {
  extractUsernameFromEmail,
  maskIdentifier,
  sha1Hex,
  sha256Hex,
} from './utils/crypto';

const MODE_ICONS: Record<ScanMode, typeof Mail> = {
  email: Mail,
  username: AtSign,
  phone: Smartphone,
  password: KeyRound,
};

const MODE_IDS: ScanMode[] = ['email', 'username', 'phone', 'password'];

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('tracescope_lang');
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const t = getCopy(lang);

  const [mode, setMode] = useState<ScanMode>('email');
  const [query, setQuery] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [alsoScanHandle, setAlsoScanHandle] = useState(true);
  const [localHash, setLocalHash] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lastTargetLabel, setLastTargetLabel] = useState('');
  const [lastPhoneRaw, setLastPhoneRaw] = useState<string | null>(null);
  const [emailResult, setEmailResult] = useState<EmailBreachResponse | null>(null);
  const [usernameResult, setUsernameResult] = useState<UsernameScanResponse | null>(null);
  const [phoneInfo, setPhoneInfo] = useState<PhoneCarrierInfo | null>(null);
  const [passwordResult, setPasswordResult] = useState<PasswordCheckResult | null>(null);
  const [completedChecklist, setCompletedChecklist] = useState<string[]>([]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    try {
      localStorage.setItem('tracescope_lang', lang);
    } catch {
      // ignore storage restrictions
    }
    if (lastPhoneRaw) {
      setPhoneInfo(analyzePhone(lastPhoneRaw, lang));
    }
  }, [lang, t.pageTitle, lastPhoneRaw]);

  // Live client-side SHA-256 preview as user types
  useEffect(() => {
    let active = true;
    const trimmed = query.trim();
    if (!trimmed) {
      setLocalHash('');
      return;
    }
    sha256Hex(trimmed.toLowerCase()).then((h) => {
      if (active) setLocalHash(h);
    });
    return () => {
      active = false;
    };
  }, [query]);

  const hasResults = Boolean(emailResult || usernameResult || phoneInfo || passwordResult);

  const scoreBreakdown = useMemo(() => {
    if (!hasResults) return null;
    return calculatePrivacyScore(
      {
        emailResult,
        usernameResult,
        phoneInfo,
        passwordResult,
      },
      lang
    );
  }, [hasResults, emailResult, usernameResult, phoneInfo, passwordResult, lang]);

  const checklistActions = useMemo(() => {
    if (!hasResults) return [];
    return generateActionChecklist(
      {
        emailResult,
        usernameResult,
        phoneInfo,
        passwordResult,
      },
      lang
    );
  }, [hasResults, emailResult, usernameResult, phoneInfo, passwordResult, lang]);

  const projectedScore = useMemo(() => {
    if (!scoreBreakdown) return 0;
    const reduction = checklistActions
      .filter((a) => completedChecklist.includes(a.id))
      .reduce((acc, a) => acc + a.impactPoints, 0);
    return Math.max(5, scoreBreakdown.score - reduction);
  }, [scoreBreakdown, checklistActions, completedChecklist]);

  const resetResults = () => {
    setEmailResult(null);
    setUsernameResult(null);
    setPhoneInfo(null);
    setLastPhoneRaw(null);
    setPasswordResult(null);
    setCompletedChecklist([]);
    setError(null);
  };

  const runScan = async (overrideMode?: ScanMode, overrideQuery?: string) => {
    const activeMode = overrideMode ?? mode;
    const activeQuery = (overrideQuery ?? query).trim();

    if (!activeQuery) {
      setError(t.errors.empty);
      return;
    }

    resetResults();
    setLoading(true);
    setLastTargetLabel(maskIdentifier(activeQuery, activeMode));

    try {
      if (activeMode === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeQuery)) {
          throw new Error(t.errors.invalidEmail);
        }

        const handle = alsoScanHandle ? extractUsernameFromEmail(activeQuery) : null;

        const tasks: Promise<void>[] = [
          fetch('/api/breach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'email', email: activeQuery }),
          }).then(async (res) => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || t.errors.generic);
            setEmailResult(data as EmailBreachResponse);
          }),
        ];

        if (handle) {
          tasks.push(
            fetch('/api/username', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: handle }),
            })
              .then(async (res) => {
                if (res.ok) {
                  const data = await res.json();
                  setUsernameResult(data as UsernameScanResponse);
                }
              })
              .catch(() => {
                // Non-fatal if secondary username scan fails
              })
          );
        }

        await Promise.all(tasks);
      } else if (activeMode === 'username') {
        const clean = activeQuery.replace(/^@+/, '');
        if (!/^[a-zA-Z0-9._-]{2,39}$/.test(clean)) {
          throw new Error(t.errors.invalidUsername);
        }
        const res = await fetch('/api/username', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: clean }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.errors.generic);
        setUsernameResult(data as UsernameScanResponse);
      } else if (activeMode === 'phone') {
        const info = analyzePhone(activeQuery, lang);
        if (info.normalized.replace(/\D/g, '').length < 8) {
          throw new Error(t.errors.invalidPhone);
        }
        setLastPhoneRaw(activeQuery);
        setPhoneInfo(info);
        setLastTargetLabel(info.masked);
      } else if (activeMode === 'password') {
        const fullSha1 = await sha1Hex(activeQuery);
        const prefix = fullSha1.slice(0, 5);
        const suffix = fullSha1.slice(5);

        const res = await fetch('/api/breach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'password_prefix', prefix }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t.errors.generic);

        const lines = String(data.rangeText || '').split(/\r?\n/);
        let count = 0;
        for (const line of lines) {
          const [hashSuffix, occurrences] = line.split(':');
          if (hashSuffix?.trim().toUpperCase() === suffix) {
            count = parseInt(occurrences?.trim() || '0', 10) || 0;
            break;
          }
        }
        setPasswordResult({
          leaked: count > 0,
          count,
          prefix,
          source: data.source || 'Have I Been Pwned (k-Anonymity)',
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.generic);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runScan();
  };

  const handleDemo = (demoMode: ScanMode, demoValue: string) => {
    setMode(demoMode);
    setQuery(demoValue);
    runScan(demoMode, demoValue);
  };

  const toggleChecklist = (id: string) => {
    setCompletedChecklist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-[#060913] bg-cyber-grid text-slate-100 relative overflow-x-hidden">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#060913]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="#" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
              <Radar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Trace<span className="text-emerald-400">Scope</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                {t.badgeRegion}
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#scanner" className="hover:text-emerald-400 transition">
              {t.navScanner}
            </a>
            <a href="#katalog-indonesia" className="hover:text-emerald-400 transition">
              {t.navCatalog}
            </a>
            <a href="#osint-status" className="hover:text-emerald-400 transition">
              {lang === 'en' ? 'OSINT Status' : 'Status OSINT'}
            </a>
            <a href="#privasi" className="hover:text-emerald-400 transition">
              {t.navPrivacy}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Language Switcher (ID / EN) */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-slate-800 bg-slate-900/90 p-0.5 text-[11px] font-semibold"
            >
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === 'id'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === 'en'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Globe className="w-3 h-3" />
                EN
              </button>
            </div>

            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 border border-slate-800 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
              <Lock className="w-3 h-3" />
              <span>{t.zeroStorageBadge}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-24 space-y-16">
        {/* Hero + Scanner */}
        <section id="scanner" className="scroll-mt-24">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              {t.heroBadge}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
              {t.heroTitlePrefix}{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent">
                {t.heroTitleAccent}
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Scanner Card */}
          <div className="max-w-3xl mx-auto glass-panel rounded-3xl p-4 sm:p-6 shadow-2xl shadow-black/50">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              {MODE_IDS.map((id) => {
                const Icon = MODE_ICONS[id];
                const active = mode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMode(id);
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 shadow-sm shadow-emerald-500/10'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.modes[id].label}
                  </button>
                );
              })}
            </div>

            {/* Search Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={mode === 'password' && !showPassword ? 'password' : 'text'}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.modes[mode].placeholder}
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-11 pr-11 py-3.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition"
                  />
                  {mode === 'password' && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition cursor-pointer shrink-0"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t.scanningButton}
                    </>
                  ) : (
                    <>
                      <Radar className="w-4 h-4" />
                      {t.scanButton}
                    </>
                  )}
                </button>
              </div>

              {mode === 'email' && (
                <label className="inline-flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none pt-0.5">
                  <input
                    type="checkbox"
                    checked={alsoScanHandle}
                    onChange={(e) => setAlsoScanHandle(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500/40"
                  />
                  {t.alsoScanHandle}
                </label>
              )}
            </form>

            {/* Local SHA-256 Privacy Telemetry */}
            <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-slate-400 font-mono min-w-0">
                <Fingerprint className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {localHash ? (
                  <span className="truncate">
                    {t.localHashLabel}{' '}
                    <span className="text-emerald-300">{localHash.slice(0, 28)}…</span>
                  </span>
                ) : (
                  <span>{t.privacyActiveLabel}</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500">{t.quickTry}</span>
                <button
                  type="button"
                  onClick={() => handleDemo('email', 'test@example.com')}
                  className="px-2 py-0.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-300 font-mono transition cursor-pointer"
                >
                  test@example.com
                </button>
                <button
                  type="button"
                  onClick={() => handleDemo('username', 'torvalds')}
                  className="px-2 py-0.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-300 font-mono transition cursor-pointer"
                >
                  @torvalds
                </button>
                <button
                  type="button"
                  onClick={() => handleDemo('phone', t.demoPhone)}
                  className="px-2 py-0.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-300 font-mono transition cursor-pointer"
                >
                  {t.demoPhone}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                {error}
              </div>
            )}
          </div>
        </section>

        {/* Scan Results Dashboard */}
        {loading && (
          <section className="max-w-4xl mx-auto glass-panel rounded-2xl p-10 text-center space-y-4">
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-emerald-500/40 animate-radar" />
              <Radar className="w-8 h-8 text-emerald-400 animate-spin" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">{t.loadingTitle}</h2>
              <p className="text-xs text-slate-400 mt-1">{t.loadingSubtitle}</p>
            </div>
          </section>
        )}

        {!loading && hasResults && scoreBreakdown && (
          <section className="space-y-6">
            <RiskGauge
              lang={lang}
              breakdown={scoreBreakdown}
              projectedScore={projectedScore}
              targetLabel={lastTargetLabel}
              breachCount={emailResult?.breachCount ?? (passwordResult?.leaked ? 1 : 0)}
              foundProfiles={usernameResult?.foundCount ?? 0}
            />

            {(emailResult || phoneInfo || passwordResult) && (
              <BreachResults
                lang={lang}
                emailResult={emailResult}
                phoneInfo={phoneInfo}
                passwordResult={passwordResult}
              />
            )}

            {usernameResult && <UsernameResults lang={lang} data={usernameResult} />}

            <SecurityChecklist
              lang={lang}
              actions={checklistActions}
              completedIds={completedChecklist}
              onToggle={toggleChecklist}
            />
          </section>
        )}

        {/* Regional (ID) or Global (EN) Breach Catalog */}
        <IndonesianBreachCatalog lang={lang} />

        {/* Periodic OSINT Sync & Source Health Monitor */}
        <OsintStatusPanel lang={lang} />

        {/* Privacy Architecture Section */}
        <section id="privasi" className="scroll-mt-24">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
              <ShieldCheck className="w-4 h-4" />
              {t.privacy.eyebrow}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-6">
              {t.privacy.title}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <Lock className="w-5 h-5 text-emerald-400 mb-3" />
                <h3 className="text-sm font-bold text-white mb-1.5">{t.privacy.cards[0].title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{t.privacy.cards[0].desc}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <KeyRound className="w-5 h-5 text-cyan-400 mb-3" />
                <h3 className="text-sm font-bold text-white mb-1.5">{t.privacy.cards[1].title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{t.privacy.cards[1].desc}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <Shield className="w-5 h-5 text-amber-400 mb-3" />
                <h3 className="text-sm font-bold text-white mb-1.5">{t.privacy.cards[2].title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{t.privacy.cards[2].desc}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-800/70 py-8 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            <strong className="text-slate-300">TraceScope</strong> — Personal Digital Footprint &amp; Breach Checker
          </p>
          <p>{t.footerRight}</p>
        </div>
      </footer>
    </div>
  );
}
