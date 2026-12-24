export interface Env {}

interface BreachItem {
  name: string;
  domain: string;
  year: string;
  industry: string;
  records: number;
  exposedData: string[];
  description: string;
  passwordRisk: string;
  isIndonesian: boolean;
}

const INDONESIAN_KEYWORDS = [
  'tokopedia',
  'bukalapak',
  'bhinneka',
  'bpjs',
  'indihome',
  'telkom',
  'cermati',
  'reddoorz',
  'kreditplus',
  'kaskus',
  'shopee',
  'blibli',
  'lazada',
  'gojek',
  'grab',
  'ovo',
  'dana',
  'bri',
  'bca',
  'bsi',
  'pln',
  'pertamina',
  'pedulilindungi',
  'kominfo',
  'indonesia',
  '.co.id',
  '.go.id',
  '.id',
];

function isIndonesianBreach(name: string, domain: string): boolean {
  const hay = `${name} ${domain}`.toLowerCase();
  return INDONESIAN_KEYWORDS.some((kw) => hay.includes(kw));
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export const onRequestOptions: PagesFunction<Env> = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = (await context.request.json()) as {
      type?: string;
      email?: string;
      prefix?: string;
    };

    if (body.type === 'password_prefix') {
      const prefix = (body.prefix || '').trim().toUpperCase();
      if (!/^[A-F0-9]{5}$/.test(prefix)) {
        return jsonResponse({ error: 'Prefix SHA-1 harus tepat 5 karakter heksadesimal.' }, 400);
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      try {
        const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
          headers: {
            'User-Agent': 'TraceScope-PrivacyChecker/1.0',
            'Add-Padding': 'true',
          },
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (!res.ok) {
          return jsonResponse({ error: 'Layanan Pwned Passwords sedang tidak tersedia.' }, 502);
        }
        const text = await res.text();
        return jsonResponse({
          source: 'Have I Been Pwned (k-Anonymity)',
          prefix,
          rangeText: text,
        });
      } catch {
        clearTimeout(timeout);
        return jsonResponse({ error: 'Gagal menghubungi API Pwned Passwords (timeout).' }, 504);
      }
    }

    if (body.type === 'email') {
      const email = (body.email || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse({ error: 'Format alamat email tidak valid.' }, 400);
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);

      try {
        const analyticsUrl = `https://api.xposedornot.com/v1/breach-analytics?email=${encodeURIComponent(email)}`;
        const res = await fetch(analyticsUrl, {
          headers: {
            'User-Agent': 'TraceScope-PrivacyChecker/1.0',
            Accept: 'application/json',
          },
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.status === 404) {
          return jsonResponse({
            source: 'XposedOrNot Public Breach Intelligence',
            sourceStatus: 'live',
            found: false,
            breachCount: 0,
            breaches: [],
            exposedCategories: [],
            xposedRiskScore: 0,
            privacyNotice: 'Email diproses secara realtime tanpa disimpan di server TraceScope.',
          });
        }

        if (!res.ok) {
          return jsonResponse({
            source: 'XposedOrNot Public Breach Intelligence',
            sourceStatus: 'rate_limited',
            found: false,
            breachCount: 0,
            breaches: [],
            exposedCategories: [],
            xposedRiskScore: 0,
            message: `Layanan cek kebocoran eksternal merespons status ${res.status}. Silakan coba beberapa saat lagi.`,
            privacyNotice: 'Email tidak disimpan di server TraceScope.',
          });
        }

        const data = (await res.json()) as Record<string, any>;

        if (data.Error === 'Not found' || !data.ExposedBreaches?.breaches_details) {
          return jsonResponse({
            source: 'XposedOrNot Public Breach Intelligence',
            sourceStatus: 'live',
            found: false,
            breachCount: 0,
            breaches: [],
            exposedCategories: [],
            xposedRiskScore: 0,
            privacyNotice: 'Email diproses secara realtime tanpa disimpan di server TraceScope.',
          });
        }

        const rawDetails: any[] = Array.isArray(data.ExposedBreaches.breaches_details)
          ? data.ExposedBreaches.breaches_details
          : [];

        const breaches: BreachItem[] = rawDetails.map((b) => {
          const exposedRaw = typeof b.xposed_data === 'string' ? b.xposed_data : '';
          const exposedData = exposedRaw
            .split(';')
            .map((s: string) => s.trim())
            .filter(Boolean);
          const name = String(b.breach || 'Unknown Breach');
          const domain = String(b.domain || '');
          return {
            name,
            domain,
            year: String(b.xposed_date || 'Tidak diketahui'),
            industry: String(b.industry || 'Umum'),
            records: Number(b.xposed_records || 0),
            exposedData,
            description: String(b.details || 'Insiden kebocoran data publik terdeteksi.'),
            passwordRisk: String(b.password_risk || 'unknown'),
            isIndonesian: isIndonesianBreach(name, domain),
          };
        });

        const categorySet = new Set<string>();
        for (const b of breaches) {
          for (const d of b.exposedData) {
            categorySet.add(d);
          }
        }

        const riskMetric = data.BreachMetrics?.risk?.[0]?.risk_score ?? 0;

        return jsonResponse({
          source: 'XposedOrNot Public Breach Intelligence',
          sourceStatus: 'live',
          found: breaches.length > 0,
          breachCount: breaches.length,
          breaches: breaches.sort((a, b) => Number(b.year || 0) - Number(a.year || 0)),
          exposedCategories: Array.from(categorySet),
          xposedRiskScore: Number(riskMetric) || 0,
          privacyNotice: 'Email diproses secara realtime tanpa disimpan di server TraceScope.',
        });
      } catch {
        clearTimeout(timeout);
        return jsonResponse({
          source: 'XposedOrNot Public Breach Intelligence',
          sourceStatus: 'unavailable',
          found: false,
          breachCount: 0,
          breaches: [],
          exposedCategories: [],
          xposedRiskScore: 0,
          message: 'Koneksi ke API kebocoran publik mengalami timeout. Coba lagi dalam beberapa detik.',
          privacyNotice: 'Email tidak disimpan di server TraceScope.',
        });
      }
    }

    return jsonResponse({ error: 'Tipe permintaan tidak dikenali.' }, 400);
  } catch {
    return jsonResponse({ error: 'Payload JSON tidak valid.' }, 400);
  }
};
