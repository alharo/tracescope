import type {
  ChecklistAction,
  EmailBreachResponse,
  IndonesianBreachRecord,
  PasswordCheckResult,
  PhoneCarrierInfo,
  PrivacyScoreBreakdown,
  UsernameScanResponse,
} from '../types';
import { maskIdentifier, normalizeIndonesianPhone } from '../utils/crypto';

export const INDONESIAN_BREACH_CATALOG: IndonesianBreachRecord[] = [
  {
    id: 'bpjs-2021',
    platform: 'BPJS Kesehatan',
    year: 2021,
    sector: 'Pemerintahan & Publik',
    scale: '~279 Juta Data',
    severity: 'kritis',
    exposedFields: ['NIK / KTP', 'Nama Lengkap', 'Nomor HP', 'Email', 'Alamat', 'Tanggal Lahir'],
    summary:
      'Salah satu insiden kebocoran data kependudukan terbesar di Indonesia yang mencakup NIK, alamat, serta nomor telepon peserta.',
    mitigation:
      'Waspadai panggilan mengatasnamakan instansi resmi, cek SLIK OJK secara berkala untuk mencegah penyalahgunaan NIK untuk pinjaman ilegal.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'sim-card-2022',
    platform: 'Registrasi SIM Card Prabayar',
    year: 2022,
    sector: 'Telekomunikasi',
    scale: '~1,3 Miliar Baris',
    severity: 'kritis',
    exposedFields: ['NIK', 'Nomor HP', 'Provider Seluler', 'Tanggal Registrasi'],
    summary:
      'Dugaan kebocoran database registrasi kartu SIM prabayar yang mengaitkan nomor HP aktif dengan NIK penduduk.',
    mitigation:
      'Aktifkan SIM PIN di pengaturan HP, waspadai modus SIM Swap, dan jangan pernah membagikan kode OTP lewat telepon atau WhatsApp.',
    affectsPhone: true,
    affectsEmail: false,
  },
  {
    id: 'tokopedia-2020',
    platform: 'Tokopedia',
    year: 2020,
    sector: 'E-Commerce',
    scale: '~91 Juta Akun',
    severity: 'kritis',
    exposedFields: ['Email', 'Nama Lengkap', 'Nomor HP', 'Password Hash', 'Tanggal Lahir'],
    summary:
      'Kebocoran besar pada akun pengguna e-commerce yang berisi kombinasi email, nomor HP, dan hash kata sandi.',
    mitigation:
      'Segera ganti password jika masih memakai sandi lama dari 2020, aktifkan verifikasi 2 langkah (Google Authenticator/Passkey), dan cek perangkat tertaut.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'indihome-2022',
    platform: 'IndiHome / Telkom',
    year: 2022,
    sector: 'Telekomunikasi',
    scale: '~26 Juta Riwayat',
    severity: 'tinggi',
    exposedFields: ['NIK', 'Email', 'Nama', 'Riwayat Browsing', 'Jenis Kelamin'],
    summary:
      'Kebocoran log riwayat penelusuran internet pelanggan beserta identitas NIK dan alamat email terdaftar.',
    mitigation:
      'Gunakan DNS terenkripsi (DoH/DoT seperti 1.1.1.1 atau NextDNS) dan waspadai email pemerasan/phishing yang memanfaatkan data pribadi.',
    affectsPhone: false,
    affectsEmail: true,
  },
  {
    id: 'bukalapak-2019',
    platform: 'Bukalapak',
    year: 2019,
    sector: 'E-Commerce',
    scale: '~13 Juta Akun',
    severity: 'tinggi',
    exposedFields: ['Email', 'Username', 'Password Hash', 'Salt'],
    summary:
      'Insiden kebocoran data akun lama yang memengaruhi jutaan pengguna e-commerce di Indonesia.',
    mitigation:
      'Pastikan password yang pernah dipakai di Bukalapak tidak digunakan ulang di email utama, m-banking, atau dompet digital.',
    affectsPhone: false,
    affectsEmail: true,
  },
  {
    id: 'pln-2022',
    platform: 'PLN (Pelanggan Listrik)',
    year: 2022,
    sector: 'Pemerintahan & Publik',
    scale: '~17 Juta Pelanggan',
    severity: 'tinggi',
    exposedFields: ['ID Pelanggan', 'Nama', 'Alamat', 'Tipe Energi', 'Meteran'],
    summary:
      'Data identitas pelanggan listrik beserta alamat rumah sempat beredar di forum publik.',
    mitigation:
      'Waspadai penipuan kurir paket COD fiktif atau tagihan listrik palsu yang menyebutkan alamat lengkap Anda secara akurat.',
    affectsPhone: false,
    affectsEmail: false,
  },
  {
    id: 'bsi-2023',
    platform: 'Bank Syariah Indonesia (BSI)',
    year: 2023,
    sector: 'Fintech & Perbankan',
    scale: '~15 Juta Data Nasabah',
    severity: 'kritis',
    exposedFields: ['Nama', 'Nomor HP', 'Alamat', 'Saldo / Info Rekening', 'Dokumen Internal'],
    summary:
      'Serangan ransomware LockBit yang mengekspose sebagian data nasabah dan dokumen internal perbankan.',
    mitigation:
      'Waspadai modus penipuan WhatsApp mengaku CS bank (file APK undangan/resi/tarif transfer), aktifkan notifikasi transaksi realtime.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'pdns-2024',
    platform: 'PDNS 2 (Pusat Data Nasional)',
    year: 2024,
    sector: 'Pemerintahan & Publik',
    scale: '200+ Instansi Terdampak',
    severity: 'kritis',
    exposedFields: ['Data Layanan Publik', 'Dokumen Administrasi', 'Identitas Layanan'],
    summary:
      'Serangan ransomware Brain Cipher yang melumpuhkan ratusan layanan publik digital nasional pada pertengahan 2024.',
    mitigation:
      'Audit ulang password akun layanan publik (SSCASN, Imigrasi, dll.) dan aktifkan MFA di akun email yang terdaftar pada layanan pemerintah.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'bhinneka-2020',
    platform: 'Bhinneka.com',
    year: 2020,
    sector: 'E-Commerce',
    scale: '~1,2 Juta Akun',
    severity: 'tinggi',
    exposedFields: ['Email', 'Nama', 'Nomor HP', 'Alamat', 'Password Hash'],
    summary:
      'Kebocoran data pelanggan toko elektronik dan ritel online yang dijual di forum peretas.',
    mitigation:
      'Ganti password akun lama dan hapus metode pembayaran tersimpan jika akun sudah tidak digunakan.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'reddoorz-2020',
    platform: 'RedDoorz',
    year: 2020,
    sector: 'Hospitality',
    scale: '~5,8 Juta Pengguna',
    severity: 'sedang',
    exposedFields: ['Email', 'Nama', 'Nomor HP', 'Password Hash'],
    summary:
      'Kebocoran database pelanggan jaringan hotel regional Asia Tenggara termasuk jutaan pengguna Indonesia.',
    mitigation:
      'Perbarui kata sandi akun booking perjalanan dan aktifkan peringatan login pada email utama Anda.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'cermati-2020',
    platform: 'Cermati.com',
    year: 2020,
    sector: 'Fintech & Perbankan',
    scale: '~2,9 Juta Pengguna',
    severity: 'kritis',
    exposedFields: ['NIK', 'NPWP', 'Email', 'Nomor HP', 'Info Penghasilan', 'Nama Ibu Kandung'],
    summary:
      'Kebocoran data sensitif finansial dari platform agregator produk keuangan di Indonesia.',
    mitigation:
      'Sangat penting: pantau riwayat kredit di iDebku SLIK OJK dan berhati-hati terhadap verifikasi telepon yang menanyakan nama ibu kandung.',
    affectsPhone: true,
    affectsEmail: true,
  },
  {
    id: 'kreditplus-2020',
    platform: 'KreditPlus',
    year: 2020,
    sector: 'Fintech & Perbankan',
    scale: '~890 Ribu Nasabah',
    severity: 'kritis',
    exposedFields: ['KTP', 'Nomor HP', 'Email', 'Alamat', 'Data Pekerjaan & Keluarga'],
    summary:
      'Database pengajuan kredit nasabah sempat diperjualbelikan, termasuk data kontak darurat dan KTP.',
    mitigation:
      'Waspadai penagihan fiktif atau tawaran pinjaman online ilegal yang mengetahui data pribadi Anda secara detail.',
    affectsPhone: true,
    affectsEmail: true,
  },
];

