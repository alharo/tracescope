export interface Env {}

export interface PlatformCheckResult {
  platform: string;
  category: 'Developer' | 'Sosial' | 'Gaming' | 'Kreatif' | 'Forum';
  url: string;
  status: 'found' | 'not_found' | 'unknown';
  exposureLevel: 'high' | 'medium' | 'low';
  details?: string;
  latencyMs: number;
}

interface PlatformTarget {
  platform: string;
  category: PlatformCheckResult['category'];
  exposureLevel: PlatformCheckResult['exposureLevel'];
  profileUrl: (u: string) => string;
  check: (u: string, signal: AbortSignal) => Promise<{ status: PlatformCheckResult['status']; details?: string }>;
}

const UA = 'Mozilla/5.0 (compatible; TraceScopeBot/1.0; +https://tracescope.pages.dev)';

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 4500): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        ...(init.headers || {}),
      },
    });
  } finally {
    clearTimeout(id);
  }
}

const TARGETS: PlatformTarget[] = [
  {
    platform: 'GitHub',
    category: 'Developer',
    exposureLevel: 'high',
    profileUrl: (u) => `https://github.com/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://api.github.com/users/${encodeURIComponent(u)}`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (res.status === 200) {
        const d = (await res.json()) as any;
        const parts = [];
        if (d.name) parts.push(d.name);
        if (typeof d.public_repos === 'number') parts.push(`${d.public_repos} repo publik`);
        if (typeof d.followers === 'number') parts.push(`${d.followers} pengikut`);
        return { status: 'found', details: parts.join(' • ') || 'Profil publik aktif' };
      }
      if (res.status === 404) return { status: 'not_found' };
      // Fallback to HTML check if rate-limited
      const htmlRes = await fetchWithTimeout(`https://github.com/${encodeURIComponent(u)}`);
      if (htmlRes.status === 200) return { status: 'found', details: 'Profil publik terdeteksi' };
      if (htmlRes.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'GitLab',
    category: 'Developer',
    exposureLevel: 'medium',
    profileUrl: (u) => `https://gitlab.com/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://gitlab.com/api/v4/users?username=${encodeURIComponent(u)}`);
      if (res.status === 200) {
        const arr = (await res.json()) as any[];
        if (Array.isArray(arr) && arr.length > 0) {
          return { status: 'found', details: arr[0].name ? `Nama: ${arr[0].name}` : 'Akun terdaftar' };
        }
        return { status: 'not_found' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Reddit',
    category: 'Forum',
    exposureLevel: 'high',
    profileUrl: (u) => `https://www.reddit.com/user/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://www.reddit.com/user/${encodeURIComponent(u)}/about.json`);
      if (res.status === 200) {
        const d = (await res.json()) as any;
        if (d?.data?.name) {
          const karma = (d.data.link_karma || 0) + (d.data.comment_karma || 0);
          return { status: 'found', details: `${karma.toLocaleString('id-ID')} karma` };
        }
        return { status: 'not_found' };
      }
      if (res.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Dev.to',
    category: 'Developer',
    exposureLevel: 'medium',
    profileUrl: (u) => `https://dev.to/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://dev.to/api/users/by_username?url=${encodeURIComponent(u)}`);
      if (res.status === 200) {
        const d = (await res.json()) as any;
        return { status: 'found', details: d.name ? `${d.name}` : 'Profil komunitas developer' };
      }
      if (res.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Hacker News',
    category: 'Forum',
    exposureLevel: 'low',
    profileUrl: (u) => `https://news.ycombinator.com/user?id=${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://hacker-news.firebaseio.com/v0/user/${encodeURIComponent(u)}.json`);
      if (res.status === 200) {
        const d = (await res.json()) as any;
        if (d && d.id) {
          return { status: 'found', details: `${d.karma ?? 0} karma` };
        }
        return { status: 'not_found' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Bluesky',
    category: 'Sosial',
    exposureLevel: 'high',
    profileUrl: (u) => `https://bsky.app/profile/${u}.bsky.social`,
    check: async (u) => {
      const res = await fetchWithTimeout(
        `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(u)}.bsky.social`
      );
      if (res.status === 200) {
        const d = (await res.json()) as any;
        const parts = [];
        if (d.displayName) parts.push(d.displayName);
        if (typeof d.followersCount === 'number') parts.push(`${d.followersCount} pengikut`);
        return { status: 'found', details: parts.join(' • ') || 'Profil Bluesky aktif' };
      }
      if (res.status === 400 || res.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Telegram',
    category: 'Sosial',
    exposureLevel: 'high',
    profileUrl: (u) => `https://t.me/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://t.me/${encodeURIComponent(u)}`);
      if (res.status === 200) {
        const html = await res.text();
        if (html.includes('tgme_page_extra') || html.includes('tgme_page_photo_image')) {
          return { status: 'found', details: 'Handle Telegram publik terdeteksi' };
        }
        return { status: 'not_found' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Linktree',
    category: 'Sosial',
    exposureLevel: 'high',
    profileUrl: (u) => `https://linktr.ee/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://linktr.ee/${encodeURIComponent(u)}`);
      if (res.status === 404) return { status: 'not_found' };
      if (res.status === 200) {
        const html = await res.text();
        if (html.includes('doesn’t exist') || html.includes("doesn't exist") || html.includes('page not found')) {
          return { status: 'not_found' };
        }
        return { status: 'found', details: 'Halaman bio/tautan publik aktif' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Medium',
    category: 'Kreatif',
    exposureLevel: 'medium',
    profileUrl: (u) => `https://medium.com/@${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://medium.com/@${encodeURIComponent(u)}`);
      if (res.status === 404) return { status: 'not_found' };
      if (res.status === 200) {
        const html = await res.text();
        if (html.includes('404') && html.includes('Out of nothing, something')) {
          return { status: 'not_found' };
        }
        return { status: 'found', details: 'Profil penulis Medium' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Steam',
    category: 'Gaming',
    exposureLevel: 'medium',
    profileUrl: (u) => `https://steamcommunity.com/id/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://steamcommunity.com/id/${encodeURIComponent(u)}`);
      if (res.status === 200) {
        const html = await res.text();
        if (html.includes('The specified profile could not be found')) {
          return { status: 'not_found' };
        }
        return { status: 'found', details: 'Custom ID Steam aktif' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Roblox',
    category: 'Gaming',
    exposureLevel: 'medium',
    profileUrl: (u) => `https://www.roblox.com/search/users?keyword=${encodeURIComponent(u)}`,
    check: async (u) => {
      const res = await fetchWithTimeout('https://users.roblox.com/v1/usernames/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [u], excludeBannedUsers: false }),
      });
      if (res.status === 200) {
        const d = (await res.json()) as any;
        if (Array.isArray(d?.data) && d.data.length > 0) {
          return {
            status: 'found',
            details: d.data[0].displayName ? `Display: ${d.data[0].displayName}` : 'Akun Roblox aktif',
          };
        }
        return { status: 'not_found' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Chess.com',
    category: 'Gaming',
    exposureLevel: 'low',
    profileUrl: (u) => `https://www.chess.com/member/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://api.chess.com/pub/player/${encodeURIComponent(u.toLowerCase())}`);
      if (res.status === 200) {
        const d = (await res.json()) as any;
        return { status: 'found', details: d.name ? `Nama: ${d.name}` : 'Profil pemain publik' };
      }
      if (res.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'npm',
    category: 'Developer',
    exposureLevel: 'low',
    profileUrl: (u) => `https://www.npmjs.com/~${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(
        `https://registry.npmjs.org/-/v1/search?text=maintainer:${encodeURIComponent(u)}&size=1`
      );
      if (res.status === 200) {
        const d = (await res.json()) as any;
        if (d?.total > 0) {
          return { status: 'found', details: `${d.total} paket publik ditemukan` };
        }
        return { status: 'not_found' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'PyPI',
    category: 'Developer',
    exposureLevel: 'low',
    profileUrl: (u) => `https://pypi.org/user/${u}/`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://pypi.org/user/${encodeURIComponent(u)}/`);
      if (res.status === 200) return { status: 'found', details: 'Profil kontributor Python' };
      if (res.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Keybase',
    category: 'Developer',
    exposureLevel: 'medium',
    profileUrl: (u) => `https://keybase.io/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(
        `https://keybase.io/_/api/1.0/user/lookup.json?usernames=${encodeURIComponent(u)}`
      );
      if (res.status === 200) {
        const d = (await res.json()) as any;
        if (Array.isArray(d?.them) && d.them[0] && d.them[0].basics) {
          return { status: 'found', details: 'Identitas kriptografi publik' };
        }
        return { status: 'not_found' };
      }
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Gravatar',
    category: 'Sosial',
    exposureLevel: 'medium',
    profileUrl: (u) => `https://gravatar.com/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://en.gravatar.com/${encodeURIComponent(u.toLowerCase())}.json`);
      if (res.status === 200) return { status: 'found', details: 'Profil avatar lintas-situs' };
      if (res.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Scratch',
    category: 'Kreatif',
    exposureLevel: 'low',
    profileUrl: (u) => `https://scratch.mit.edu/users/${u}/`,
    check: async (u) => {
      const res = await fetchWithTimeout(`https://api.scratch.mit.edu/users/${encodeURIComponent(u)}`);
      if (res.status === 200) return { status: 'found', details: 'Akun komunitas Scratch' };
      if (res.status === 404) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
  {
    platform: 'Codeforces',
    category: 'Developer',
    exposureLevel: 'low',
    profileUrl: (u) => `https://codeforces.com/profile/${u}`,
    check: async (u) => {
      const res = await fetchWithTimeout(
        `https://codeforces.com/api/user.info?handles=${encodeURIComponent(u)}`
      );
      if (res.status === 200) {
        const d = (await res.json()) as any;
        if (d?.status === 'OK' && d.result?.[0]) {
          const user = d.result[0];
          return {
            status: 'found',
            details: user.rating ? `Rating ${user.rating} (${user.rank || 'rated'})` : 'Akun aktif',
          };
        }
      }
      if (res.status === 400) return { status: 'not_found' };
      return { status: 'unknown' };
    },
  },
];

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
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
    const body = (await context.request.json()) as { username?: string };
    const raw = (body.username || '').trim().replace(/^@+/, '');

    if (!/^[a-zA-Z0-9._-]{2,39}$/.test(raw)) {
      return jsonResponse(
        { error: 'Username harus 2–39 karakter dan hanya boleh berisi huruf, angka, titik, strip, atau underscore.' },
        400
      );
    }

    const startedAt = Date.now();
    const results = await Promise.all(
      TARGETS.map(async (target): Promise<PlatformCheckResult> => {
        const t0 = Date.now();
        try {
          const controller = new AbortController();
          const res = await target.check(raw, controller.signal);
          return {
            platform: target.platform,
            category: target.category,
            url: target.profileUrl(raw),
            status: res.status,
            exposureLevel: target.exposureLevel,
            details: res.details,
            latencyMs: Date.now() - t0,
          };
        } catch {
          return {
            platform: target.platform,
            category: target.category,
            url: target.profileUrl(raw),
            status: 'unknown',
            exposureLevel: target.exposureLevel,
            latencyMs: Date.now() - t0,
          };
        }
      })
    );

    const foundCount = results.filter((r) => r.status === 'found').length;

    return jsonResponse({
      username: raw,
      scannedCount: results.length,
      foundCount,
      durationMs: Date.now() - startedAt,
      results,
      manualPlatforms: [
        { platform: 'Instagram', category: 'Sosial', url: `https://www.instagram.com/${raw}/` },
        { platform: 'TikTok', category: 'Sosial', url: `https://www.tiktok.com/@${raw}` },
        { platform: 'X (Twitter)', category: 'Sosial', url: `https://x.com/${raw}` },
        { platform: 'Facebook', category: 'Sosial', url: `https://www.facebook.com/${raw}` },
        { platform: 'LinkedIn', category: 'Sosial', url: `https://www.linkedin.com/in/${raw}` },
        { platform: 'Kaskus', category: 'Forum', url: `https://www.kaskus.co.id/@${raw}` },
        { platform: 'Tokopedia', category: 'Sosial', url: `https://www.tokopedia.com/${raw}` },
        { platform: 'Shopee', category: 'Sosial', url: `https://shopee.co.id/${raw}` },
      ],
    });
  } catch {
    return jsonResponse({ error: 'Payload JSON tidak valid.' }, 400);
  }
};
