import type {
  BreachCatalogRecord,
  ChecklistAction,
  EmailBreachResponse,
  Language,
  PasswordCheckResult,
  PhoneCarrierInfo,
  PrivacyScoreBreakdown,
  UsernameScanResponse,
} from '../types';
import { maskIdentifier, normalizeIndonesianPhone } from '../utils/crypto';

export const INDONESIAN_BREACH_CATALOG: BreachCatalogRecord[] = [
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

const ID_CARRIER_PREFIXES: { prefixes: string[]; carrier: string }[] = [
  { prefixes: ['0811', '0812', '0813', '0821', '0822', '0823', '0852', '0853'], carrier: 'Telkomsel' },
  { prefixes: ['0851'], carrier: 'Telkomsel / By.U' },
  { prefixes: ['0814', '0815', '0816', '0855', '0856', '0857', '0858'], carrier: 'Indosat Ooredoo Hutchison (IM3)' },
  { prefixes: ['0895', '0896', '0897', '0898', '0899'], carrier: 'Tri (Indosat Hutchison)' },
  { prefixes: ['0817', '0818', '0819', '0859', '0877', '0878'], carrier: 'XL Axiata' },
  { prefixes: ['0831', '0832', '0833', '0838'], carrier: 'AXIS (XL Axiata)' },
  { prefixes: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'], carrier: 'Smartfren' },
];

const GLOBAL_COUNTRY_CODES: { code: string; region: string }[] = [
  { code: '+1', region: 'United States / Canada (+1)' },
  { code: '+44', region: 'United Kingdom (+44)' },
  { code: '+62', region: 'Indonesia (+62)' },
  { code: '+65', region: 'Singapore (+65)' },
  { code: '+60', region: 'Malaysia (+60)' },
  { code: '+61', region: 'Australia (+61)' },
  { code: '+81', region: 'Japan (+81)' },
  { code: '+82', region: 'South Korea (+82)' },
  { code: '+91', region: 'India (+91)' },
  { code: '+49', region: 'Germany (+49)' },
  { code: '+33', region: 'France (+33)' },
  { code: '+31', region: 'Netherlands (+31)' },
];

export function analyzePhone(raw: string, lang: Language): PhoneCarrierInfo {
  if (lang === 'en') {
    const cleaned = raw.trim();
    const digits = cleaned.replace(/\D/g, '');
    const withPlus = cleaned.startsWith('+') ? `+${digits}` : `+${digits}`;
    const matched = GLOBAL_COUNTRY_CODES.find((c) => withPlus.startsWith(c.code));
    const isValid = digits.length >= 8 && digits.length <= 15;
    const masked =
      digits.length >= 7 ? `+${digits.slice(0, 3)}-****-${digits.slice(-3)}` : cleaned;

    return {
      normalized: withPlus,
      masked,
      prefix: matched ? matched.code : `+${digits.slice(0, 2)}`,
      carrier: matched ? matched.region : isValid ? 'International Mobile Number' : 'Unrecognized Number',
      isValid,
      regionLabel: matched ? matched.region : 'Global',
      riskNotes: [
        'For privacy and legal compliance (GDPR / CCPA), TraceScope never stores or distributes raw leaked phone number databases.',
        'Mobile numbers active prior to 2021 have high global exposure probability due to landmark leaks like Facebook (533M), LinkedIn (700M), and data broker scrapes.',
        'Phone numbers are prime vectors for smishing (SMS phishing), WhatsApp/Telegram impersonation, and SIM-swap attacks targeting SMS 2FA codes.',
      ],
    };
  }

  const normalized = normalizeIndonesianPhone(raw);
  const prefix = normalized.slice(0, 4);
  const match = ID_CARRIER_PREFIXES.find((c) => c.prefixes.includes(prefix));
  const isValid = /^08[1-9][0-9]{7,11}$/.test(normalized);

  return {
    normalized,
    masked: maskIdentifier(normalized, 'phone'),
    prefix,
    carrier: match
      ? match.carrier
      : isValid
      ? 'Operator Seluler Indonesia'
      : 'Format Non-Seluler / Tidak Dikenal',
    isValid,
    regionLabel: 'Indonesia',
    riskNotes: [
      'Demi kepatuhan hukum & privasi (UU PDP), TraceScope tidak menyimpan atau memperdagangkan database mentah nomor HP bocor.',
      'Nomor seluler Indonesia yang aktif sebelum 2022 memiliki probabilitas paparan tinggi akibat insiden kebocoran massal registrasi SIM Card, BPJS Kesehatan, dan e-commerce besar.',
      'Nomor HP adalah target utama penipuan WhatsApp (file .APK palsu), phising SMS, dan percobaan SIM Swap untuk mengambil alih kode OTP.',
    ],
  };
}

export function calculatePrivacyScore(
  params: {
    emailResult?: EmailBreachResponse | null;
    usernameResult?: UsernameScanResponse | null;
    phoneInfo?: PhoneCarrierInfo | null;
    passwordResult?: PasswordCheckResult | null;
  },
  lang: Language
): PrivacyScoreBreakdown {
  const { emailResult, usernameResult, phoneInfo, passwordResult } = params;

  let breachScore = 0;
  let footprintScore = 0;
  let credentialScore = 0;
  let socialEngScore = 0;

  if (emailResult) {
    if (emailResult.breachCount > 0) {
      breachScore = Math.min(35, 12 + emailResult.breachCount * 5);
      const hasIndonesian = emailResult.breaches.some((b) => b.isIndonesian);
      if (lang === 'id' && hasIndonesian) breachScore = Math.min(35, breachScore + 6);
    } else if (emailResult.sourceStatus === 'live') {
      breachScore = 4;
    } else {
      breachScore = 10;
    }
  } else if (phoneInfo) {
    breachScore = phoneInfo.isValid ? 22 : 10;
  }

  if (usernameResult) {
    const found = usernameResult.foundCount;
    const highExposure = usernameResult.results.filter(
      (r) => r.status === 'found' && r.exposureLevel === 'high'
    ).length;
    footprintScore = Math.min(25, found * 3 + highExposure * 2);
  } else if (emailResult) {
    footprintScore = emailResult.breachCount > 0 ? 10 : 5;
  }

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

  const total = Math.min(
    100,
    Math.max(5, breachScore + footprintScore + credentialScore + socialEngScore)
  );

  let levelKey: PrivacyScoreBreakdown['levelKey'] = 'low';
  if (total >= 75) levelKey = 'critical';
  else if (total >= 50) levelKey = 'high';
  else if (total >= 28) levelKey = 'medium';

  const summaries: Record<Language, Record<PrivacyScoreBreakdown['levelKey'], string>> = {
    id: {
      critical:
        'Eksposur identitas Anda tinggi. Segera ganti kata sandi yang pernah bocor, aktifkan 2FA berbasis aplikasi, dan audit akun lama.',
      high: 'Ditemukan beberapa titik kebocoran atau jejak publik yang memudahkan profiling/phishing. Ikuti checklist pengamanan di bawah.',
      medium:
        'Ada sebagian jejak digital yang terlihat secara publik. Anda dapat menekan risiko dengan mudah dalam 10 menit.',
      low: 'Paparan digital Anda tergolong rendah. Tetap pertahankan kebiasaan keamanan seperti 2FA dan sandi unik.',
    },
    en: {
      critical:
        'Your identity exposure is critical. Immediately rotate compromised passwords, enable app-based 2FA/Passkeys, and audit legacy accounts.',
      high: 'Multiple breach vectors or public profiles were detected, increasing profiling and phishing risk. Follow the hardening checklist below.',
      medium:
        'Some of your digital footprint is publicly visible. You can meaningfully reduce your risk in under 10 minutes.',
      low: 'Your public exposure is low. Keep maintaining strong security hygiene with unique passwords and 2FA.',
    },
  };

  const pillarLabels =
    lang === 'en'
      ? ['Data Breaches', 'Public Footprint', 'Credential Risk', 'Phishing Surface']
      : ['Kebocoran Data', 'Jejak Publik', 'Risiko Kredensial', 'Target Phishing'];

  return {
    score: total,
    levelKey,
    summary: summaries[lang][levelKey],
    pillars: [
      { label: pillarLabels[0], score: breachScore, max: 35 },
      { label: pillarLabels[1], score: footprintScore, max: 25 },
      { label: pillarLabels[2], score: credentialScore, max: 25 },
      { label: pillarLabels[3], score: socialEngScore, max: 15 },
    ],
  };
}

export function generateActionChecklist(
  params: {
    emailResult?: EmailBreachResponse | null;
    usernameResult?: UsernameScanResponse | null;
    phoneInfo?: PhoneCarrierInfo | null;
    passwordResult?: PasswordCheckResult | null;
  },
  lang: Language
): ChecklistAction[] {
  const actions: ChecklistAction[] = [];

  if (lang === 'en') {
    if (params.passwordResult?.leaked || (params.emailResult && params.emailResult.breachCount > 0)) {
      actions.push({
        id: 'rotate-passwords',
        title: 'Rotate Compromised Passwords & Use a Password Manager',
        description:
          'Never reuse passwords across sites. Use Bitwarden, 1Password, or Proton Pass to generate unique 16+ character passwords.',
        priority: 'kritis',
        impactPoints: 22,
        category: 'Credentials',
        link: { label: 'Try Bitwarden Free', url: 'https://bitwarden.com' },
      });
    }

    actions.push({
      id: 'enable-2fa',
      title: 'Enable App-Based 2FA or Passkeys (Avoid SMS 2FA)',
      description:
        'Use an authenticator app (Ente Auth, Google Authenticator, 1Password) or hardware Passkeys on your primary email, banking, and social accounts.',
      priority: 'kritis',
      impactPoints: 18,
      category: 'Authentication',
    });

    if (params.usernameResult && params.usernameResult.foundCount > 0) {
      actions.push({
        id: 'cleanup-old-accounts',
        title: `Audit & Delete ${params.usernameResult.foundCount} Unused Public Accounts`,
        description:
          'Reusing the same handle across platforms makes identity correlation and doxing trivial. Delete dormant accounts or randomize handles.',
        priority: 'tinggi',
        impactPoints: 14,
        category: 'Digital Footprint',
        link: { label: 'Account Deletion Directory (JustDeleteMe)', url: 'https://justdeleteme.xyz' },
      });
    }

    if (params.phoneInfo || (params.emailResult && params.emailResult.breachCount > 0)) {
      actions.push({
        id: 'sim-pin-wa',
        title: 'Set a Carrier Port-Out PIN & SIM Lock',
        description:
          'Contact your mobile carrier to enable a port-out PIN / Number Lock to stop SIM-swap hijackers from intercepting your calls and texts.',
        priority: 'tinggi',
        impactPoints: 12,
        category: 'Mobile Security',
      });
    }

    actions.push({
      id: 'credit-freeze',
      title: 'Freeze Your Credit Reports & Monitor Identity Theft',
      description:
        'If your national ID, SSN, or home address was exposed in a major breach, placing a free credit freeze prevents unauthorized loans or credit lines.',
      priority: 'sedang',
      impactPoints: 10,
      category: 'Identity Protection',
    });

    actions.push({
      id: 'email-alias',
      title: 'Use Masked Email Aliases for New Sign-Ups',
      description:
        'Isolate your primary banking email from shopping and forum accounts using Hide My Email, SimpleLogin, or Firefox Relay.',
      priority: 'sedang',
      impactPoints: 8,
      category: 'Email Privacy',
    });

    return actions;
  }

  // Indonesian checklist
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
