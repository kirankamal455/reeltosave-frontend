import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { MEDIA_PROCESSOR_PORT } from './core/config/di-tokens';
import { HttpMediaProcessorAdapter } from './data-access/api/http-media-processor.adapter';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideHttpClient(),
    {
      provide: MEDIA_PROCESSOR_PORT,
      useExisting: HttpMediaProcessorAdapter,
    },
  ],
};