const CARRIER_PREFIXES: { prefixes: string[]; carrier: string }[] = [
  { prefixes: ['0811', '0812', '0813', '0821', '0822', '0823', '0852', '0853'], carrier: 'Telkomsel' },
  { prefixes: ['0851'], carrier: 'Telkomsel / By.U' },
  { prefixes: ['0814', '0815', '0816', '0855', '0856', '0857', '0858'], carrier: 'Indosat Ooredoo Hutchison (IM3)' },
  { prefixes: ['0895', '0896', '0897', '0898', '0899'], carrier: 'Tri (Indosat Hutchison)' },
  { prefixes: ['0817', '0818', '0819', '0859', '0877', '0878'], carrier: 'XL Axiata' },
  { prefixes: ['0831', '0832', '0833', '0838'], carrier: 'AXIS (XL Axiata)' },
  { prefixes: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'], carrier: 'Smartfren' },
];

export function analyzeIndonesianPhone(raw: string): PhoneCarrierInfo {
  const normalized = normalizeIndonesianPhone(raw);
  const prefix = normalized.slice(0, 4);
  const match = CARRIER_PREFIXES.find((c) => c.prefixes.includes(prefix));
  const isValidIndonesian = /^08[1-9][0-9]{7,11}$/.test(normalized);

  const riskNotes: string[] = [
    'Demi kepatuhan hukum & privasi (UU PDP), TraceScope tidak menyimpan atau memperdagangkan database mentah nomor HP bocor.',
    'Nomor seluler Indonesia yang aktif sebelum 2022 memiliki probabilitas paparan tinggi akibat insiden kebocoran massal registrasi SIM Card, BPJS Kesehatan, dan e-commerce besar.',
    'Nomor HP adalah target utama penipuan WhatsApp (file .APK palsu), phising SMS, dan percobaan SIM Swap untuk mengambil alih kode OTP.',
  ];

  return {
    normalized,
    masked: maskIdentifier(normalized, 'phone'),
    prefix,
    carrier: match ? match.carrier : isValidIndonesian ? 'Operator Seluler Indonesia' : 'Format Non-Seluler / Tidak Dikenal',
    isValidIndonesian,
    riskNotes,
  };
}

export function calculatePrivacyScore(params: {
  emailResult?: EmailBreachResponse | null;
  usernameResult?: UsernameScanResponse | null;
  phoneInfo?: PhoneCarrierInfo | null;
  passwordResult?: PasswordCheckResult | null;
}): PrivacyScoreBreakdown {
  const { emailResult, usernameResult, phoneInfo, passwordResult } = params;

  let breachScore = 0;
  let footprintScore = 0;
  let credentialScore = 0;
  let socialEngScore = 0;

  // 1. Breach exposure (max 35)
  if (emailResult) {
    if (emailResult.breachCount > 0) {
      breachScore = Math.min(35, 12 + emailResult.breachCount * 5);
      const hasIndonesian = emailResult.breaches.some((b) => b.isIndonesian);
      if (hasIndonesian) breachScore = Math.min(35, breachScore + 6);
    } else if (emailResult.sourceStatus === 'live') {
      breachScore = 4;
    } else {
      breachScore = 10;
    }
  } else if (phoneInfo) {
    breachScore = phoneInfo.isValidIndonesian ? 22 : 10;
  }

  // 2. Public digital footprint (max 25)
  if (usernameResult) {
    const found = usernameResult.foundCount;
    const highExposure = usernameResult.results.filter(
      (r) => r.status === 'found' && r.exposureLevel === 'high'
    ).length;
    footprintScore = Math.min(25, found * 3 + highExposure * 2);
  } else if (emailResult) {
    footprintScore = emailResult.breachCount > 0 ? 10 : 5;
  }

  // 3. Credential exposure (max 25)
  if (passwordResult) {
    credentialScore = passwordResult.leaked ? 25 : 2;
  } else if (emailResult) {
    const cats = emailResult.exposedCategories.join(' ').toLowerCase();
    if (cats.includes('password') || cats.includes('pass')) {
      credentialScore = 22;
    } else if (emailResult.breachCount > 0) {
      credentialScore = 12;
    } else {
      credentialScore = 4;
    }
  } else if (phoneInfo) {
    credentialScore = 12;
  }

  // 4. Social engineering / phishing surface (max 15)
  if (emailResult && emailResult.breachCount > 0) {
    const cats = emailResult.exposedCategories.join(' ').toLowerCase();
    socialEngScore = 6;
    if (cats.includes('phone') || cats.includes('address') || cats.includes('name')) {
      socialEngScore = 14;
    }
  } else if (phoneInfo) {
    socialEngScore = 13;
  } else if (usernameResult && usernameResult.foundCount >= 4) {
    socialEngScore = 10;
  } else {
    socialEngScore = 4;
  }

  const total = Math.min(100, Math.max(5, breachScore + footprintScore + credentialScore + socialEngScore));

  let level: PrivacyScoreBreakdown['level'] = 'Rendah';
  let summary = 'Paparan digital Anda tergolong rendah. Tetap pertahankan kebiasaan keamanan seperti 2FA dan sandi unik.';
  if (total >= 75) {
    level = 'Kritis';
    summary =
      'Eksposur identitas Anda tinggi. Segera ganti kata sandi yang pernah bocor, aktifkan 2FA berbasis aplikasi, dan audit akun lama.';
  } else if (total >= 50) {
    level = 'Tinggi';
    summary =
      'Ditemukan beberapa titik kebocoran atau jejak publik yang memudahkan profiling/phishing. Ikuti checklist pengamanan di bawah.';
  } else if (total >= 28) {
    level = 'Sedang';
    summary =
      'Ada sebagian jejak digital yang terlihat secara publik. Anda dapat menekan risiko dengan mudah dalam 10 menit.';
  }

  return {
    score: total,
    level,
    summary,
    pillars: [
      { label: 'Kebocoran Data', score: breachScore, max: 35 },
      { label: 'Jejak Publik', score: footprintScore, max: 25 },
      { label: 'Risiko Kredensial', score: credentialScore, max: 25 },
      { label: 'Target Phishing', score: socialEngScore, max: 15 },
    ],
  };
}

export function generateActionChecklist(params: {
  emailResult?: EmailBreachResponse | null;
  usernameResult?: UsernameScanResponse | null;
  phoneInfo?: PhoneCarrierInfo | null;
  passwordResult?: PasswordCheckResult | null;
}): ChecklistAction[] {
  const actions: ChecklistAction[] = [];

  if (params.passwordResult?.leaked || (params.emailResult && params.emailResult.breachCount > 0)) {
    actions.push({
      id: 'rotate-passwords',
      title: 'Ganti Password Unik & Gunakan Password Manager',
      description:
        'Jangan pernah memakai password yang sama di dua situs. Gunakan Bitwarden, 1Password, atau Proton Pass untuk membuat sandi acak 16+ karakter.',
      priority: 'kritis',
      impactPoints: 22,
      category: 'Kredensial',
      link: { label: 'Coba Bitwarden Gratis', url: 'https://bitwarden.com' },
    });
  }

  actions.push({
    id: 'enable-2fa',
    title: 'Aktifkan 2FA Berbasis Aplikasi / Passkey (Bukan SMS)',
    description:
      'Gunakan Google Authenticator, Ente Auth, atau Passkey pada email utama, e-commerce, dan media sosial agar akun tetap aman meski password bocor.',
    priority: 'kritis',
    impactPoints: 18,
    category: 'Autentikasi',
  });

  if (params.usernameResult && params.usernameResult.foundCount > 0) {
    actions.push({
      id: 'cleanup-old-accounts',
      title: `Audit & Hapus ${params.usernameResult.foundCount} Akun Lama yang Tidak Terpakai`,
      description:
        'Username yang seragam di banyak situs memudahkan doxing dan korelasi identitas. Hapus akun lama atau ubah handle agar tidak saling terhubung.',
      priority: 'tinggi',
      impactPoints: 14,
      category: 'Jejak Digital',
      link: { label: 'Panduan Hapus Akun (JustDeleteMe)', url: 'https://justdeleteme.xyz' },
    });
  }

  if (params.phoneInfo || (params.emailResult && params.emailResult.breachCount > 0)) {
    actions.push({
      id: 'sim-pin-wa',
      title: 'Aktifkan PIN Verifikasi 2 Langkah WhatsApp & SIM PIN',
      description:
        'Lindungi nomor HP Indonesia Anda dari pembajakan WhatsApp dan SIM Swap. Selalu abaikan file .APK (undangan/resi/tagihan) dari nomor tak dikenal.',
      priority: 'tinggi',
      impactPoints: 12,
      category: 'Keamanan Nomor HP',
    });
  }

  actions.push({
    id: 'check-slik-ojk',
    title: 'Cek Riwayat Kredit di iDebku SLIK OJK',
    description:
      'Khusus warga Indonesia: pastikan NIK Anda dari kebocoran data publik tidak disalahgunakan oleh pihak tak bertanggung jawab untuk pinjaman ilegal.',
    priority: 'sedang',
    impactPoints: 10,
    category: 'Proteksi NIK Indonesia',
    link: { label: 'Buka iDebku OJK', url: 'https://idebku.ojk.go.id' },
  });

  actions.push({
    id: 'email-alias',
    title: 'Gunakan Email Alias untuk Pendaftaran Baru',
    description:
      'Pisahkan email utama (untuk perbankan & pajak) dari email belanja/forum menggunakan fitur Hide My Email, SimpleLogin, atau Firefox Relay.',
    priority: 'sedang',
    impactPoints: 8,
    category: 'Privasi Email',
  });

  return actions;
}
