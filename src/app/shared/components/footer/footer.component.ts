import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-border bg-canvas">
      <div
        class="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-ink-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6"
      >
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a routerLink="/" class="hover:text-ink-primary">Home</a>
          <a routerLink="/tools" class="hover:text-ink-primary">Tools</a>
          <a routerLink="/about" class="hover:text-ink-primary">About</a>
          <a routerLink="/contact" class="hover:text-ink-primary">Contact</a>
          <a routerLink="/privacy" class="hover:text-ink-primary">Privacy Policy</a>
          <a routerLink="/terms" class="hover:text-ink-primary">Terms of Service</a>
        </div>

        <p class="text-xs text-ink-muted">
          &copy; {{ currentYear }} ReelToSave · Kirankamal. All rights reserved.
        </p>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly currentYear = new Date().getFullYear();
}
