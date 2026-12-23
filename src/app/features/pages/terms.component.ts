import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-terms',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 class="font-heading text-2xl font-semibold text-ink-primary">Terms of Service</h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-secondary">
        By using ReelToSave, you agree to process only media that you own or are legally authorised to download and convert.
      </p>

      <div class="mt-8 space-y-6 border-t border-border pt-8 text-sm leading-relaxed text-ink-secondary">
        <section>
          <h2 class="font-heading text-base font-semibold text-ink-primary">
            Permitted Use
          </h2>
          <p class="mt-2">
            ReelToSave may not be used to infringe copyright, circumvent DRM or technical protection measures, or access private accounts.
          </p>
        </section>

        <section>
          <h2 class="font-heading text-base font-semibold text-ink-primary">
            Service Availability
          </h2>
          <p class="mt-2">
            Availability of metadata and media streams depends on what each source platform exposes publicly. ReelToSave does not guarantee that every URL can be downloaded.
          </p>
        </section>
      </div>
    </div>
  `,
})
export class TermsComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.update({
      title: 'Terms of Service — ReelToSave',
      description: 'ReelToSave terms of service and authorised content usage guidelines.',
      canonicalPath: '/terms',
    });
  }
}
