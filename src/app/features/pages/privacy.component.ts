import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-privacy',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 class="font-heading text-2xl font-semibold text-ink-primary">Privacy Policy</h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-secondary">
        ReelToSave is designed to minimise data collection and avoid storing user media.
      </p>

      <div class="mt-8 space-y-6 border-t border-border pt-8 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 class="font-heading text-base font-semibold text-ink-primary">
            No Account or Credential Collection
          </h2>
          <p class="mt-2">
            We do not require user accounts and never request social media logins, passwords, or session cookies.
          </p>
        </section>

        <section>
          <h2 class="font-heading text-base font-semibold text-ink-primary">
            Temporary File Cleanup
          </h2>
          <p class="mt-2">
            Files uploaded to the Audio Downloader for MP3 conversion are stored temporarily during processing and automatically deleted after download or within 15 minutes.
          </p>
        </section>
      </div>
    </div>
  `,
})
export class PrivacyComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.update({
      title: 'Privacy Policy — ReelToSave',
      description: 'ReelToSave privacy policy covering zero credential collection and automatic temporary file cleanup.',
      canonicalPath: '/privacy',
    });
  }
}
