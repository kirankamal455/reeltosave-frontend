export type ToolSlug =
  | 'reels-downloader'
  | 'video-downloader'
  | 'photo-downloader'
  | 'audio-downloader'
  | 'story-downloader'
  | 'profile-downloader'
  | 'facebook-downloader'
  | 'twitter-downloader';

export type PlatformId = 'instagram' | 'facebook' | 'twitter' | 'media';

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolFeature {
  title: string;
  description: string;
}

export interface ToolInstructionStep {
  title: string;
  description: string;
}

export interface ToolSeoMetadata {
  title: string;
  description: string;
  canonicalPath: string;
}

export interface ToolDefinition {
  slug: ToolSlug;
  name: string;
  shortDescription: string;
  route: `/tools/${ToolSlug}`;
  iconName: string;
  platform: PlatformId;
  supportedDomainsText: string;
  placeholder: string;
  supportsFileUpload: boolean;
  instructions: string[];
  instructionsHeading?: string;
  instructionsSubtitle?: string;
  instructionSteps?: ToolInstructionStep[];
  features?: ToolFeature[];
  overviewTitle?: string;
  overviewBody?: string;
  faqs: ToolFaq[];
  relatedSlugs: [ToolSlug, ToolSlug, ToolSlug];
  seo: ToolSeoMetadata;
}
