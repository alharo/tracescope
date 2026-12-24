#!/usr/bin/env node
/**
 * TraceScope Periodic OSINT Sync & Source Health Monitor
 *
 * 1. Pulls latest public breach intelligence from Have I Been Pwned & XposedOrNot.
 * 2. Detects newest global breaches & Indonesian/regional incidents.
 * 3. Probes all 20 OSINT sources (2 Breach APIs + 18 Username OSINT targets)
 *    to record live operational status and latency.
 *
 * Outputs:
 *   - src/data/osintFeed.json
 *   - src/data/osintHealth.json
 */

import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const UA = 'Mozilla/5.0 (compatible; TraceScopeOSINTSync/1.0; +https://tracescope.pages.dev)';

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
  'gojek',
  'ovo',
  'dana',
  'pln',
  'pertamina',
  'pedulilindungi',
  'kominfo',
  'indonesia',
  '.co.id',
  '.go.id',
  '.ac.id',
  '.or.id',
  '.id',
];

function isIndonesianPlatform(name, domain) {
  const hay = `${name || ''} ${domain || ''}`.toLowerCase();
  return INDONESIAN_KEYWORDS.some((kw) => {
    if (kw === '.id') {
      return (domain || '').toLowerCase().endsWith('.id');
    }
    return hay.includes(kw);
  });
}

function stripHtml(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatRecords(n) {
  if (!n || n <= 0) return 'N/A';
  if (n >= 1_000_000_000) return `~${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `~${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `~${Math.round(n / 1_000)}K`;
  return String(n);
}

async function fetchTimed(url, init = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'User-Agent': UA,
        ...(init.headers || {}),
      },
    });
    return { ok: true, res, latencyMs: Date.now() - t0 };
  } catch (err) {
    return { ok: false, error: err?.message || 'timeout', latencyMs: Date.now() - t0 };
  } finally {
    clearTimeout(id);
  }
}

async function syncBreachFeeds() {
  const feedSources = [];
  const normalizedMap = new Map();

  // 1. Have I Been Pwned Public Breaches
  const hibp = await fetchTimed('https://haveibeenpwned.com/api/v3/breaches', {}, 12000);
  if (hibp.ok && hibp.res.ok) {
    const arr = await hibp.res.json();
    feedSources.push({
      name: 'Have I Been Pwned',
      status: 'operational',
      count: Array.isArray(arr) ? arr.length : 0,
      latencyMs: hibp.latencyMs,
    });
    for (const item of arr) {
      if (item.IsSensitive || item.IsSpamList) continue;
      const key = (item.Name || item.Title || '').toLowerCase();
      if (!key) continue;
      normalizedMap.set(key, {
        id: `hibp-${key}`,
        platform: item.Title || item.Name,
        domain: item.Domain || '',
        date: item.BreachDate || '',
        addedDate: item.AddedDate || item.BreachDate || '',
        year: Number(String(item.BreachDate || '').slice(0, 4)) || 0,
        records: Number(item.PwnCount || 0),
        scale: `${formatRecords(item.PwnCount)} records`,
        exposedFields: Array.isArray(item.DataClasses) ? item.DataClasses.slice(0, 6) : [],
        summary: stripHtml(item.Description).slice(0, 220),
        source: 'HIBP',
        isIndonesian: isIndonesianPlatform(item.Title || item.Name, item.Domain),
      });
    }
  } else {
    feedSources.push({
      name: 'Have I Been Pwned',
      status: 'degraded',
      count: 0,
      latencyMs: hibp.latencyMs,
    });
  }

  // 2. XposedOrNot Public Breaches
  const xon = await fetchTimed('https://api.xposedornot.com/v1/breaches', {}, 12000);
  if (xon.ok && xon.res.ok) {
    const payload = await xon.res.json();
    const arr = Array.isArray(payload?.exposedBreaches) ? payload.exposedBreaches : [];
    feedSources.push({
      name: 'XposedOrNot',
      status: 'operational',
      count: arr.length,
      latencyMs: xon.latencyMs,
    });
    for (const item of arr) {
      const key = String(item.breachID || '').toLowerCase();
      if (!key || normalizedMap.has(key)) continue;
      const dateStr = String(item.breachedDate || '').slice(0, 10);
      normalizedMap.set(key, {
        id: `xon-${key}`,
        platform: item.breachID,
        domain: item.domain || '',
        date: dateStr,
        addedDate: dateStr,
        year: Number(dateStr.slice(0, 4)) || 0,
        records: Number(item.exposedRecords || 0),
        scale: `${formatRecords(item.exposedRecords)} records`,
        exposedFields: Array.isArray(item.exposedData) ? item.exposedData.slice(0, 6) : [],
        summary: stripHtml(item.exposureDescription).slice(0, 220),
        source: 'XposedOrNot',
        isIndonesian: isIndonesianPlatform(item.breachID, item.domain),
      });
    }
  } else {
    feedSources.push({
      name: 'XposedOrNot',
      status: 'degraded',
      count: 0,
      latencyMs: xon.latencyMs,
    });
  }

  const allBreaches = Array.from(normalizedMap.values());

  // Latest 12 newly added / recent verified breaches globally
  const latestGlobalBreaches = [...allBreaches]
    .filter((b) => b.year >= 2022 && b.records >= 10000)
    .sort((a, b) => (b.addedDate || b.date).localeCompare(a.addedDate || a.date))
    .slice(0, 12);

  // Indonesian / regional breaches detected in public OSINT feeds
  const detectedIndonesianBreaches = [...allBreaches]
    .filter((b) => b.isIndonesian)
    .sort((a, b) => b.year - a.year || b.records - a.records)
    .slice(0, 15);

  return {
    lastSyncedAt: new Date().toISOString(),
    schedule: 'Daily 02:00 UTC (09:00 WIB)',
    totalGlobalBreachesTracked: allBreaches.length,
    sources: feedSources,
    latestGlobalBreaches,
    detectedIndonesianBreaches,
  };
}

