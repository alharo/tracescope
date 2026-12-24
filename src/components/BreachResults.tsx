import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { INDONESIAN_BREACH_CATALOG } from '../data/idBreaches';
import type { EmailBreachResponse, PasswordCheckResult, PhoneCarrierInfo } from '../types';

interface BreachResultsProps {
  emailResult?: EmailBreachResponse | null;
  phoneInfo?: PhoneCarrierInfo | null;
  passwordResult?: PasswordCheckResult | null;
}

export function BreachResults({ emailResult, phoneInfo, passwordResult }: BreachResultsProps) {
  if (passwordResult) {
    return (
      <div className="glass-panel rounded-2xl p-6 shadow-xl shadow-black/30">
        <div className="flex items-start gap-3">
          <div
            className={`p-2.5 rounded-xl border ${
              passwordResult.leaked
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}
          >
            <KeyRound className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-white">
              {passwordResult.leaked
                ? `Password Ditemukan Bocor ${passwordResult.count.toLocaleString('id-ID')} Kali!`
                : 'Password Tidak Ditemukan di Database Kebocoran Publik'}
            </h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              {passwordResult.leaked
                ? 'Kata sandi ini pernah muncul di kumpulan kebocoran data publik (Have I Been Pwned). Jangan gunakan sandi ini di akun mana pun — segera ganti dengan sandi unik menggunakan password manager.'
                : 'Kata sandi ini tidak tercatat dalam daftar Pwned Passwords. Tetap pastikan sandi Anda panjang (12+ karakter), unik untuk setiap layanan, dan dilengkapi 2FA.'}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-3 py-1.5 text-[11px] font-mono text-slate-400">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              k-Anonymity aktif: hanya prefix SHA-1 ({passwordResult.prefix}) yang dikirim ke {passwordResult.source}.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phoneInfo) {
    const relatedIdBreaches = INDONESIAN_BREACH_CATALOG.filter((b) => b.affectsPhone);
    return (
      <div className="glass-panel rounded-2xl p-6 shadow-xl shadow-black/30 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Analisis Eksposur Nomor HP Indonesia
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                {phoneInfo.masked} • Operator: <span className="text-slate-200">{phoneInfo.carrier}</span> (Prefix{' '}
                {phoneInfo.prefix})
              </p>
            </div>
          </div>

          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${
              phoneInfo.isValidIndonesian
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
            }`}
          >
            {phoneInfo.isValidIndonesian ? 'Format Seluler ID Valid' : 'Format Tidak Dikenal'}
          </span>
        </div>

        <div className="rounded-xl border border-amber-500/25 bg-amber-950/15 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <AlertTriangle className="w-4 h-4" />
            Transparansi Privasi &amp; Risiko Regional
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300 leading-relaxed">
            {phoneInfo.riskNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Insiden Besar di Indonesia yang Mengekspos Nomor HP ({relatedIdBreaches.length} Insiden)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {relatedIdBreaches.slice(0, 6).map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-100">{b.platform}</span>
                  <span className="text-xs font-mono text-amber-300">{b.year}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{b.scale} • {b.exposedFields.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!emailResult) return null;

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-xl shadow-black/30 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`p-2.5 rounded-xl border ${
              emailResult.found
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}
          >
            {emailResult.found ? (
              <AlertOctagon className="w-5 h-5" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
          </div>
          <div>
            <h3 className="text-base font-bold text-white">
              {emailResult.sourceStatus !== 'live'
                ? 'Pemeriksaan Kebocoran Sementara Terkendala'
                : emailResult.found
                ? `Ditemukan ${emailResult.breachCount} Insiden Kebocoran Data!`
                : 'Tidak Ditemukan Kebocoran Data Publik'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Sumber: {emailResult.source} • {emailResult.privacyNotice}
            </p>
          </div>
        </div>

        {emailResult.found && (
          <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300">
            {emailResult.breachCount} Breach
          </span>
        )}
      </div>

      {emailResult.message && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-xs text-amber-200">
          {emailResult.message}
        </div>
      )}

      {emailResult.exposedCategories.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Kategori Data yang Terekspos
          </p>
          <div className="flex flex-wrap gap-1.5">
            {emailResult.exposedCategories.map((cat) => (
              <span
                key={cat}
                className="text-xs px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-200"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>
      )}

      {emailResult.breaches.length > 0 ? (
        <div className="space-y-3">
          {emailResult.breaches.map((b, idx) => (
            <div
              key={`${b.name}-${idx}`}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <h4 className="text-sm font-bold text-white">{b.name}</h4>
                  {b.isIndonesian && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300">
                      Platform Indonesia / Regional
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  {b.domain && <span>{b.domain}</span>}
                  <span>•</span>
                  <span className="text-amber-300">{b.year}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-3">{b.description}</p>

              <div className="flex flex-wrap items-center gap-1.5">
                {b.exposedData.map((d) => (
                  <span
                    key={d}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/80 text-slate-300"
                  >
                    {d}
                  </span>
                ))}
                {b.records > 0 && (
                  <span className="ml-auto text-[11px] font-mono text-slate-400">
                    {b.records.toLocaleString('id-ID')} akun terdampak
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        emailResult.sourceStatus === 'live' && (
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-4 text-xs text-emerald-200 leading-relaxed">
            Kabar baik! Alamat email ini tidak terdeteksi di indeks kebocoran publik XposedOrNot.
            Meski demikian, tetap periksa insiden regional Indonesia di katalog bawah (seperti BPJS/SIM/e-commerce)
            dan aktifkan 2FA pada seluruh akun penting Anda.
          </div>
        )
      )}
    </div>
  );
}
