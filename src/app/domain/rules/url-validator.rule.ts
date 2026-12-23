import { ToolSlug } from '../models/tool.model';
import { UrlValidationResult } from '../models/media-result.model';

const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com', 'm.instagram.com', 'instagr.am']);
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

export function validateSocialUrl(rawInput: string, expectedTool?: ToolSlug): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please paste a public URL before processing.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Enter a valid URL starting with https:// or http://.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'Only HTTP and HTTPS URLs are supported.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.endsWith('.local')
  ) {
    return { valid: false, error: 'Local or private network URLs are not permitted.' };
  }

  const detectedPlatform = detectPlatform(host);
  if (detectedPlatform !== 'instagram') {
    return {
      valid: false,
      detectedPlatform,
      error: 'Only public Instagram URLs (instagram.com) are currently supported.',
    };
  }

  const suggestedTool = inferToolFromUrl(parsed, detectedPlatform);

  if (expectedTool) {
    const mismatch = checkToolPlatformMatch(expectedTool, detectedPlatform);
    if (mismatch) {
      return {
        valid: false,
        detectedPlatform,
        suggestedTool,
        error: mismatch,
      };
    }
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    detectedPlatform,
    suggestedTool,
  };
}

function detectPlatform(host: string): 'instagram' | 'facebook' | 'twitter' | 'other' {
  if (INSTAGRAM_HOSTS.has(host)) return 'instagram';
  if (FACEBOOK_HOSTS.has(host)) return 'facebook';
  if (TWITTER_HOSTS.has(host)) return 'twitter';
  return 'other';
}

function inferToolFromUrl(
  parsed: URL,
  _platform: 'instagram' | 'facebook' | 'twitter' | 'other',
): ToolSlug {
  const path = parsed.pathname.toLowerCase();
  if (path.includes('/p/')) return 'photo-downloader';
  return 'video-downloader';
}

function checkToolPlatformMatch(
  tool: ToolSlug,
  platform: 'instagram' | 'facebook' | 'twitter' | 'other',
): string | null {
  switch (tool) {
    case 'reels-downloader':
    case 'story-downloader':
    case 'profile-downloader':
      if (platform !== 'instagram') {
        return 'This tool accepts public Instagram URLs (instagram.com).';
      }
      return null;
    case 'facebook-downloader':
      if (platform !== 'facebook') {
        return 'This tool accepts public Facebook URLs (facebook.com or fb.watch).';
      }
      return null;
    case 'twitter-downloader':
      if (platform !== 'twitter') {
        return 'This tool accepts public Twitter/X URLs (x.com or twitter.com).';
      }
      return null;
    case 'photo-downloader':
    case 'video-downloader':
    case 'audio-downloader':
      return null;
  }
}