async function checkOsintSourceHealth() {
  const testUser = 'torvalds';
  const probes = [
    // Breach APIs
    {
      name: 'XposedOrNot Breach API',
      type: 'Breach API',
      run: () => fetchTimed('https://api.xposedornot.com/v1/check-email/test@example.com'),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'HIBP Pwned Passwords',
      type: 'Breach API',
      run: () => fetchTimed('https://api.pwnedpasswords.com/range/5BAA6'),
      ok: (r) => r.status === 200,
    },
    // 18 Username OSINT platforms
    {
      name: 'GitHub',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://api.github.com/users/${testUser}`),
      ok: (r) => r.status === 200 || r.status === 403,
    },
    {
      name: 'GitLab',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://gitlab.com/api/v4/users?username=${testUser}`),
      ok: (r) => r.status === 200,
    },
    {
      name: 'Reddit',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://www.reddit.com/user/${testUser}/about.json`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'Dev.to',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://dev.to/api/users/by_username?url=${testUser}`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'Hacker News',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://hacker-news.firebaseio.com/v0/user/${testUser}.json`),
      ok: (r) => r.status === 200,
    },
    {
      name: 'Bluesky',
      type: 'Username OSINT',
      run: () =>
        fetchTimed(
          `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${testUser}.bsky.social`
        ),
      ok: (r) => r.status === 200 || r.status === 400,
    },
    {
      name: 'Telegram',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://t.me/${testUser}`),
      ok: (r) => r.status === 200,
    },
    {
      name: 'Linktree',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://linktr.ee/${testUser}`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'Medium',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://medium.com/@${testUser}`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'Steam',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://steamcommunity.com/id/${testUser}`),
      ok: (r) => r.status === 200,
    },
    {
      name: 'Roblox',
      type: 'Username OSINT',
      run: () =>
        fetchTimed('https://users.roblox.com/v1/usernames/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usernames: [testUser], excludeBannedUsers: false }),
        }),
      ok: (r) => r.status === 200,
    },
    {
      name: 'Chess.com',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://api.chess.com/pub/player/${testUser}`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'npm',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://registry.npmjs.org/-/v1/search?text=maintainer:${testUser}&size=1`),
      ok: (r) => r.status === 200,
    },
    {
      name: 'PyPI',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://pypi.org/user/${testUser}/`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'Keybase',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://keybase.io/_/api/1.0/user/lookup.json?usernames=${testUser}`),
      ok: (r) => r.status === 200,
    },
    {
      name: 'Gravatar',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://en.gravatar.com/${testUser}.json`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'Scratch',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://api.scratch.mit.edu/users/${testUser}`),
      ok: (r) => r.status === 200 || r.status === 404,
    },
    {
      name: 'Codeforces',
      type: 'Username OSINT',
      run: () => fetchTimed(`https://codeforces.com/api/user.info?handles=${testUser}`),
      ok: (r) => r.status === 200 || r.status === 400,
    },
  ];

  const results = await Promise.all(
    probes.map(async (p) => {
      const out = await p.run();
      if (!out.ok) {
        return {
          name: p.name,
          type: p.type,
          status: 'down',
          httpStatus: 0,
          latencyMs: out.latencyMs,
        };
      }
      const isOk = p.ok(out.res);
      return {
        name: p.name,
        type: p.type,
        status: isOk ? 'operational' : 'degraded',
        httpStatus: out.res.status,
        latencyMs: out.latencyMs,
      };
    })
  );

  const operationalCount = results.filter((r) => r.status === 'operational').length;

  return {
    checkedAt: new Date().toISOString(),
    schedule: 'Daily 02:00 UTC (09:00 WIB)',
    operationalCount,
    totalCount: results.length,
    sources: results,
  };
}

async function main() {
  console.log('Running TraceScope Periodic OSINT Sync & Source Health Monitor...');
  const [feed, health] = await Promise.all([syncBreachFeeds(), checkOsintSourceHealth()]);

  const feedPath = resolve(process.cwd(), 'src/data/osintFeed.json');
  const healthPath = resolve(process.cwd(), 'src/data/osintHealth.json');

  await writeFile(feedPath, JSON.stringify(feed, null, 2) + '\n', 'utf-8');
  await writeFile(healthPath, JSON.stringify(health, null, 2) + '\n', 'utf-8');

  console.log(
    `Done! Tracked ${feed.totalGlobalBreachesTracked} global breaches (${feed.detectedIndonesianBreaches.length} Indonesian/regional).`
  );
  console.log(
    `OSINT Health: ${health.operationalCount}/${health.totalCount} sources operational.`
  );
}

main().catch((err) => {
  console.error('OSINT sync failed:', err);
  process.exit(1);
});
