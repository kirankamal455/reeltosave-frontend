import { ToolDefinition, ToolSlug } from '../models/tool.model';

export const TOOL_CATALOG: readonly ToolDefinition[] = [
  {
    slug: 'video-downloader',
    name: 'Instagram Video Downloader',
    shortDescription: 'Process public Instagram video and Reel URLs and preview available formats.',
    route: '/tools/video-downloader',
    iconName: 'video',
    platform: 'instagram',
    supportedDomainsText: 'instagram.com/reel/ · instagram.com/tv/ · instagram.com/p/',
    placeholder: 'https://www.instagram.com/reel/...',
    supportsFileUpload: false,
    instructions: [
      'Copy the video link from Instagram.',
      'Paste it above.',
      'Save the MP4.',
    ],
    instructionsHeading: 'How to Download Instagram Videos in 3 Steps',
    instructionsSubtitle: 'Saving a video takes less than a minute, on any device:',
    instructionSteps: [
      {
        title: 'Copy the video link',
        description:
          'In the Instagram app, tap the share (paper plane) icon under the video and choose "Copy link". On a computer, copy the post address from your browser\'s address bar.',
      },
      {
        title: 'Paste it above',
        description:
          'Paste the link into the box at the top of this page, or tap "Paste link". Processing starts on its own—there is no extra button to press.',
      },
      {
        title: 'Save the MP4',
        description:
          'When the preview appears, tap "Download". The video is saved to your device as an MP4 file, ready to watch offline.',
      },
    ],
    faqs: [
      {
        question: 'Can I preview the Instagram video before downloading?',
        answer:
          'Yes. When a video stream is resolved, ReelToSave displays an inline video player so you can play and scrub the video directly in your browser before saving the MP4.',
      },
      {
        question: 'What video format and quality are supported?',
        answer:
          'Videos are provided in standard MP4 format at the highest resolution exposed by Instagram or the configured media provider.',
      },
      {
        question: 'Can this tool download private Instagram videos?',
        answer:
          'No. ReelToSave never bypasses authentication, login walls, or third-party private account restrictions. Only public Instagram URLs or media from your own connected Business/Creator account can be processed.',
      },
      {
        question: 'Do I need to install an app or browser extension?',
        answer:
          'No. ReelToSave works directly in any modern mobile or desktop browser with no software installation or Instagram password required.',
      },
    ],
    relatedSlugs: ['photo-downloader', 'audio-downloader', 'video-downloader'],
    seo: {
      title: 'Instagram Video Downloader — ReelToSave',
      description:
        'Process public Instagram video and Reel URLs and preview authorised MP4 download formats.',
      canonicalPath: '/tools/video-downloader',
    },
  },
  {
    slug: 'photo-downloader',
    name: 'Instagram Photo Downloader',
    shortDescription:
      'Grab Instagram photos, carousels and cover thumbnails in original resolution. Paste a link and save available images.',
    route: '/tools/photo-downloader',
    iconName: 'image',
    platform: 'instagram',
    supportedDomainsText: 'instagram.com/p/ · instagram.com/reel/',
    placeholder: 'https://www.instagram.com/p/...',
    supportsFileUpload: false,
    instructions: [
      'Copy the Instagram photo or carousel link.',
      'Paste the link into the downloader above.',
      'Click "Download" to save the photo.',
    ],
    instructionsHeading: 'Steps to Download Instagram Photos',
    instructionsSubtitle: 'Follow these 3 simple steps to save IG images:',
    instructionSteps: [
      {
        title: 'Copy the photo link',
        description: 'Copy the Instagram photo or carousel link from the Share menu or browser address bar.',
      },
      {
        title: 'Paste the link above',
        description: 'Paste the link into the downloader box above, or tap "Paste link".',
      },
      {
        title: 'Save the photo',
        description: 'Click "Download" when the preview appears to save the image to your device.',
      },
    ],
    features: [
      {
        title: 'Original Resolution',
        description:
          'Retrieves publicly exposed Instagram photos and cover thumbnails at their highest available resolution.',
      },
      {
        title: 'Carousels & Thumbnails',
        description:
          'Supports single photo posts, carousel post links, and public Reel cover thumbnails.',
      },
      {
        title: 'No Software or Login',
        description:
          'Runs directly in your browser without desktop apps, extensions, or Instagram passwords.',
      },
      {
        title: 'Privacy First',
        description:
          'Public URLs are inspected on demand with zero credential collection or media storage.',
      },
    ],
    overviewTitle: 'High-Resolution Instagram Photo & Thumbnail Downloader',
    overviewBody:
      'ReelToSave Instagram Photo Downloader inspects publicly accessible Instagram post and Reel URLs to retrieve available JPEG images and cover thumbnails without watermarks. Private accounts and login-gated posts are never bypassed.',
    faqs: [
      {
        question: 'Can I download multiple photos or carousel posts?',
        answer:
          'Where Instagram exposes public carousel or post metadata without authentication, ReelToSave lists all available image formats for download.',
      },
      {
        question: 'What is the quality of the downloaded photos?',
        answer:
          'Images are returned in the highest public JPEG resolution served by Instagram for that post.',
      },
      {
        question: 'Can I download Instagram video thumbnails?',
        answer:
          'Yes. Pasting a public Instagram Reel or video URL into the Photo Downloader extracts its public cover thumbnail when exposed.',
      },
      {
        question: 'Can I download photos from private Instagram accounts?',
        answer:
          'No. Only publicly visible posts that do not require an authenticated session can be inspected.',
      },
      {
        question: 'Do I need to install any software or create an account?',
        answer:
          'No. ReelToSave works in any modern browser with no registration or software installation.',
      },
    ],
    relatedSlugs: ['video-downloader', 'audio-downloader', 'photo-downloader'],
    seo: {
      title: 'Instagram Photo Downloader — ReelToSave',
      description:
        'Grab Instagram photos, carousels and cover thumbnails in original resolution.',
      canonicalPath: '/tools/photo-downloader',
    },
  },
  {
    slug: 'audio-downloader',
    name: 'Instagram Audio Downloader',
    shortDescription: 'Extract clean 192 kbps MP3 audio from public Instagram Reels and video links.',
    route: '/tools/audio-downloader',
    iconName: 'music',
    platform: 'instagram',
    supportedDomainsText: 'instagram.com/reel/ · instagram.com/tv/ · instagram.com/p/',
    placeholder: 'https://www.instagram.com/reel/...',
    supportsFileUpload: false,
    instructions: [
      'Copy the link of the Instagram Reel or Video.',
      'Paste the link into the downloader above.',
      'Click "Download" to save the MP3 audio track.',
    ],
    instructionsHeading: 'Steps to Download Instagram Audio',
    instructionsSubtitle: 'Extract MP3 from Instagram in 3 easy steps:',
    instructionSteps: [
      {
        title: 'Copy the link',
        description: 'Copy the link of the Instagram Reel or Video from the Share menu or browser address bar.',
      },
      {
        title: 'Paste the link above',
        description: 'Paste the link into the downloader box above, or tap "Paste link".',
      },
      {
        title: 'Save the MP3 track',
        description: 'Click "Download" next to the 192 kbps MP3 option to save the extracted audio track.',
      },
    ],
    features: [
      {
        title: '192 kbps MP3 Output',
        description: 'Converts Instagram video audio tracks into standard 44.1 kHz stereo MP3 files using FFmpeg.',
      },
      {
        title: 'No Extra Software',
        description: 'Runs directly in your browser without installing desktop converters or browser extensions.',
      },
      {
        title: 'Instant Audio Preview',
        description: 'Listen to the extracted audio directly in the inline player before saving it to your device.',
      },
      {
        title: 'Automatic Cleanup',
        description: 'Temporary MP3 conversion files are deleted automatically right after download.',
      },
    ],
    overviewTitle: 'High-Quality Instagram Audio Extraction',
    overviewBody:
      'ReelToSave Instagram Audio Downloader separates the audio stream from public Instagram Reels and videos using server-side FFmpeg transcoding. No account or login is required, and temporary files are automatically purged.',
    faqs: [
      {
        question: 'How does Instagram Audio Downloader create MP3 files?',
        answer:
          'When you paste a public Instagram Reel or video URL, ReelToSave extracts the audio track using server-side FFmpeg and converts it to a 192 kbps MP3 file.',
      },
      {
        question: 'Can I listen to the audio before downloading?',
        answer:
          'Yes. An inline audio player appears in the results card so you can play the track directly in your browser before saving.',
      },
      {
        question: 'Are converted audio files stored on the server?',
        answer:
          'No. Temporary MP3 files created during conversion are automatically deleted after download or within 15 minutes.',
      },
      {
        question: 'Can I extract audio from private Instagram accounts?',
        answer:
          'No. ReelToSave only processes publicly accessible Instagram URLs and never bypasses private account restrictions.',
      },
    ],
    relatedSlugs: ['video-downloader', 'photo-downloader', 'audio-downloader'],
    seo: {
      title: 'Instagram Audio Downloader — ReelToSave',
      description:
        'Extract 192 kbps MP3 audio from authorised Instagram video uploads or supported public Instagram URLs.',
      canonicalPath: '/tools/audio-downloader',
    },
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOL_CATALOG.find((t) => t.slug === slug);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.relatedSlugs
    .filter((slug) => slug !== tool.slug)
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is ToolDefinition => Boolean(t));
}
