import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ChevronDown, ChevronRight, LucideAngularModule } from 'lucide-angular';
import { SeoService } from '../../core/services/seo.service';
import { ToolDefinition } from '../../domain/models/tool.model';
import { getRelatedTools, getToolBySlug, TOOL_CATALOG } from '../../domain/rules/tool-catalog';
import { ToolIconComponent } from '../../shared/components/tool-icon/tool-icon.component';
import { UrlProcessorComponent } from '../../shared/components/url-processor/url-processor.component';

@Component({
  selector: 'app-tool-detail',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ToolIconComponent, UrlProcessorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
      <!-- Breadcrumb -->
      <nav aria-label="Breadcrumb" class="mb-6 flex items-center gap-1.5 text-xs text-ink-muted">
        <a routerLink="/" class="hover:text-ink-primary">Home</a>
        <lucide-icon [img]="chevronRightIcon" [size]="12" />
        <a routerLink="/tools" class="hover:text-ink-primary">Tools</a>
        <lucide-icon [img]="chevronRightIcon" [size]="12" />
        <span class="text-ink-secondary">{{ tool().name }}</span>
      </nav>

      <!-- Header -->
      <div class="border-b border-border pb-6">
        <div class="flex items-center gap-3">
          <div
            class="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-ink-primary"
          >
            <app-tool-icon [name]="tool().iconName" [size]="18" />
          </div>
          <div>
            <h1 class="font-heading text-2xl font-semibold text-ink-primary">
              {{ tool().name }}
            </h1>
            <p class="mt-0.5 text-xs text-ink-muted">
              {{ tool().supportedDomainsText }}
            </p>
          </div>
        </div>
        <p class="mt-4 text-sm leading-relaxed text-ink-secondary">
          {{ tool().shortDescription }}
        </p>
      </div>

      <!-- Processor -->
      <div class="mt-8">
        <app-url-processor [tool]="tool()" [initialUrl]="initialUrl()" />
      </div>

      <!-- Instructions -->
      <section class="mt-12 border-t border-border pt-8">
        <h2 class="font-heading text-lg font-semibold text-ink-primary">
          {{ tool().instructionsHeading || 'How to use ' + tool().name }}
        </h2>
        @if (tool().instructionsSubtitle) {
          <p class="mt-1.5 text-sm text-ink-secondary">
            {{ tool().instructionsSubtitle }}
          </p>
        }

        @if (tool().instructionSteps && tool().instructionSteps!.length > 0) {
          <ol class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            @for (step of tool().instructionSteps; track step.title; let idx = $index) {
              <li class="rounded-lg border border-border bg-surface p-5">
                <span class="font-mono text-xs text-ink-muted">0{{ idx + 1 }}</span>
                <h3 class="mt-2 font-heading text-sm font-semibold text-ink-primary">
                  {{ step.title }}
                </h3>
                <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {{ step.description }}
                </p>
              </li>
            }
          </ol>
        } @else {
          <ol class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            @for (step of tool().instructions; track step; let idx = $index) {
              <li class="flex gap-3 rounded-lg border border-border bg-surface p-4 text-sm text-ink-secondary">
                <span class="font-mono text-xs text-ink-muted pt-0.5">0{{ idx + 1 }}</span>
                <span>{{ step }}</span>
              </li>
            }
          </ol>
        }
      </section>

      @if (tool().features && tool().features!.length > 0) {
        <section class="mt-12 border-t border-border pt-8">
          <h2 class="font-heading text-lg font-semibold text-ink-primary">
            Key Features
          </h2>
          <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            @for (feat of tool().features; track feat.title) {
              <div class="rounded-lg border border-border bg-surface p-5">
                <h3 class="font-heading text-sm font-semibold text-ink-primary">
                  {{ feat.title }}
                </h3>
                <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {{ feat.description }}
                </p>
              </div>
            }
          </div>
        </section>
      }

      @if (tool().overviewTitle && tool().overviewBody) {
        <section class="mt-12 border-t border-border pt-8">
          <h2 class="font-heading text-lg font-semibold text-ink-primary">
            {{ tool().overviewTitle }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-ink-secondary">
            {{ tool().overviewBody }}
          </p>
        </section>
      }

      <!-- FAQs (interactive accordion) -->
      <section class="mt-12 border-t border-border pt-8">
        <h2 class="font-heading text-lg font-semibold text-ink-primary">
          Frequently Asked Questions
        </h2>
        <div class="mt-4 divide-y divide-border rounded-lg border border-border bg-surface">
          @for (faq of tool().faqs; track faq.question; let idx = $index) {
            <div>
              <button
                type="button"
                (click)="toggleFaq(idx)"
                [attr.aria-expanded]="openFaqIndex() === idx"
                class="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-surface-hover"
              >
                <span class="font-heading text-sm font-semibold text-ink-primary">
                  {{ faq.question }}
                </span>
                <lucide-icon
                  [img]="chevronDownIcon"
                  [size]="16"
                  [class]="
                    openFaqIndex() === idx
                      ? 'shrink-0 rotate-180 text-ink-primary'
                      : 'shrink-0 text-ink-muted'
                  "
                />
              </button>
              @if (openFaqIndex() === idx) {
                <div class="px-5 pb-5 text-sm leading-relaxed text-ink-secondary">
                  {{ faq.answer }}
                </div>
              }
            </div>
          }
        </div>
      </section>

      <!-- Related Tools -->
      <section class="mt-12 border-t border-border pt-8">
        <h2 class="font-heading text-lg font-semibold text-ink-primary">
          Related Tools
        </h2>
        <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          @for (rel of relatedTools(); track rel.slug) {
            <a
              [routerLink]="rel.route"
              class="group flex items-start gap-3.5 rounded-lg border border-border bg-surface p-4 hover:border-ink-muted hover:bg-surface-hover"
            >
              <div
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border bg-canvas text-ink-secondary group-hover:text-ink-primary"
              >
                <app-tool-icon [name]="rel.iconName" [size]="15" />
              </div>
              <div class="min-w-0">
                <h3 class="font-heading text-sm font-semibold text-ink-primary">
                  {{ rel.name }}
                </h3>
                <p class="mt-1 text-xs text-ink-secondary">
                  {{ rel.shortDescription }}
                </p>
              </div>
            </a>
          }
        </div>
      </section>
    </div>
  `,
})
export class ToolDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  protected readonly chevronRightIcon = ChevronRight;
  protected readonly chevronDownIcon = ChevronDown;
  protected readonly openFaqIndex = signal<number | null>(0);

  private readonly routeData = toSignal(this.route.data, { initialValue: {} });
  private readonly queryParams = toSignal(this.route.queryParamMap);

  protected readonly tool = computed<ToolDefinition>(() => {
    const slug = (this.routeData() as { toolSlug?: string })?.toolSlug ?? 'video-downloader';
    return getToolBySlug(slug) ?? TOOL_CATALOG[0];
  });

  protected readonly initialUrl = computed<string>(() => {
    return this.queryParams()?.get('url') ?? '';
  });

  protected readonly relatedTools = computed(() => getRelatedTools(this.tool()));

  constructor() {
    effect(() => {
      const current = this.tool();
      this.openFaqIndex.set(0);
      this.seo.update({
        title: current.seo.title,
        description: current.seo.description,
        canonicalPath: current.seo.canonicalPath,
        keywords: `${current.name.toLowerCase()}, instagram downloader, reeltosave`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebApplication',
              name: `${current.name} — ReelToSave`,
              description: current.seo.description,
              applicationCategory: 'MultimediaApplication',
              operatingSystem: 'All',
            },
            {
              '@type': 'FAQPage',
              mainEntity: current.faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer,
                },
              })),
            },
          ],
        },
      });
    });
  }

  protected toggleFaq(index: number): void {
    this.openFaqIndex.update((curr) => (curr === index ? null : index));
  }
}
