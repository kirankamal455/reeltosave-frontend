import { extractOpenGraphTags, fetchWithTimeout } from '../url-validation/index.js';
import { PlatformProcessResponse, ProcessedFormat } from '../twitter/index.js';

export async function processInstagramUrl(
  url: string,
  tool: string,
): Promise<PlatformProcessResponse> {
  const parsed = new URL(url);
  const isStory = parsed.pathname.toLowerCase().includes('/stories/');
  const isProfile =
    !parsed.pathname.includes('/reel/') &&
    !parsed.pathname.includes('/reels/') &&
    !parsed.pathname.includes('/p/') &&
    !parsed.pathname.includes('/tv/') &&
    !isStory;

  if (isStory) {
    return {
      status: 'limited',
      platform: 'Instagram',
      tool,
      title: 'Instagram Story URL',
      sourceUrl: url,
      formats: [],
      limitationMessage:
        'Instagram Stories require an authenticated Instagram session to access. ClipDesk does not collect credentials, session cookies, or bypass platform access controls.',
      notes: [
        'If you are the content owner, download your story directly from your Instagram Archive and use the Audio Downloader if you need MP3 extraction.',
      ],
    };
  }

  try {
    const res = await fetchWithTimeout(url, { timeoutMs: 9_000 });
    const html = await res.text();
    const og = extractOpenGraphTags(html);

    const isLoginWall =
      res.url.includes('/accounts/login') ||
      html.includes('Login • Instagram') ||
      (!og['og:title'] && !og['og:image'] && !og['og:video']);

    if (isLoginWall) {
      return {
        status: 'limited',
        platform: 'Instagram',
        tool,
        title: isProfile ? 'Instagram Profile' : 'Instagram Post',
        sourceUrl: url,
        formats: [],
        limitationMessage:
          'Instagram did not expose public metadata for this URL without authentication. ClipDesk respects platform access controls and never bypasses login walls.',
      };
    }

    const formats: ProcessedFormat[] = [];
    const videoUrl = og['og:video'] || og['og:video:secure_url'];
    const imageUrl = og['og:image'];

    if (videoUrl) {
      const filename = `instagram-video.mp4`;
      formats.push({
        id: 'ig-video',
        label: 'MP4 Video (Public OG Stream)',
        format: 'MP4',
        quality: 'Standard',
        downloadUrl: `/api/download?url=${encodeURIComponent(videoUrl)}&filename=${encodeURIComponent(filename)}`,
        filename,
        type: 'video',
      });
    }

    if (imageUrl && tool !== 'audio-downloader') {
      const filename = isProfile ? 'instagram-profile.jpg' : 'instagram-image.jpg';
      formats.push({
        id: 'ig-image',
        label: isProfile ? 'Profile Image (JPEG)' : 'Preview Image (JPEG)',
        format: 'JPG',
        quality: 'Public',
        downloadUrl: `/api/download?url=${encodeURIComponent(imageUrl)}&filename=${encodeURIComponent(filename)}`,
        filename,
        type: 'image',
      });
    }

    let limitationMessage: string | undefined;
    if (tool === 'audio-downloader' && !videoUrl) {
      limitationMessage =
        'Instagram only exposed a preview thumbnail (no video or audio stream) for this URL without authentication, so MP3 audio cannot be extracted from the link alone. Upload your video file below to extract 192 kbps MP3 audio with FFmpeg.';
    } else if (tool === 'video-downloader' && !videoUrl) {
      limitationMessage = imageUrl
        ? 'Instagram exposed the cover thumbnail below, but did not expose a direct MP4 video stream without authentication.'
        : 'Public metadata was found, but no direct downloadable media stream was exposed by Instagram.';
    } else if (formats.length === 0) {
      limitationMessage =
        'Public metadata was found, but no direct downloadable media stream was exposed by Instagram.';
    }

    return {
      status: formats.length > 0 && !limitationMessage ? 'ready' : 'limited',
      platform: 'Instagram',
      tool,
      title: og['og:title'] || 'Instagram Public Content',
      thumbnailUrl: imageUrl,
      sourceUrl: url,
      formats,
      limitationMessage,
    };
  } catch {
    return {
      status: 'limited',
      platform: 'Instagram',
      tool,
      title: 'Instagram URL',
      sourceUrl: url,
      formats: [],
      limitationMessage:
        'Could not retrieve public metadata from Instagram within the request timeout.',
    };
  }
}
