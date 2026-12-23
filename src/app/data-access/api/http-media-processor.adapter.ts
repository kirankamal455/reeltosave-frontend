import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MediaProcessResult } from '../../domain/models/media-result.model';
import { ToolSlug } from '../../domain/models/tool.model';
import { MediaProcessorPort } from '../../domain/ports/media-processor.port';

@Injectable({ providedIn: 'root' })
export class HttpMediaProcessorAdapter implements MediaProcessorPort {
  private readonly http = inject(HttpClient);
  private readonly apiBase = environment.apiBaseUrl.replace(/\/+$/, '');

  async processUrl(tool: ToolSlug, url: string): Promise<MediaProcessResult> {
    try {
      return await firstValueFrom(
        this.http.post<MediaProcessResult>(`${this.apiBase}/api/process`, { tool, url }),
      );
    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }

  async extractAudioFromFile(file: File): Promise<MediaProcessResult> {
    const formData = new FormData();
    formData.append('file', file);
    try {
      return await firstValueFrom(
        this.http.post<MediaProcessResult>(`${this.apiBase}/api/audio/extract`, formData),
      );
    } catch (err) {
      throw new Error(this.extractErrorMessage(err));
    }
  }

  private extractErrorMessage(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const serverMsg =
        typeof err.error === 'object' && err.error !== null && 'error' in err.error
          ? String((err.error as { error: unknown }).error)
          : null;
      if (serverMsg) return serverMsg;
      if (err.status === 429) {
        return 'Rate limit exceeded. Please wait a minute before trying again.';
      }
      if (err.status === 0) {
        return 'Unable to reach the processing server. Ensure the backend service is running.';
      }
      return `Request failed with status ${err.status}.`;
    }
    return err instanceof Error ? err.message : 'Unexpected processing error.';
  }
}
