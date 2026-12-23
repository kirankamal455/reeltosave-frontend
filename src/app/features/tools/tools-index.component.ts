import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';
import { TOOL_CATALOG } from '../../domain/rules/tool-catalog';
import { ToolIconComponent } from '../../shared/components/tool-icon/tool-icon.component';

@Component({
  selector: 'app-tools-index',
  standalone: true,
  imports: [RouterLink, ToolIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div class="border-b border-border pb-6">
        <h1 class="font-heading text-2xl font-semibold text-ink-primary">
          Instagram Media Tools
        </h1>
        <p class="mt-2 text-sm text-ink-secondary">
          Focused utilities for inspecting public Instagram links and extracting authorised video, photo, and MP3 audio.
        </p>
      </div>

      <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        @for (tool of tools; track tool.slug) {
          <a
            [routerLink]="tool.route"
            class="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 hover:bg-surface-hover"
          >
            <div>
              <div class="mb-3 text-ink-secondary group-hover:text-ink-primary">
                <app-tool-icon [name]="tool.iconName" [size]="18" />
              </div>
              <h2 class="font-heading text-sm font-semibold text-ink-primary">
                {{ tool.name }}
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {{ tool.shortDescription }}
              </p>
            </div>
            <p class="mt-4 text-xs text-ink-muted">
              {{ tool.supportedDomainsText }}
            </p>
          </a>
        }
      </div>
    </div>
  `,
})
export class ToolsIndexComponent implements OnInit {
  private readonly seo = inject(SeoService);
  protected readonly tools = TOOL_CATALOG;

  ngOnInit(): void {
    this.seo.update({
      title: 'All Tools — ReelToSave',
      description:
        'Browse ReelToSave Instagram video, photo, and MP3 audio downloader tools.',
      canonicalPath: '/tools',
    });
  }
}
