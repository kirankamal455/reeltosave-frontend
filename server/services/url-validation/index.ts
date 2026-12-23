import dns from 'node:dns/promises';
import net from 'node:net';

export type SupportedPlatform = 'instagram' | 'facebook' | 'twitter' | 'other';

export interface ValidatedUrl {
  normalizedUrl: string;
  hostname: string;
  platform: SupportedPlatform;
}

const INSTAGRAM_HOSTS = new Set([
  'instagram.com',
  'www.instagram.com',
  'm.instagram.com',
  'instagr.am',
]);

const FACEBOOK_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'fb.watch',
  'www.fb.watch',
  'fb.com',
]);

const TWITTER_HOSTS = new Set([
  'twitter.com',
  'www.twitter.com',
  'mobile.twitter.com',
  'x.com',
  'www.x.com',
  'mobile.x.com',
]);

export function detectPlatform(hostname: string): SupportedPlatform {
  const lower = hostname.toLowerCase();
  if (INSTAGRAM_HOSTS.has(lower)) return 'instagram';
  if (FACEBOOK_HOSTS.has(lower)) return 'facebook';
  if (TWITTER_HOSTS.has(lower)) return 'twitter';
  return 'other';
}

export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return (
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80')
    );
  }
  return true;
}

export async function validatePublicUrl(rawUrl: string): Promise<ValidatedUrl> {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new Error('A valid URL is required.');
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only HTTP and HTTPS protocols are allowed.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Local or internal hostnames are not allowed.');
  }

  if (net.isIP(hostname) && isPrivateIp(hostname)) {
    throw new Error('Private IP addresses are not allowed.');
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    for (const rec of records) {
      if (isPrivateIp(rec.address)) {
        throw new Error('Resolved IP address is in a restricted private range.');
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('restricted')) {
      throw err;
    }
    throw new Error(`Could not resolve hostname: ${hostname}`);
  }

  return {
    normalizedUrl: parsed.toString(),
    hostname,
    platform: detectPlatform(hostname),
  };
}

export async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {},
): Promise<Response> {
  const { timeoutMs = 10_000, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; ClipDeskMetadataBot/1.0; +https://clipdesk.app)',
        Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
        ...rest.headers,
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export function extractOpenGraphTags(html: string): Record<string, string> {
  const tags: Record<string, string> = {};
  const metaRegex = /<meta\s+[^>]*?(?:property|name)=["']([^"']+)["'][^>]*?content=["']([^"']*)["'][^>]*?>/gi;
  const metaRegexReverse = /<meta\s+[^>]*?content=["']([^"']*)["'][^>]*?(?:property|name)=["']([^"']+)["'][^>]*?>/gi;

  let match: RegExpExecArray | null;
  while ((match = metaRegex.exec(html)) !== null) {
    tags[match[1].toLowerCase()] = decodeHtmlEntities(match[2]);
  }
  while ((match = metaRegexReverse.exec(html)) !== null) {
    const key = match[2].toLowerCase();
    if (!tags[key]) {
      tags[key] = decodeHtmlEntities(match[1]);
    }
  }
  return tags;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'");
}
