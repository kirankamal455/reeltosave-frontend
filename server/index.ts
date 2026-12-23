import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import multer from 'multer';
import { validatePublicUrl } from './services/url-validation/index.js';
import { processTwitterUrl } from './services/twitter/index.js';
import { processInstagramUrl } from './services/instagram/index.js';
import { processFacebookUrl } from './services/facebook/index.js';
import {
  cleanupExpiredTempFiles,
  ensureTempDir,
  extractAudioFromRemoteUrl,
  extractAudioToMp3,
  getExtractedAudioPath,
  proxyAuthorizedMediaDownload,
  removeTempFile,
} from './services/media/index.js';

const PORT = Number(process.env['PORT'] || 3001);
const app = express();

app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(cors());
app.use(express.json({ limit: '64kb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a minute and try again.' },
});

app.use('/api', apiLimiter);

const uploadDir = path.join(os.tmpdir(), 'clipdesk-uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB
  },
});

const VALID_TOOLS = new Set([
  'reels-downloader',
  'video-downloader',
  'photo-downloader',
  'audio-downloader',
  'story-downloader',
  'profile-downloader',
  'facebook-downloader',
  'twitter-downloader',
]);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

function attachAudioExtractionOption(
  result: { formats: Array<{ id: string; label: string; format: string; quality: string; downloadUrl: string; filename: string; type: string }>; title: string },
  tool: string,
) {
  if (tool !== 'audio-downloader') return result;
  const firstVideo = result.formats.find((f) => f.type === 'video');
  if (!firstVideo) return result;

  try {
    const parsed = new URL(firstVideo.downloadUrl, 'http://localhost');
    const rawMediaUrl = parsed.searchParams.get('url');
    if (!rawMediaUrl) return result;
    const baseName = firstVideo.filename.replace(/\.[^.]+$/, '') || 'audio';
    const mp3Name = `${baseName}.mp3`;
    result.formats.unshift({
      id: `mp3-${firstVideo.id}`,
      label: 'MP3 Audio (192 kbps · Extracted via FFmpeg)',
      format: 'MP3',
      quality: '192 kbps',
      downloadUrl: `/api/audio/from-url?url=${encodeURIComponent(rawMediaUrl)}&filename=${encodeURIComponent(mp3Name)}`,
      filename: mp3Name,
      type: 'audio',
    });
  } catch {
    // Ignore malformed format URL
  }
  return result;
}

app.post('/api/process', async (req, res) => {
  const { tool, url } = req.body as { tool?: string; url?: string };
  if (!tool || !VALID_TOOLS.has(tool)) {
    res.status(400).json({ error: 'Unsupported tool identifier.' });
    return;
  }

  try {
    const validated = await validatePublicUrl(url ?? '');

    if (validated.platform === 'twitter') {
      const result = await processTwitterUrl(validated.normalizedUrl, tool);
      res.json(attachAudioExtractionOption(result, tool));
      return;
    }

    if (validated.platform === 'instagram') {
      const result = await processInstagramUrl(validated.normalizedUrl, tool);
      res.json(attachAudioExtractionOption(result, tool));
      return;
    }

    if (validated.platform === 'facebook') {
      const result = await processFacebookUrl(validated.normalizedUrl, tool);
      res.json(attachAudioExtractionOption(result, tool));
      return;
    }

    res.status(400).json({
      error:
        'This URL domain is not supported. Use a public Instagram, Facebook, or Twitter/X URL.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to process URL.';
    res.status(400).json({ error: message });
  }
});

app.post('/api/audio/extract', upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Please upload a valid video or audio file.' });
    return;
  }

  try {
    const extracted = await extractAudioToMp3(file.path, file.originalname);
    res.json({
      status: 'ready',
      platform: 'Local Media',
      tool: 'audio-downloader',
      title: extracted.filename,
      sourceUrl: file.originalname,
      formats: [
        {
          id: extracted.id,
          label: 'MP3 Audio (192 kbps)',
          format: 'MP3',
          quality: '192 kbps',
          sizeBytes: extracted.sizeBytes,
          downloadUrl: extracted.downloadUrl,
          filename: extracted.filename,
          type: 'audio',
        },
      ],
      notes: ['Temporary file will be automatically deleted after download or within 15 minutes.'],
    });
  } catch (err) {
    await removeTempFile(file.path);
    const message =
      err instanceof Error ? err.message : 'Failed to extract audio from file.';
    res.status(422).json({ error: message });
  }
});

app.get('/api/audio/file/:id', async (req, res) => {
  const filePath = await getExtractedAudioPath(req.params.id);
  if (!filePath) {
    res.status(404).json({ error: 'Audio file expired or not found.' });
    return;
  }

  const requestedName =
    typeof req.query['name'] === 'string' && req.query['name'].trim()
      ? path.basename(req.query['name']).replace(/[^a-zA-Z0-9._-]/g, '_')
      : 'audio.mp3';

  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Content-Disposition', `attachment; filename="${requestedName}"`);

  const stream = fs.createReadStream(filePath);
  stream.on('close', () => {
    void removeTempFile(filePath);
  });
  stream.pipe(res);
});

app.get('/api/audio/from-url', async (req, res) => {
  const rawUrl = typeof req.query['url'] === 'string' ? req.query['url'] : '';
  const rawName =
    typeof req.query['filename'] === 'string' ? req.query['filename'] : 'audio.mp3';

  try {
    const { mp3Path, filename } = await extractAudioFromRemoteUrl(rawUrl, rawName);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const stream = fs.createReadStream(mp3Path);
    stream.on('close', () => {
      void removeTempFile(mp3Path);
    });
    stream.pipe(res);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Audio extraction failed.';
    res.status(400).json({ error: message });
  }
});

app.get('/api/download', async (req, res) => {
  const rawUrl = typeof req.query['url'] === 'string' ? req.query['url'] : '';
  const rawName =
    typeof req.query['filename'] === 'string' ? req.query['filename'] : 'media';
  const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_') || 'media';

  try {
    const { response, contentType, contentLength } =
      await proxyAuthorizedMediaDownload(rawUrl);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    if (contentLength) {
      res.setHeader('Content-Length', String(contentLength));
    }

    if (response.body) {
      Readable.fromWeb(response.body as never).pipe(res);
    } else {
      res.status(502).json({ error: 'Empty upstream media stream.' });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Download failed.';
    res.status(400).json({ error: message });
  }
});

// Serve built Angular app in production
const distPath = path.resolve(process.cwd(), 'dist/clipdesk/browser');
if (process.env['NODE_ENV'] === 'production' && fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

async function start(): Promise<void> {
  await ensureTempDir();
  setInterval(() => {
    void cleanupExpiredTempFiles();
  }, 5 * 60 * 1000).unref();

  app.listen(PORT, () => {
    console.log(`ClipDesk API server listening on http://localhost:${PORT}`);
  });
}

void start();
