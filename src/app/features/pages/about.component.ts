import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-about',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 class="font-heading text-2xl font-semibold text-ink-primary">About ReelToSave</h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-secondary">
        ReelToSave is a minimalist suite of Instagram media inspection and authorised download tools built for creators, archivists, and developers.
      </p>

      <div class="mt-8 space-y-6 border-t border-border pt-8 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 class="font-heading text-base font-semibold text-ink-primary">
            Platform Compliance & Limitations
          </h2>
          <p class="mt-2">
            ReelToSave only inspects publicly accessible URLs using permitted metadata endpoints and user-uploaded media files. We never ask for social media passwords or session cookies, and we do not bypass authentication, private-account restrictions, or DRM.
          </p>
        </section>

        <section>
          <h2 class="font-heading text-base font-semibold text-ink-primary">
            Authorised Use Only
          </h2>
          <p class="mt-2">
            Only process and download content you own, have explicit permission to use, or are otherwise authorised to save under applicable copyright law and platform terms.
          </p>
        </section>
      </div>
    </div>
  `,
})
export class AboutComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.update({
      title: 'About — ReelToSave',
      description: 'Learn about ReelToSave, our platform compliance principles, and supported media tools.',
      canonicalPath: '/about',
    });
  }
}
