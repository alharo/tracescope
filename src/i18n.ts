import type { Language } from './types';

export const TRANSLATIONS = {
  id: {
    pageTitle: 'TraceScope — Cek Jejak Digital & Kebocoran Data Indonesia',
    badgeRegion: 'ID Regional',
    navScanner: 'Pemindai',
    navCatalog: 'Katalog Kebocoran ID',
    navPrivacy: 'Zero-Storage Privacy',
    zeroStorageBadge: 'Tanpa Simpan Data',
    heroBadge: 'Personal Digital Footprint & Breach Checker',
    heroTitlePrefix: 'Apakah Data & Jejak Digital Anda',
    heroTitleAccent: 'Sudah Terekspos?',
    heroSubtitle:
      'Periksa apakah email, username, nomor HP, atau password Anda pernah muncul di kebocoran data publik maupun tersebar di berbagai platform internet — dilengkapi konteks insiden Indonesia & Skor Risiko Privasi.',
    modes: {
      email: { label: 'Email', placeholder: 'nama@email.com' },
      username: { label: 'Username', placeholder: 'contoh: budisantoso atau torvalds' },
      phone: { label: 'Nomor HP (ID)', placeholder: 'contoh: 0812-3456-7890 atau +62812...' },
      password: { label: 'Cek Password', placeholder: 'Masukkan sandi (hanya 5 char hash dikirim)' },
    },
    scanButton: 'Pindai Sekarang',
    scanningButton: 'Memindai...',
    alsoScanHandle: 'Sekaligus pindai jejak username dari nama depan email di 18 platform publik',
    localHashLabel: 'SHA-256 Lokal:',
    privacyActiveLabel: 'Proteksi Privasi Aktif: Hashing Lokal & Zero-Storage',
    quickTry: 'Coba cepat:',
    demoPhone: '0812-3456-7890',
    loadingTitle: 'Sedang Memindai Jejak Digital…',
    loadingSubtitle:
      'Memeriksa indeks kebocoran data publik dan keberadaan akun di berbagai platform secara realtime.',
    errors: {
      empty: 'Masukkan data yang ingin diperiksa terlebih dahulu.',
      invalidEmail: 'Format alamat email tidak valid. Contoh: nama@domain.com',
      invalidUsername:
        'Username harus 2–39 karakter dan hanya boleh berisi huruf, angka, titik, strip, atau underscore.',
      invalidPhone: 'Masukkan nomor HP Indonesia yang valid (contoh: 0812-3456-7890).',
      generic: 'Terjadi kesalahan saat memindai.',
    },
    risk: {
      title: 'Skor Risiko Privasi',
      target: 'Target:',
      shareBtn: 'Bagikan Skor (Anonim)',
      copiedBtn: 'Ringkasan Disalin!',
      shareTooltip: 'Salin ringkasan skor tanpa membocorkan email/nomor HP Anda',
      outOf: '/ 100 Risiko',
      riskPrefix: 'Risiko',
      levels: { low: 'Rendah', medium: 'Sedang', high: 'Tinggi', critical: 'Kritis' },
      improved: (pts: number) => `↓ Turun ${pts} poin dari langkah checklist!`,
      shareHeader: '🛡️ Hasil Cek Privasi Digital saya di TraceScope:',
      shareScore: (score: number, label: string) => `• Skor Risiko: ${score}/100 (${label})`,
      shareBreaches: (n: number) =>
        n > 0 ? `• Kebocoran terdeteksi: ${n} insiden` : '• Kebocoran email: Tidak terdeteksi',
      shareProfiles: (n: number) => `• Jejak profil publik: ${n} platform`,
      shareCta:
        'Cek jejak digital & kebocoran datamu secara gratis & aman (zero-storage): https://tracescope.pages.dev',
    },
    breach: {
      pwdLeaked: (n: number) => `Password Ditemukan Bocor ${n.toLocaleString('id-ID')} Kali!`,
      pwdSafe: 'Password Tidak Ditemukan di Database Kebocoran Publik',
      pwdLeakedDesc:
        'Kata sandi ini pernah muncul di kumpulan kebocoran data publik (Have I Been Pwned). Jangan gunakan sandi ini di akun mana pun — segera ganti dengan sandi unik menggunakan password manager.',
      pwdSafeDesc:
        'Kata sandi ini tidak tercatat dalam daftar Pwned Passwords. Tetap pastikan sandi Anda panjang (12+ karakter), unik untuk setiap layanan, dan dilengkapi 2FA.',
      kAnonNote: (prefix: string, src: string) =>
        `k-Anonymity aktif: hanya prefix SHA-1 (${prefix}) yang dikirim ke ${src}.`,
      phoneTitle: 'Analisis Eksposur Nomor HP Indonesia',
      phoneCarrier: 'Operator:',
      phoneValid: 'Format Seluler ID Valid',
      phoneInvalid: 'Format Tidak Dikenal',
      phoneTransparency: 'Transparansi Privasi & Risiko Regional',
      phoneRelatedTitle: (n: number) =>
        `Insiden Besar di Indonesia yang Mengekspos Nomor HP (${n} Insiden)`,
      emailUnavailable: 'Pemeriksaan Kebocoran Sementara Terkendala',
      emailFound: (n: number) => `Ditemukan ${n} Insiden Kebocoran Data!`,
      emailClean: 'Tidak Ditemukan Kebocoran Data Publik',
      emailSource: 'Sumber:',
      emailPrivacyNote: 'Email diproses secara realtime tanpa disimpan di server TraceScope.',
      exposedCats: 'Kategori Data yang Terekspos',
      indonesianBadge: 'Platform Indonesia / Regional',
      affectedAccounts: (n: number) => `${n.toLocaleString('id-ID')} akun terdampak`,
      emailCleanDesc:
        'Kabar baik! Alamat email ini tidak terdeteksi di indeks kebocoran publik XposedOrNot. Meski demikian, tetap periksa insiden regional Indonesia di katalog bawah (seperti BPJS/SIM/e-commerce) dan aktifkan 2FA pada seluruh akun penting Anda.',
    },
    username: {
      title: 'Pemindaian Jejak Username:',
      subtitle: (found: number, total: number, sec: string) =>
        `Terdeteksi aktif di ${found} dari ${total} platform publik (${sec} dtk)`,
      onlyFound: 'Hanya tampilkan yang aktif',
      allCategory: 'Semua',
      categories: {
        Semua: 'Semua',
        Sosial: 'Sosial',
        Developer: 'Developer',
        Forum: 'Forum',
        Gaming: 'Gaming',
        Kreatif: 'Kreatif',
      } as Record<string, string>,
      statusFound: 'Aktif',
      statusUnknown: 'Cek Manual',
      statusNotFound: 'Tidak Ada',
      highExposure: 'Eksposur Tinggi',
      openProfile: 'Buka Profil',
      manualTitle: 'Verifikasi Cepat Platform Populer Indonesia (Anti-Bot)',
      manualDesc:
        'Platform berikut membatasi pemindaian otomatis. Klik langsung untuk memeriksa apakah username ini aktif di sana:',
    },
    checklist: {
      title: 'Panduan & Checklist Pengamanan',
      subtitle:
        'Centang langkah yang sudah Anda lakukan untuk melihat penurunan skor risiko secara langsung.',
      doneSuffix: 'selesai',
      riskReduction: (pts: number) => `-${pts} risiko`,
      priorities: { kritis: 'kritis', tinggi: 'tinggi', sedang: 'sedang' },
    },
    catalog: {
      eyebrow: 'Intelijen Regional Indonesia',
      title: 'Katalog Insiden Kebocoran Data di Indonesia',
      subtitle:
        'Referensi insiden kebocoran data publik besar yang memengaruhi pengguna internet Indonesia, jenis data yang terekspos, dan langkah mitigasi spesifik lokal.',
      searchPlaceholder: 'Cari platform, NIK, tahun...',
      allSector: 'Semua',
      scaleLabel: 'Skala:',
      severities: { kritis: 'kritis', tinggi: 'tinggi', sedang: 'sedang' },
      empty: (q: string) => `Tidak ada insiden yang cocok dengan pencarian "${q}".`,
    },
    privacy: {
      eyebrow: 'Arsitektur Privacy-First',
      title: 'Bagaimana TraceScope Menjaga Data Anda Tetap Aman?',
      cards: [
        {
          title: 'Zero-Storage & Tanpa Log',
          desc: 'TraceScope berjalan di atas Cloudflare Edge tanpa database penyimpanan input pengguna. Email, username, dan hasil pemindaian langsung hilang saat tab ditutup.',
        },
        {
          title: 'k-Anonymity & Hashing Lokal',
          desc: 'Untuk Cek Password, sandi Anda di-hash dengan SHA-1 di browser dan hanya 5 karakter pertama yang dikirim ke API Have I Been Pwned. Sandi asli tidak pernah meninggalkan perangkat Anda.',
        },
        {
          title: 'Kepatuhan Privasi Nomor HP',
          desc: 'Analisis nomor HP dilakukan 100% di sisi browser Anda tanpa dikirim ke server mana pun, sejalan dengan prinsip perlindungan data pribadi (UU PDP Indonesia).',
        },
      ],
    },
    footerRight:
      'Didukung oleh XposedOrNot, Have I Been Pwned (k-Anonymity), & Intelijen Insiden Regional Indonesia.',
  },

  en: {
    pageTitle: 'TraceScope — Personal Digital Footprint & Global Breach Checker',
    badgeRegion: 'Global Edition',
    navScanner: 'Scanner',
    navCatalog: 'Global Breach Catalog',
    navPrivacy: 'Zero-Storage Privacy',
    zeroStorageBadge: 'Zero-Storage',
    heroBadge: 'Personal Digital Footprint & Breach Checker',
    heroTitlePrefix: 'Has Your Personal Data & Digital Footprint',
    heroTitleAccent: 'Been Exposed?',
    heroSubtitle:
      'Check if your email, username, phone number, or password has appeared in public data breaches or across social platforms — powered by live OSINT scanning, Global Breach Intelligence & Privacy Risk Scoring.',
    modes: {
      email: { label: 'Email', placeholder: 'name@example.com' },
      username: { label: 'Username', placeholder: 'e.g. johndoe or torvalds' },
      phone: { label: 'Phone Number', placeholder: 'e.g. +1 415-555-0192 or +44...' },
      password: { label: 'Password Check', placeholder: 'Enter password (only 5 hash chars sent)' },
    },
    scanButton: 'Scan Now',
    scanningButton: 'Scanning...',
    alsoScanHandle: 'Also scan the username from the email prefix across 18 public platforms',
    localHashLabel: 'Local SHA-256:',
    privacyActiveLabel: 'Privacy Shield Active: Local Hashing & Zero-Storage',
    quickTry: 'Quick try:',
    demoPhone: '+1 415-555-0192',
    loadingTitle: 'Scanning Your Digital Footprint…',
    loadingSubtitle:
      'Querying public breach intelligence and checking account presence across platforms in real time.',
    errors: {
      empty: 'Please enter an email, username, phone number, or password first.',
      invalidEmail: 'Invalid email format. Example: name@domain.com',
      invalidUsername:
        'Username must be 2–39 characters and contain only letters, numbers, dots, hyphens, or underscores.',
      invalidPhone: 'Please enter a valid international phone number (e.g. +1 415-555-0192).',
      generic: 'An error occurred while scanning.',
    },
    risk: {
      title: 'Privacy Risk Score',
      target: 'Target:',
      shareBtn: 'Share Score (Anonymous)',
      copiedBtn: 'Summary Copied!',
      shareTooltip: 'Copy an anonymized summary without revealing your email or phone number',
      outOf: '/ 100 Risk',
      riskPrefix: 'Risk:',
      levels: { low: 'Low', medium: 'Moderate', high: 'High', critical: 'Critical' },
      improved: (pts: number) => `↓ Reduced by ${pts} pts from completed steps!`,
      shareHeader: '🛡️ My Digital Privacy Score on TraceScope:',
      shareScore: (score: number, label: string) => `• Risk Score: ${score}/100 (${label})`,
      shareBreaches: (n: number) =>
        n > 0 ? `• Data breaches detected: ${n} incidents` : '• Email breaches: None detected',
      shareProfiles: (n: number) => `• Public profiles found: ${n} platforms`,
      shareCta:
        'Check your digital footprint & data breaches safely (zero-storage): https://tracescope.pages.dev',
    },
    breach: {
      pwdLeaked: (n: number) => `Password Found in ${n.toLocaleString('en-US')} Public Breaches!`,
      pwdSafe: 'Password Not Found in Public Breach Databases',
      pwdLeakedDesc:
        'This password has appeared in public data breaches (Have I Been Pwned). Stop using it immediately and replace it with a unique password generated by a password manager.',
      pwdSafeDesc:
        'This password was not found in the Pwned Passwords database. Still ensure it is at least 12+ characters, unique per service, and protected with 2FA.',
      kAnonNote: (prefix: string, src: string) =>
        `k-Anonymity active: only the 5-char SHA-1 prefix (${prefix}) was sent to ${src}.`,
      phoneTitle: 'Global Phone Exposure Analysis',
      phoneCarrier: 'Region / Network:',
      phoneValid: 'Valid International Format',
      phoneInvalid: 'Unrecognized Format',
      phoneTransparency: 'Privacy Transparency & Global Phone Risk',
      phoneRelatedTitle: (n: number) =>
        `Major Global Breaches That Exposed Phone Numbers (${n} Incidents)`,
      emailUnavailable: 'Breach Check Temporarily Unavailable',
      emailFound: (n: number) => `Found in ${n} Public Data Breaches!`,
      emailClean: 'No Public Data Breaches Detected',
      emailSource: 'Source:',
      emailPrivacyNote: 'Processed in real time with zero retention on TraceScope servers.',
      exposedCats: 'Exposed Data Classes',
      indonesianBadge: 'Regional Platform',
      affectedAccounts: (n: number) => `${n.toLocaleString('en-US')} records affected`,
      emailCleanDesc:
        'Good news! This email address was not detected in the XposedOrNot public breach index. Even so, review the major global incidents below and keep 2FA enabled on all critical accounts.',
    },
    username: {
      title: 'Username Footprint Scan:',
      subtitle: (found: number, total: number, sec: string) =>
        `Detected active on ${found} of ${total} public platforms (${sec}s)`,
      onlyFound: 'Show active only',
      allCategory: 'All',
      categories: {
        Semua: 'All',
        Sosial: 'Social',
        Developer: 'Developer',
        Forum: 'Forum',
        Gaming: 'Gaming',
        Kreatif: 'Creative',
      } as Record<string, string>,
      statusFound: 'Active',
      statusUnknown: 'Check Manually',
      statusNotFound: 'Not Found',
      highExposure: 'High Exposure',
      openProfile: 'Open Profile',
      manualTitle: 'Quick Manual Audit for Major Anti-Bot Platforms',
      manualDesc:
        'These platforms block automated probes. Click directly to check if this username is publicly active there:',
    },
    checklist: {
      title: 'Interactive Security Hardening Checklist',
      subtitle:
        'Check off the steps you complete to watch your projected privacy risk score drop in real time.',
      doneSuffix: 'completed',
      riskReduction: (pts: number) => `-${pts} risk`,
      priorities: { kritis: 'critical', tinggi: 'high', sedang: 'medium' },
    },
    catalog: {
      eyebrow: 'Global Breach Intelligence',
      title: 'Major Global Data Breach Catalog',
      subtitle:
        'Curated reference of landmark global public data breaches, exposed identity classes, and practical mitigation actions.',
      searchPlaceholder: 'Search platform, SSN, year...',
      allSector: 'All',
      scaleLabel: 'Scale:',
      severities: { kritis: 'critical', tinggi: 'high', sedang: 'medium' },
      empty: (q: string) => `No incidents matched your search "${q}".`,
    },
    privacy: {
      eyebrow: 'Privacy-First Architecture',
      title: 'How TraceScope Keeps Your Data Safe',
      cards: [
        {
          title: 'Zero-Storage & No Logs',
          desc: 'TraceScope runs on Cloudflare Edge with no user-input database. Your email, username, and scan results vanish as soon as you close the tab.',
        },
        {
          title: 'k-Anonymity & Local Hashing',
          desc: 'For Password Checks, your password is hashed with SHA-1 locally in your browser and only the first 5 characters are sent to Have I Been Pwned. Your raw password never leaves your device.',
        },
        {
          title: 'Client-Side Phone Privacy',
          desc: 'Phone number analysis runs 100% locally in your browser and is never transmitted to any server, respecting global data protection standards (GDPR / CCPA).',
        },
      ],
    },
    footerRight:
      'Powered by XposedOrNot, Have I Been Pwned (k-Anonymity), & Global Breach Intelligence.',
  },
} as const;

export function getCopy(lang: Language) {
  return TRANSLATIONS[lang];
}
