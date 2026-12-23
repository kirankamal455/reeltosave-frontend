import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { fetchWithTimeout, validatePublicUrl } from '../url-validation/index.js';

const execFileAsync = promisify(execFile);

const TEMP_DIR = path.join(os.tmpdir(), 'clipdesk-media');
const MAX_DOWNLOAD_BYTES = 100 * 1024 * 1024; // 100 MB
const TEMP_TTL_MS = 15 * 60 * 1000; // 15 minutes

const ALLOWED_MEDIA_DOMAINS = [
  'twimg.com',
  'video.twimg.com',
  'pbs.twimg.com',
  'cdninstagram.com',
  'fbcdn.net',
  'scontent.cdninstagram.com',
];

export interface ExtractedAudioFile {
  id: string;
  filename: string;
  sizeBytes: number;
  downloadUrl: string;
}

export async function ensureTempDir(): Promise<void> {
  await fs.mkdir(TEMP_DIR, { recursive: true });
}

export async function cleanupExpiredTempFiles(): Promise<void> {
  try {
    await ensureTempDir();
    const entries = await fs.readdir(TEMP_DIR);
    const now = Date.now();
    await Promise.all(
      entries.map(async (name) => {
        const fullPath = path.join(TEMP_DIR, name);
        try {
          const stat = await fs.stat(fullPath);
          if (now - stat.mtimeMs > TEMP_TTL_MS) {
            await fs.unlink(fullPath);
          }
        } catch {
          // Ignore already removed files
        }
      }),
    );
  } catch {
    // Ignore cleanup errors
  }
}

export async function extractAudioToMp3(
  inputPath: string,
  originalName: string,
): Promise<ExtractedAudioFile> {
  await ensureTempDir();
  const id = crypto.randomUUID();
  const safeBase = path
    .basename(originalName, path.extname(originalName))
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .slice(0, 48) || 'audio';
  const outputFilename = `${safeBase}.mp3`;
  const outputPath = path.join(TEMP_DIR, `${id}.mp3`);

  try {
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        inputPath,
        '-vn',
        '-acodec',
        'libmp3lame',
        '-ab',
        '192k',
        '-ar',
        '44100',
        outputPath,
      ],
      { timeout: 60_000 },
    );

    const stat = await fs.stat(outputPath);
    if (stat.size === 0) {
      throw new Error('FFmpeg produced an empty audio file.');
    }

    return {
      id,
      filename: outputFilename,
      sizeBytes: stat.size,
      downloadUrl: `/api/audio/file/${id}?name=${encodeURIComponent(outputFilename)}`,
    };
  } finally {
    // Delete uploaded source file immediately after conversion
    await fs.unlink(inputPath).catch(() => undefined);
  }
}

export async function getExtractedAudioPath(id: string): Promise<string | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return null;
  }
  const filePath = path.join(TEMP_DIR, `${id}.mp3`);
  try {
    await fs.access(filePath);
    return filePath;
  } catch {
    return null;
  }
}

export async function removeTempFile(filePath: string): Promise<void> {
  await fs.unlink(filePath).catch(() => undefined);
}

export function isAllowedDownloadHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return ALLOWED_MEDIA_DOMAINS.some(
    (domain) => lower === domain || lower.endsWith(`.${domain}`),
  );
}

export async function proxyAuthorizedMediaDownload(
  targetUrl: string,
): Promise<{
  response: Response;
  contentType: string;
  contentLength?: number;
}> {
  const validated = await validatePublicUrl(targetUrl);
  if (!isAllowedDownloadHost(validated.hostname)) {
    throw new Error(
      'Direct download proxy is restricted to verified public media CDN hosts.',
    );
  }

  const upstream = await fetchWithTimeout(validated.normalizedUrl, {
    timeoutMs: 20_000,
    headers: {
      Accept: '*/*',
    },
  });

  if (!upstream.ok || !upstream.body) {
    throw new Error(`Upstream media server returned ${upstream.status}.`);
  }

  const lengthHeader = upstream.headers.get('content-length');
  const contentLength = lengthHeader ? Number(lengthHeader) : undefined;
  if (contentLength && contentLength > MAX_DOWNLOAD_BYTES) {
    throw new Error('Media file exceeds the 100 MB transfer limit.');
  }

  const contentType =
    upstream.headers.get('content-type') || 'application/octet-stream';

  return { response: upstream, contentType, contentLength };
}

export async function extractAudioFromRemoteUrl(
  targetUrl: string,
  desiredName: string,
): Promise<{ mp3Path: string; filename: string }> {
  await ensureTempDir();
  const { response } = await proxyAuthorizedMediaDownload(targetUrl);
  const id = crypto.randomUUID();
  const tempVideoPath = path.join(TEMP_DIR, `${id}-src.mp4`);

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength > MAX_DOWNLOAD_BYTES) {
    throw new Error('Media file exceeds the 100 MB transfer limit.');
  }

  await fs.writeFile(tempVideoPath, buffer);
  const extracted = await extractAudioToMp3(tempVideoPath, desiredName);
  const mp3Path = path.join(TEMP_DIR, `${extracted.id}.mp3`);
  return { mp3Path, filename: extracted.filename };
}
