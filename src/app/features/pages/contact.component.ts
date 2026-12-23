import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 class="font-heading text-2xl font-semibold text-ink-primary">Contact</h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-secondary">
        For support inquiries, bug reports, or copyright takedown notices, reach out using the contact details below.
      </p>

      <div class="mt-8 rounded-lg border border-border bg-surface p-6 text-sm text-ink-secondary">
        <p>
          General &amp; DMCA inquiries:
          <a
            href="mailto:kirankamal45@gmail.com"
            class="font-mono text-ink-primary underline underline-offset-4 hover:text-accent"
          >
            kirankamal45&#64;gmail.com
          </a>
        </p>
        <p class="mt-2 text-xs text-ink-muted">
          Please include the relevant URL and tool name when reporting an issue.
        </p>
      </div>
    </div>
  `,
})
export class ContactComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.update({
      title: 'Contact — ReelToSave',
      description: 'Contact ReelToSave for support, bug reports, or takedown requests.',
      canonicalPath: '/contact',
    });
  }
}
