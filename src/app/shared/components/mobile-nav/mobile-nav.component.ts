import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  Home,
  Image,
  LayoutGrid,
  LucideAngularModule,
  Music,
  Video,
} from 'lucide-angular';

@Component({
  selector: 'app-mobile-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      aria-label="Mobile bottom navigation"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-canvas pb-[env(safe-area-inset-bottom)] sm:hidden"
    >
      <div class="grid h-14 grid-cols-5">
        <a
          routerLink="/"
          routerLinkActive="text-accent"
          [routerLinkActiveOptions]="{ exact: true }"
          class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
        >
          <lucide-icon [img]="homeIcon" [size]="18" [strokeWidth]="1.75" />
          <span>Home</span>
        </a>

        <a
          routerLink="/tools/video-downloader"
          routerLinkActive="text-accent"
          class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
        >
          <lucide-icon [img]="videoIcon" [size]="18" [strokeWidth]="1.75" />
          <span>Video</span>
        </a>

        <a
          routerLink="/tools/photo-downloader"
          routerLinkActive="text-accent"
          class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
        >
          <lucide-icon [img]="photoIcon" [size]="18" [strokeWidth]="1.75" />
          <span>Photo</span>
        </a>

        <a
          routerLink="/tools/audio-downloader"
          routerLinkActive="text-accent"
          class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
        >
          <lucide-icon [img]="audioIcon" [size]="18" [strokeWidth]="1.75" />
          <span>Audio</span>
        </a>

        <a
          routerLink="/tools"
          routerLinkActive="text-accent"
          [routerLinkActiveOptions]="{ exact: true }"
          class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
        >
          <lucide-icon [img]="toolsIcon" [size]="18" [strokeWidth]="1.75" />
          <span>Tools</span>
        </a>
      </div>
    </nav>
  `,
})
export class MobileNavComponent {
  protected readonly homeIcon = Home;
  protected readonly videoIcon = Video;
  protected readonly photoIcon = Image;
  protected readonly audioIcon = Music;
  protected readonly toolsIcon = LayoutGrid;
}
