import { fetchWithTimeout } from '../url-validation/index.js';

export interface ProcessedFormat {
  id: string;
  label: string;
  format: string;
  quality: string;
  sizeBytes?: number;
  downloadUrl: string;
  filename: string;
  type: 'video' | 'image' | 'audio';
}

export interface PlatformProcessResponse {
  status: 'ready' | 'limited' | 'error';
  platform: string;
  tool: string;
  title: string;
  author?: string;
  authorHandle?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  publishedAt?: string;
  sourceUrl: string;
  formats: ProcessedFormat[];
  limitationMessage?: string;
  notes?: string[];
}

interface FxTwitterResponse {
  code?: number;
  tweet?: {
    id?: string;
    text?: string;
    created_at?: string;
    author?: {
      name?: string;
      screen_name?: string;
      avatar_url?: string;
    };
    media?: {
      videos?: Array<{
        url?: string;
        thumbnail_url?: string;
        duration?: number;
        width?: number;
        height?: number;
        format?: string;
      }>;
      photos?: Array<{
        url?: string;
        width?: number;
        height?: number;
      }>;
    };
  };
}

export async function processTwitterUrl(
  url: string,
  tool: string,
): Promise<PlatformProcessResponse> {
  const parsed = new URL(url);
  const statusMatch = parsed.pathname.match(/\/([^/]+)\/status\/(\d+)/i);

  if (!statusMatch) {
    return {
      status: 'limited',
      platform: 'Twitter/X',
      tool,
      title: 'Twitter/X URL',
      sourceUrl: url,
      formats: [],
      limitationMessage:
        'Please provide a direct public Twitter/X post URL containing /status/<id>.',
    };
  }

  const [, username, statusId] = statusMatch;

  // 1. Try public FxTwitter metadata API for public tweets
  try {
    const apiRes = await fetchWithTimeout(
      `https://api.fxtwitter.com/${encodeURIComponent(username)}/status/${statusId}`,
      { timeoutMs: 8_000, headers: { Accept: 'application/json' } },
    );

    if (apiRes.ok) {
      const data = (await apiRes.json()) as FxTwitterResponse;
      const tweet = data.tweet;
      if (tweet) {
        const formats: ProcessedFormat[] = [];
        const videos = tweet.media?.videos ?? [];
        const photos = tweet.media?.photos ?? [];

        videos.forEach((vid, idx) => {
          if (vid.url) {
            const filename = `x-${statusId}-${idx + 1}.mp4`;
            formats.push({
              id: `vid-${idx}`,
              label: `MP4 Video (${vid.width ?? '?'}x${vid.height ?? '?'})`,
              format: 'MP4',
              quality: vid.height ? `${vid.height}p` : 'HD',
              downloadUrl: `/api/download?url=${encodeURIComponent(vid.url)}&filename=${encodeURIComponent(filename)}`,
              filename,
              type: 'video',
            });
          }
        });

        photos.forEach((photo, idx) => {
          if (photo.url) {
            const filename = `x-${statusId}-photo-${idx + 1}.jpg`;
            formats.push({
              id: `img-${idx}`,
              label: `Image (${photo.width ?? '?'}x${photo.height ?? '?'})`,
              format: 'JPG',
              quality: 'Original',
              downloadUrl: `/api/download?url=${encodeURIComponent(photo.url)}&filename=${encodeURIComponent(filename)}`,
              filename,
              type: 'image',
            });
          }
        });

        const firstThumb =
          videos[0]?.thumbnail_url || photos[0]?.url || tweet.author?.avatar_url;

        return {
          status: formats.length > 0 ? 'ready' : 'limited',
          platform: 'Twitter/X',
          tool,
          title: tweet.text?.slice(0, 140) || `Post by @${username}`,
          author: tweet.author?.name,
          authorHandle: tweet.author?.screen_name
            ? `@${tweet.author.screen_name}`
            : `@${username}`,
          thumbnailUrl: firstThumb,
          durationSeconds: videos[0]?.duration,
          publishedAt: tweet.created_at,
          sourceUrl: url,
          formats,
          limitationMessage:
            formats.length === 0
              ? 'This public post does not contain downloadable video or image attachments.'
              : undefined,
        };
      }
    }
  } catch {
    // Fall back to official Twitter oEmbed
  }

  // 2. Fallback: official Twitter/X oEmbed endpoint
  try {
    const oembedRes = await fetchWithTimeout(
      `https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}`,
      { timeoutMs: 8_000, headers: { Accept: 'application/json' } },
    );
    if (oembedRes.ok) {
      const oembed = (await oembedRes.json()) as {
        author_name?: string;
        author_url?: string;
      };
      return {
        status: 'limited',
        platform: 'Twitter/X',
        tool,
        title: `Public post by ${oembed.author_name ?? `@${username}`}`,
        author: oembed.author_name,
        authorHandle: `@${username}`,
        sourceUrl: url,
        formats: [],
        limitationMessage:
          'Public post metadata was verified via Twitter oEmbed, but direct media stream URLs were not exposed for this post.',
      };
    }
  } catch {
    // Ignore oEmbed failure
  }

  return {
    status: 'limited',
    platform: 'Twitter/X',
    tool,
    title: `Twitter/X Post (@${username})`,
    authorHandle: `@${username}`,
    sourceUrl: url,
    formats: [],
    limitationMessage:
      'Unable to retrieve public media for this post. It may be from a protected account, deleted, or temporarily rate-limited.',
  };
}
