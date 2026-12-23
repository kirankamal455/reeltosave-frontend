import { ToolSlug } from './tool.model';

export interface MediaFormatOption {
  id: string;
  label: string;
  format: string;
  quality: string;
  sizeBytes?: number;
  downloadUrl: string;
  filename: string;
  type: 'video' | 'image' | 'audio';
}

export interface MediaProcessResult {
  status: 'ready' | 'limited' | 'error';
  platform: string;
  tool: ToolSlug;
  title: string;
  author?: string;
  authorHandle?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  publishedAt?: string;
  sourceUrl: string;
  formats: MediaFormatOption[];
  limitationMessage?: string;
  notes?: string[];
}

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  detectedPlatform?: 'instagram' | 'facebook' | 'twitter' | 'other';
  suggestedTool?: ToolSlug;
  error?: string;
}
