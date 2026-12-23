import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  Film,
  Image,
  LucideAngularModule,
  Moon,
  Music,
  Sun,
  Video,
} from 'lucide-angular';
import { ThemeService } from '../../../core/state/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="sticky top-0 z-30 border-b border-border bg-canvas">
      <div class="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        <!-- Brand -->
        <a
          routerLink="/"
          class="inline-flex items-center gap-2 font-heading text-base font-semibold tracking-tight text-ink-primary hover:opacity-80"
        >
          <span
            class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-ink-primary"
          >
            <lucide-icon [img]="brandIcon" [size]="15" [strokeWidth]="1.75" />
          </span>
          <span>ReelToSave</span>
        </a>

        <!-- Center Tool Switcher (Desktop; Mobile uses bottom nav) -->
        <nav
          aria-label="Instagram downloader tools"
          class="hidden items-center rounded-md border border-border bg-surface p-1 sm:flex"
        >
          <a
            routerLink="/tools/video-downloader"
            routerLinkActive="bg-accent text-white"
            class="inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium text-ink-secondary hover:text-ink-primary"
          >
            <lucide-icon [img]="videoIcon" [size]="14" [strokeWidth]="1.75" />
            <span>Video</span>
          </a>
          <a
            routerLink="/tools/photo-downloader"
            routerLinkActive="bg-accent text-white"
            class="inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium text-ink-secondary hover:text-ink-primary"
          >
            <lucide-icon [img]="photoIcon" [size]="14" [strokeWidth]="1.75" />
            <span>Photo</span>
          </a>
          <a
            routerLink="/tools/audio-downloader"
            routerLinkActive="bg-accent text-white"
            class="inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium text-ink-secondary hover:text-ink-primary"
          >
            <lucide-icon [img]="audioIcon" [size]="14" [strokeWidth]="1.75" />
            <span>Audio</span>
          </a>
        </nav>

        <!-- Right Utility Links & Theme Toggle -->
        <div class="flex items-center gap-4 text-sm">
          <a
            routerLink="/tools"
            routerLinkActive="text-ink-primary font-medium"
            [routerLinkActiveOptions]="{ exact: true }"
            class="hidden text-ink-secondary hover:text-ink-primary md:inline"
          >
            All Tools
          </a>
          <a
            routerLink="/about"
            routerLinkActive="text-ink-primary font-medium"
            class="text-xs text-ink-secondary hover:text-ink-primary sm:text-sm"
          >
            About
          </a>

          <button
            type="button"
            (click)="themeService.toggle()"
            [attr.aria-label]="
              themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            "
            class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
          >
            @if (themeService.theme() === 'dark') {
              <lucide-icon [img]="sunIcon" [size]="15" [strokeWidth]="1.75" />
            } @else {
              <lucide-icon [img]="moonIcon" [size]="15" [strokeWidth]="1.75" />
            }
          </button>
        </div>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  protected readonly themeService = inject(ThemeService);
  protected readonly brandIcon = Film;
  protected readonly videoIcon = Video;
  protected readonly photoIcon = Image;
  protected readonly audioIcon = Music;
  protected readonly sunIcon = Sun;
  protected readonly moonIcon = Moon;
}
