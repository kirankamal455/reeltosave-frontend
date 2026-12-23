import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'tools',
    loadComponent: () =>
      import('./features/tools/tools-index.component').then((m) => m.ToolsIndexComponent),
  },
  {
    path: 'tools/video-downloader',
    data: { toolSlug: 'video-downloader' },
    loadComponent: () =>
      import('./features/tools/tool-detail.component').then((m) => m.ToolDetailComponent),
  },
  {
    path: 'tools/photo-downloader',
    data: { toolSlug: 'photo-downloader' },
    loadComponent: () =>
      import('./features/tools/tool-detail.component').then((m) => m.ToolDetailComponent),
  },
  {
    path: 'tools/audio-downloader',
    data: { toolSlug: 'audio-downloader' },
    loadComponent: () =>
      import('./features/tools/tool-detail.component').then((m) => m.ToolDetailComponent),
  },
  {
    path: 'tools/**',
    redirectTo: 'tools',
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./features/pages/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./features/pages/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./features/pages/privacy.component').then((m) => m.PrivacyComponent),
  },
  {
    path: 'terms',
    loadComponent: () =>
      import('./features/pages/terms.component').then((m) => m.TermsComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
