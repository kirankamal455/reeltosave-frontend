import { inject, Injectable, signal } from '@angular/core';
import { MediaProcessResult } from '../../domain/models/media-result.model';
import { ToolSlug } from '../../domain/models/tool.model';
import { validateSocialUrl } from '../../domain/rules/url-validator.rule';
import { MEDIA_PROCESSOR_PORT } from '../config/di-tokens';

export type ProcessStage = 'idle' | 'validating' | 'processing' | 'done' | 'error';

@Injectable()
export class DownloaderFacadeService {
  private readonly processor = inject(MEDIA_PROCESSOR_PORT);

  readonly stage = signal<ProcessStage>('idle');
  readonly statusMessage = signal<string>('');
  readonly errorMessage = signal<string | null>(null);
  readonly result = signal<MediaProcessResult | null>(null);

  reset(): void {
    this.stage.set('idle');
    this.statusMessage.set('');
    this.errorMessage.set(null);
    this.result.set(null);
  }

  async processUrl(tool: ToolSlug, rawUrl: string): Promise<void> {
    this.errorMessage.set(null);
    this.result.set(null);
    this.stage.set('validating');
    this.statusMessage.set('Validating URL format and platform rules...');

    const validation = validateSocialUrl(rawUrl, tool);
    if (!validation.valid || !validation.normalizedUrl) {
      this.stage.set('error');
      this.statusMessage.set('');
      this.errorMessage.set(validation.error ?? 'Invalid URL.');
      return;
    }

    this.stage.set('processing');
    this.statusMessage.set('Querying permitted public metadata endpoints...');

    try {
      const response = await this.processor.processUrl(tool, validation.normalizedUrl);
      this.result.set(response);
      this.stage.set('done');
      this.statusMessage.set(
        response.status === 'ready'
          ? 'Media metadata resolved.'
          : 'Processed with platform limitations.',
      );
    } catch (err) {
      this.stage.set('error');
      this.statusMessage.set('');
      this.errorMessage.set(
        err instanceof Error ? err.message : 'Unable to process this URL right now.',
      );
    }
  }

  async extractAudioFile(file: File): Promise<void> {
    this.errorMessage.set(null);
    this.result.set(null);
    this.stage.set('processing');
    this.statusMessage.set('Uploading and extracting MP3 audio via FFmpeg...');

    try {
      const response = await this.processor.extractAudioFromFile(file);
      this.result.set(response);
      this.stage.set('done');
      this.statusMessage.set('Audio extraction complete.');
    } catch (err) {
      this.stage.set('error');
      this.statusMessage.set('');
      this.errorMessage.set(
        err instanceof Error ? err.message : 'Audio extraction failed.',
      );
    }
  }
}
