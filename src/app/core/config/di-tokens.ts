import { InjectionToken } from '@angular/core';
import { MediaProcessorPort } from '../../domain/ports/media-processor.port';

export const MEDIA_PROCESSOR_PORT = new InjectionToken<MediaProcessorPort>(
  'MEDIA_PROCESSOR_PORT',
);
