import { MediaProcessResult } from '../models/media-result.model';
import { ToolSlug } from '../models/tool.model';

export interface MediaProcessorPort {
  processUrl(tool: ToolSlug, url: string): Promise<MediaProcessResult>;
  extractAudioFromFile(file: File): Promise<MediaProcessResult>;
}
