import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AtSign,
  Eye,
  EyeOff,
  Fingerprint,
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
import { RiskGauge } from './components/RiskGauge';
import { SecurityChecklist } from './components/SecurityChecklist';
import { UsernameResults } from './components/UsernameResults';
import {
  analyzeIndonesianPhone,
  calculatePrivacyScore,
  generateActionChecklist,
} from './data/idBreaches';
import type {
  EmailBreachResponse,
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

const MODES: { id: ScanMode; label: string; placeholder: string; icon: typeof Mail }[] = [
  {
    id: 'email',
    label: 'Email',
    placeholder: 'nama@email.com',
    icon: Mail,
  },
  {
    id: 'username',
    label: 'Username',
    placeholder: 'contoh: budisantoso atau torvalds',
    icon: AtSign,
  },
  {
    id: 'phone',
    label: 'Nomor HP (ID)',
    placeholder: 'contoh: 0812-3456-7890 atau +62812...',
    icon: Smartphone,
  },
  {
    id: 'password',
    label: 'Cek Password',
    placeholder: 'Masukkan sandi (hanya 5 char hash dikirim)',
    icon: KeyRound,
  },
];

export default function App() {
  const [mode, setMode] = useState<ScanMode>('email');
  const [query, setQuery] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [alsoScanHandle, setAlsoScanHandle] = useState(true);
  const [localHash, setLocalHash] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lastTargetLabel, setLastTargetLabel] = useState('');
  const [emailResult, setEmailResult] = useState<EmailBreachResponse | null>(null);
  const [usernameResult, setUsernameResult] = useState<UsernameScanResponse | null>(null);
  const [phoneInfo, setPhoneInfo] = useState<PhoneCarrierInfo | null>(null);
  const [passwordResult, setPasswordResult] = useState<PasswordCheckResult | null>(null);
  const [completedChecklist, setCompletedChecklist] = useState<string[]>([]);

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
    return calculatePrivacyScore({
      emailResult,
      usernameResult,
      phoneInfo,
      passwordResult,
    });
  }, [hasResults, emailResult, usernameResult, phoneInfo, passwordResult]);

  const checklistActions = useMemo(() => {
    if (!hasResults) return [];
    return generateActionChecklist({
      emailResult,
      usernameResult,
      phoneInfo,
      passwordResult,
    });
  }, [hasResults, emailResult, usernameResult, phoneInfo, passwordResult]);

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
    setPasswordResult(null);
    setCompletedChecklist([]);
    setError(null);
  };

  const runScan = async (overrideMode?: ScanMode, overrideQuery?: string) => {
    const activeMode = overrideMode ?? mode;
    const activeQuery = (overrideQuery ?? query).trim();

    if (!activeQuery) {
      setError('Masukkan data yang ingin diperiksa terlebih dahulu.');
      return;
    }

    resetResults();
    setLoading(true);
    setLastTargetLabel(maskIdentifier(activeQuery, activeMode));

    try {
      if (activeMode === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeQuery)) {
          throw new Error('Format alamat email tidak valid. Contoh: nama@domain.com');
        }

        const handle = alsoScanHandle ? extractUsernameFromEmail(activeQuery) : null;

        const tasks: Promise<void>[] = [
          fetch('/api/breach', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'email', email: activeQuery }),
          })
            .then(async (res) => {
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || 'Gagal memeriksa kebocoran email.');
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
          throw new Error(
            'Username harus 2–39 karakter dan hanya boleh berisi huruf, angka, titik, strip, atau underscore.'
          );
        }
        const res = await fetch('/api/username', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: clean }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Gagal memindai username.');
        setUsernameResult(data as UsernameScanResponse);
      } else if (activeMode === 'phone') {
        const info = analyzeIndonesianPhone(activeQuery);
        if (info.normalized.length < 9) {
          throw new Error('Masukkan nomor HP Indonesia yang valid (contoh: 0812-3456-7890).');
        }
        // Zero-server transmission: phone analysis stays strictly local in the browser
        setPhoneInfo(info);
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
        if (!res.ok) throw new Error(data.error || 'Gagal memeriksa kata sandi.');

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
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memindai.');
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

  const activeModeConfig = MODES.find((m) => m.id === mode)!;

  return (
    <div className="min-h-screen bg-[#060913] bg-cyber-grid text-slate-100 relative overflow-x-hidden">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#060913]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2.5 group">
            <div className="relative w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
              <Radar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Trace<span className="text-emerald-400">Scope</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                ID Regional
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#scanner" className="hover:text-emerald-400 transition">
              Pemindai
            </a>
            <a href="#katalog-indonesia" className="hover:text-emerald-400 transition">
              Katalog Kebocoran ID
            </a>
            <a href="#privasi" className="hover:text-emerald-400 transition">
              Zero-Storage Privacy
            </a>
          </nav>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 border border-slate-800 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
            <Lock className="w-3 h-3" />
            <span>Tanpa Simpan Data</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-24 space-y-16">
        {/* Hero + Scanner */}
        <section id="scanner" className="scroll-mt-24">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Personal Digital Footprint &amp; Breach Checker
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
              Apakah Data &amp; Jejak Digital Anda{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent">
                Sudah Terekspos?
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
              Periksa apakah email, username, nomor HP, atau password Anda pernah muncul di
              kebocoran data publik maupun tersebar di berbagai platform internet — dilengkapi
              konteks insiden Indonesia &amp; Skor Risiko Privasi.
            </p>
          </div>

          {/* Scanner Card */}
          <div className="max-w-3xl mx-auto glass-panel rounded-3xl p-4 sm:p-6 shadow-2xl shadow-black/50">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              {MODES.map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMode(m.id);
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 shadow-sm shadow-emerald-500/10'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {m.label}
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
                    placeholder={activeModeConfig.placeholder}
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-11 pr-11 py-3.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition"
                  />
                  {mode === 'password' && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label="Tampilkan atau sembunyikan password"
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
                      Memindai...
                    </>
                  ) : (
                    <>
                      <Radar className="w-4 h-4" />
                      Pindai Sekarang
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
                  Sekaligus pindai jejak username dari nama depan email di 18 platform publik
                </label>
              )}
            </form>

            {/* Local SHA-256 Privacy Telemetry */}
            <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-slate-400 font-mono min-w-0">
                <Fingerprint className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                {localHash ? (
                  <span className="truncate">
                    SHA-256 Lokal: <span className="text-emerald-300">{localHash.slice(0, 28)}…</span>
                  </span>
                ) : (
                  <span>Proteksi Privasi Aktif: Hashing Lokal &amp; Zero-Storage</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500">Coba cepat:</span>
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
                  onClick={() => handleDemo('phone', '0812-3456-7890')}
                  className="px-2 py-0.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-300 font-mono transition cursor-pointer"
                >
                  0812-3456-7890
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
              <h2 className="text-base font-bold text-white">Sedang Memindai Jejak Digital…</h2>
              <p className="text-xs text-slate-400 mt-1">
                Memeriksa indeks kebocoran data publik dan keberadaan akun di berbagai platform secara realtime.
              </p>
            </div>
          </section>
        )}

        {!loading && hasResults && scoreBreakdown && (
          <section className="space-y-6">
            <RiskGauge
              breakdown={scoreBreakdown}
              projectedScore={projectedScore}
              targetLabel={lastTargetLabel}
              breachCount={emailResult?.breachCount ?? (passwordResult?.leaked ? 1 : 0)}
              foundProfiles={usernameResult?.foundCount ?? 0}
            />

            {(emailResult || phoneInfo || passwordResult) && (
              <BreachResults
                emailResult={emailResult}
                phoneInfo={phoneInfo}
                passwordResult={passwordResult}
              />
            )}

            {usernameResult && <UsernameResults data={usernameResult} />}

            <SecurityChecklist
              actions={checklistActions}
              completedIds={completedChecklist}
              onToggle={toggleChecklist}
            />
          </section>
        )}

        {/* Indonesian Breach Catalog */}
        <IndonesianBreachCatalog />

        {/* Privacy Architecture Section */}
        <section id="privasi" className="scroll-mt-24">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
              <ShieldCheck className="w-4 h-4" />
              Arsitektur Privacy-First
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-6">
              Bagaimana TraceScope Menjaga Data Anda Tetap Aman?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <Lock className="w-5 h-5 text-emerald-400 mb-3" />
                <h3 className="text-sm font-bold text-white mb-1.5">Zero-Storage &amp; Tanpa Log</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  TraceScope berjalan di atas Cloudflare Edge tanpa database penyimpanan input pengguna.
                  Email, username, dan hasil pemindaian langsung hilang saat tab ditutup.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <KeyRound className="w-5 h-5 text-cyan-400 mb-3" />
                <h3 className="text-sm font-bold text-white mb-1.5">k-Anonymity &amp; Hashing Lokal</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Untuk Cek Password, sandi Anda di-hash dengan SHA-1 di browser dan hanya 5 karakter
                  pertama yang dikirim ke API Have I Been Pwned. Sandi asli tidak pernah meninggalkan perangkat Anda.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <Shield className="w-5 h-5 text-amber-400 mb-3" />
                <h3 className="text-sm font-bold text-white mb-1.5">Kepatuhan Privasi Nomor HP</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Analisis nomor HP dilakukan 100% di sisi browser Anda tanpa dikirim ke server mana pun,
                  sejalan dengan prinsip perlindungan data pribadi (UU PDP Indonesia).
                </p>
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
          <p>
            Didukung oleh XposedOrNot, Have I Been Pwned (k-Anonymity), &amp; Intelijen Insiden Regional Indonesia.
          </p>
        </div>
      </footer>
    </div>
  );
}
