export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function sha1Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-1', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export function normalizeIndonesianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('62')) {
    return '0' + digits.slice(2);
  }
  if (digits.startsWith('8')) {
    return '0' + digits;
  }
  return digits;
}

export function maskIdentifier(value: string, mode: 'email' | 'username' | 'phone' | 'password'): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (mode === 'password') return '••••••••••••';
  if (mode === 'email') {
    const [local, domain] = trimmed.split('@');
    if (!domain) return trimmed;
    const safeLocal = local.length <= 2 ? local[0] + '*' : local.slice(0, 2) + '***' + local.slice(-1);
    return `${safeLocal}@${domain}`;
  }
  if (mode === 'phone') {
    const norm = normalizeIndonesianPhone(trimmed);
    if (norm.length < 7) return norm;
    return `${norm.slice(0, 4)}-****-${norm.slice(-3)}`;
  }
  return `@${trimmed.replace(/^@+/, '')}`;
}

export function extractUsernameFromEmail(email: string): string | null {
  const local = email.trim().split('@')[0]?.replace(/[^a-zA-Z0-9._-]/g, '') || '';
  if (local.length >= 3 && local.length <= 39) return local;
  return null;
}
