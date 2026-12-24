# TraceScope

**Personal Digital Footprint & Data Breach Checker (with Indonesian Regional Context)**

Live URL: [https://tracescope.pages.dev](https://tracescope.pages.dev)

## Fitur Utama

- **Cek Kebocoran Email (Realtime)**: Integrasi dengan *XposedOrNot Public Breach Intelligence* melalui Cloudflare Pages Function (`/api/breach`), menandai insiden kebocoran platform Indonesia/regional.
- **Pemindaian Jejak Username (WhatsMyName / Sherlock Concept)**: Memindai keberadaan username secara paralel di 18 platform publik (GitHub, GitLab, Reddit, Dev.to, Hacker News, Bluesky, Telegram, Linktree, Medium, Steam, Roblox, Chess.com, npm, PyPI, Keybase, Gravatar, Scratch, Codeforces) serta tautan audit cepat untuk platform anti-bot populer Indonesia (Instagram, TikTok, X, Facebook, LinkedIn, Kaskus, Tokopedia, Shopee).
- **Analisis Eksposur Nomor HP Indonesia (100% Lokal di Browser)**: Deteksi operator seluler Indonesia, validasi format, dan pemetaan risiko terhadap insiden kebocoran nomor HP di Indonesia tanpa pernah mengirim nomor HP ke server.
- **Cek Kebocoran Password (k-Anonymity)**: Menggunakan SHA-1 lokal di browser; hanya 5 karakter pertama hash yang dikirim ke API *Have I Been Pwned*.
- **Skor Risiko Privasi (0–100) & Checklist Pengamanan Interaktif**: Menghitung skor risiko lintas 4 pilar, menurunkan skor secara dinamis saat checklist dicentang, dan menyediakan tombol bagikan skor secara anonim.
- **Katalog Insiden Kebocoran Data Indonesia**: Referensi interaktif insiden kebocoran besar di Indonesia (BPJS Kesehatan, Registrasi SIM Card, Tokopedia, IndiHome, Bukalapak, PLN, BSI, PDNS, Cermati, dll.) lengkap dengan langkah mitigasi lokal.

## Arsitektur & Pengembangan Lokal

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend (Edge)**: Cloudflare Pages Functions (`functions/api/breach.ts`, `functions/api/username.ts`)
- **Privasi**: Zero-Storage (tanpa database log input pengguna)

```bash
npm install
npm run dev
```
