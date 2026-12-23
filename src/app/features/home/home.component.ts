import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardPaste,
  Copy,
  Download,
  Link2,
  LucideAngularModule,
  Play,
  Share2,
  X,
} from 'lucide-angular';
import { SeoService } from '../../core/services/seo.service';
import { TOOL_CATALOG } from '../../domain/rules/tool-catalog';
import { validateSocialUrl } from '../../domain/rules/url-validator.rule';
import { ToolIconComponent } from '../../shared/components/tool-icon/tool-icon.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, ToolIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 sm:px-6">
      <!-- Hero -->
      <section class="border-b border-border py-14 sm:py-20">
        <div class="mx-auto max-w-2xl text-center">
          <p class="text-xs font-medium text-ink-muted">
            Instagram Media Tools · Video · Photo · Audio
          </p>

          <h1
            class="mt-3 font-heading text-2xl font-semibold tracking-tight text-ink-primary sm:text-4xl"
          >
            Download Your Favourite Instagram Content
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            Simple, fast and convenient tools to inspect public Instagram links, preview media, and save authorised Video, Photo, and 192 kbps MP3 Audio.
          </p>

          <form (ngSubmit)="onHeroSubmit()" class="mt-8">
            <div
              class="flex flex-col gap-2 rounded-lg border border-border bg-surface p-2 sm:flex-row sm:items-center"
            >
              <div class="relative flex flex-1 items-center">
                <input
                  type="url"
                  name="heroUrl"
                  [(ngModel)]="heroUrl"
                  placeholder="Paste your Instagram video, reel or photo URL here..."
                  autocomplete="off"
                  spellcheck="false"
                  aria-label="Instagram URL"
                  class="h-10 w-full rounded-md bg-transparent px-3 pr-20 font-mono text-sm text-ink-primary placeholder:font-sans placeholder:text-ink-muted focus:outline-none"
                />

                <div class="absolute right-1 flex items-center gap-1">
                  @if (heroUrl.length > 0) {
                    <button
                      type="button"
                      (click)="clearHeroUrl()"
                      aria-label="Clear URL"
                      class="inline-flex h-7 w-7 items-center justify-center rounded text-ink-muted hover:bg-surface-hover hover:text-ink-primary"
                    >
                      <lucide-icon [img]="clearIcon" [size]="14" />
                    </button>
                  }
                  <button
                    type="button"
                    (click)="pasteHeroUrl()"
                    class="inline-flex h-7 items-center gap-1 rounded border border-border bg-canvas px-2 text-xs font-medium text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                  >
                    <lucide-icon [img]="pasteIcon" [size]="12" />
                    <span>Paste</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                class="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover"
              >
                <span>Download</span>
                <lucide-icon [img]="arrowIcon" [size]="14" />
              </button>
            </div>

            @if (heroError()) {
              <p role="alert" class="mt-2.5 text-left text-xs text-red-500 dark:text-red-400">
                {{ heroError() }}
              </p>
            }

            <p class="mt-3 text-xs text-ink-muted">
              Supports Reels, Video Posts, Carousel Photos, and MP3 Audio Extraction
            </p>
          </form>
        </div>
      </section>

      <!-- Instagram Tools (Video, Photo, Audio) -->
      <section class="border-b border-border py-14">
        <div class="mb-6 flex items-baseline justify-between">
          <h2 class="font-heading text-lg font-semibold text-ink-primary">
            Instagram Tools
          </h2>
          <a
            routerLink="/tools"
            class="inline-flex items-center gap-1 text-sm text-ink-secondary hover:text-ink-primary"
          >
            <span>View all</span>
            <lucide-icon [img]="arrowIcon" [size]="14" />
          </a>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          @for (tool of tools; track tool.slug) {
            <a
              [routerLink]="tool.route"
              class="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 hover:border-ink-muted hover:bg-surface-hover"
            >
              <div>
                <div class="mb-4 flex items-center justify-between">
                  <div
                    class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-canvas text-ink-secondary group-hover:text-ink-primary"
                  >
                    <app-tool-icon [name]="tool.iconName" [size]="17" />
                  </div>
                  <lucide-icon
                    [img]="arrowIcon"
                    [size]="15"
                    class="text-ink-muted group-hover:text-ink-primary"
                  />
                </div>
                <h3 class="font-heading text-sm font-semibold text-ink-primary">
                  {{ tool.name }}
                </h3>
                <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {{ tool.shortDescription }}
                </p>
              </div>
              <p class="mt-4 border-t border-border pt-3 font-mono text-[11px] text-ink-muted">
                {{ tool.supportedDomainsText }}
              </p>
            </a>
          }
        </div>
      </section>

      <!-- Step-by-Step Guide: How to Copy & Download -->
      <section class="py-14">
        <div class="mb-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 class="font-heading text-lg font-semibold text-ink-primary">
            How to Copy a Link &amp; Download
          </h2>
          <p class="text-xs text-ink-muted">
            4 quick steps from Instagram to your device
          </p>
        </div>

        <ol class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (step of steps; track step.num) {
            <li class="flex flex-col justify-between rounded-lg border border-border bg-surface p-5">
              <div>
                <div class="flex items-center justify-between">
                  <span class="font-mono text-xs text-ink-muted">0{{ step.num }}</span>
                  <div
                    class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-canvas text-ink-secondary"
                  >
                    <lucide-icon [img]="step.icon" [size]="15" [strokeWidth]="1.75" />
                  </div>
                </div>

                <h3 class="mt-4 font-heading text-sm font-semibold text-ink-primary">
                  {{ step.title }}
                </h3>
                <p class="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {{ step.text }}
                </p>
              </div>

              <!-- Mini visual preview of the step -->
              <div
                class="mt-4 rounded border border-border bg-canvas px-3 py-2 font-mono text-[11px] text-ink-muted"
              >
                {{ step.hint }}
              </div>
            </li>
          }
        </ol>

        <!-- Accepted URL Formats Reference -->
        <div class="mt-6 rounded-lg border border-border bg-surface p-5">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 class="font-heading text-sm font-semibold text-ink-primary">
                Supported Instagram Link Formats
              </h3>
              <p class="mt-1 text-xs text-ink-secondary">
                Copy the link from the Share menu on any Reel, video post, or photo post.
              </p>
            </div>

            <div class="flex flex-col gap-2 sm:flex-row">
              @for (ex of exampleUrls; track ex.label) {
                <button
                  type="button"
                  (click)="copyExample(ex.url)"
                  class="inline-flex items-center justify-between gap-2 rounded-md border border-border bg-canvas px-3 py-1.5 font-mono text-xs text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                >
                  <span>{{ ex.label }}</span>
                  <lucide-icon
                    [img]="copiedUrl() === ex.url ? checkIcon : copyIcon"
                    [size]="13"
                  />
                </button>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- Frequently Asked Questions -->
      <section class="border-t border-border py-14">
        <h2 class="font-heading text-lg font-semibold text-ink-primary">
          Frequently Asked Questions
        </h2>

        <div class="mt-6 divide-y divide-border rounded-lg border border-border bg-surface">
          @for (faq of faqs; track faq.question; let idx = $index) {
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
    </div>
  `,
})
export class HomeComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  protected readonly tools = TOOL_CATALOG;
  protected readonly arrowIcon = ArrowRight;
  protected readonly pasteIcon = ClipboardPaste;
  protected readonly clearIcon = X;
  protected readonly copyIcon = Copy;
  protected readonly checkIcon = Check;
  protected readonly chevronDownIcon = ChevronDown;

  protected heroUrl = '';
  protected readonly heroError = signal<string | null>(null);
  protected readonly copiedUrl = signal<string | null>(null);
  protected readonly openFaqIndex = signal<number | null>(0);

  protected readonly steps = [
    {
      num: 1,
      icon: Share2,
      title: 'Tap Share on Instagram',
      text: 'Open any Reel, video, or photo post on Instagram and tap the Share (paper plane) or ⋯ icon.',
      hint: 'Share menu → Copy link',
    },
    {
      num: 2,
      icon: Link2,
      title: 'Paste the Copied URL',
      text: 'Return here, tap Paste in the input bar above, and pick Video, Photo, or Audio.',
      hint: 'instagram.com/reel/...',
    },
    {
      num: 3,
      icon: Play,
      title: 'Preview & Check Formats',
      text: 'Click Download to inspect the link, play the video or audio preview, and check available formats.',
      hint: 'MP4 · JPG · MP3 192 kbps',
    },
    {
      num: 4,
      icon: Download,
      title: 'Save to Your Device',
      text: 'Click Download next to your chosen format to save the authorised media directly.',
      hint: 'Direct browser download',
    },
  ];

  protected readonly exampleUrls = [
    { label: 'instagram.com/reel/...', url: 'https://www.instagram.com/reel/' },
    { label: 'instagram.com/p/...', url: 'https://www.instagram.com/p/' },
  ];

  protected readonly faqs = [
    {
      question: 'How do I copy an Instagram Reel or photo link?',
      answer:
        'Open the Instagram post or Reel, tap the Share (paper plane) or ⋯ menu, and select Copy link. Then return to ReelToSave and tap Paste.',
    },
    {
      question: 'Can I play the video or audio before downloading?',
      answer:
        'Yes. ReelToSave includes an inline browser player so you can preview videos and extracted audio tracks before saving them to your device.',
    },
    {
      question: 'What formats are supported?',
      answer:
        'Videos are saved in MP4, photos and cover thumbnails in JPEG, and extracted audio in 192 kbps MP3 (plus original M4A when available).',
    },
    {
      question: 'Do I need to log in with my Instagram account?',
      answer:
        'No. ReelToSave never asks for your Instagram password or session cookies and does not bypass private-account restrictions.',
    },
    {
      question: 'Are downloaded or converted files stored on your servers?',
      answer:
        'No. Media is streamed on demand, and temporary files created during MP3 audio conversion are deleted automatically after download or within 15 minutes.',
    },
  ];

  protected toggleFaq(index: number): void {
    this.openFaqIndex.update((curr) => (curr === index ? null : index));
  }

  ngOnInit(): void {
    this.seo.update({
      title: 'ReelToSave — Instagram Video, Photo & Audio Downloader',
      description:
        'Simple, fast and convenient Instagram Video, Photo, and Audio downloader tools in one place.',
      canonicalPath: '/',
      keywords:
        'instagram video downloader, instagram reels downloader, instagram photo downloader, instagram audio mp3 downloader',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            name: 'ReelToSave',
            url: 'https://reeltosave.online/',
            description:
              'Instagram Video, Photo, and Audio downloader tools.',
          },
          {
            '@type': 'FAQPage',
            mainEntity: this.faqs.map((faq) => ({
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
  }

  protected async pasteHeroUrl(): Promise<void> {
    this.heroError.set(null);
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        this.heroUrl = text.trim();
      } else {
        this.heroError.set('Clipboard is empty.');
      }
    } catch {
      this.heroError.set('Clipboard access blocked. Paste manually with Cmd/Ctrl+V.');
    }
  }

  protected clearHeroUrl(): void {
    this.heroUrl = '';
    this.heroError.set(null);
  }

  protected async copyExample(url: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(url);
      this.copiedUrl.set(url);
      setTimeout(() => {
        if (this.copiedUrl() === url) {
          this.copiedUrl.set(null);
        }
      }, 1500);
    } catch {
      // Ignore clipboard write errors
    }
  }

  protected onHeroSubmit(): void {
    this.heroError.set(null);
    const validation = validateSocialUrl(this.heroUrl);
    if (!validation.valid || !validation.normalizedUrl) {
      this.heroError.set(validation.error ?? 'Please enter a valid public Instagram URL.');
      return;
    }

    const targetTool = validation.suggestedTool ?? 'video-downloader';
    void this.router.navigate(['/tools', targetTool], {
      queryParams: { url: validation.normalizedUrl },
    });
  }
}
