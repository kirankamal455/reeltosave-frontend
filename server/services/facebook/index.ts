import { extractOpenGraphTags, fetchWithTimeout } from '../url-validation/index.js';
import { PlatformProcessResponse, ProcessedFormat } from '../twitter/index.js';

export async function processFacebookUrl(
  url: string,
  tool: string,
): Promise<PlatformProcessResponse> {
  try {
    const res = await fetchWithTimeout(url, {
      timeoutMs: 9_000,
      headers: {
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    const html = await res.text();
    const og = extractOpenGraphTags(html);

    const videoUrl = og['og:video'] || og['og:video:url'] || og['og:video:secure_url'];
    const imageUrl = og['og:image'];

    if (!og['og:title'] && !videoUrl && !imageUrl) {
      return {
        status: 'limited',
        platform: 'Facebook',
        tool,
        title: 'Facebook URL',
        sourceUrl: url,
        formats: [],
        limitationMessage:
          'Facebook did not expose public media metadata for this URL. Private, group-restricted, or login-gated posts cannot be accessed.',
      };
    }

    const formats: ProcessedFormat[] = [];
    if (videoUrl) {
      const filename = 'facebook-video.mp4';
      formats.push({
        id: 'fb-video',
        label: 'MP4 Video (Public OG Stream)',
        format: 'MP4',
        quality: 'Standard',
        downloadUrl: `/api/download?url=${encodeURIComponent(videoUrl)}&filename=${encodeURIComponent(filename)}`,
        filename,
        type: 'video',
      });
    }

    if (imageUrl) {
      const filename = 'facebook-preview.jpg';
      formats.push({
        id: 'fb-image',
        label: 'Preview Image (JPEG)',
        format: 'JPG',
        quality: 'Public',
        downloadUrl: `/api/download?url=${encodeURIComponent(imageUrl)}&filename=${encodeURIComponent(filename)}`,
        filename,
        type: 'image',
      });
    }

    return {
      status: formats.length > 0 ? 'ready' : 'limited',
      platform: 'Facebook',
      tool,
      title: og['og:title'] || 'Facebook Public Post',
      thumbnailUrl: imageUrl,
      sourceUrl: url,
      formats,
      limitationMessage:
        formats.length === 0
          ? 'Public page metadata was found, but Facebook did not expose a direct video stream without authentication.'
          : undefined,
    };
  } catch {
    return {
      status: 'limited',
      platform: 'Facebook',
      tool,
      title: 'Facebook URL',
      sourceUrl: url,
      formats: [],
      limitationMessage:
        'Could not retrieve public metadata from Facebook within the request timeout.',
    };
  }
}
