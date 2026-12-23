import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ClipboardPaste,
  Download,
  ExternalLink,
  Loader2,
  LucideAngularModule,
  Upload,
  X,
} from 'lucide-angular';
import { environment } from '../../../../environments/environment';
import { DownloaderFacadeService } from '../../../core/services/downloader-facade.service';
import { ToolDefinition } from '../../../domain/models/tool.model';

@Component({
  selector: 'app-url-processor',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  providers: [DownloaderFacadeService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-lg border border-border bg-surface p-5 sm:p-6">
      <form (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label
            for="tool-url-input"
            class="mb-2 block text-sm font-medium text-ink-primary"
          >
            Public content URL
          </label>

          <div class="flex flex-col gap-2 sm:flex-row">
            <div class="relative flex-1">
              <input
                id="tool-url-input"
                name="url"
                type="url"
                [(ngModel)]="urlInput"
                (paste)="onInputPaste($event)"
                [placeholder]="tool().placeholder"
                autocomplete="off"
                spellcheck="false"
                class="h-11 w-full rounded-md border border-border bg-canvas px-3.5 pr-28 font-mono text-sm text-ink-primary placeholder:font-sans placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />

              <div class="absolute inset-y-0 right-1.5 flex items-center gap-1">
                @if (urlInput.length > 0) {
                  <button
                    type="button"
                    (click)="onClear()"
                    aria-label="Clear URL"
                    title="Clear"
                    class="inline-flex h-8 w-8 items-center justify-center rounded text-ink-muted hover:bg-surface-hover hover:text-ink-primary"
                  >
                    <lucide-icon [img]="clearIcon" [size]="15" />
                  </button>
                }
                <button
                  type="button"
                  (click)="onPaste()"
                  aria-label="Paste link from clipboard"
                  title="Paste link"
                  class="inline-flex h-8 items-center gap-1 rounded border border-border bg-surface px-2 text-xs font-medium text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                >
                  <lucide-icon [img]="pasteIcon" [size]="13" />
                  <span>Paste link</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              [disabled]="facade.stage() === 'validating' || facade.stage() === 'processing'"
              class="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              @if (facade.stage() === 'validating' || facade.stage() === 'processing') {
                <lucide-icon [img]="loaderIcon" [size]="15" class="animate-spin" />
                <span>Processing</span>
              } @else {
                <span>Process URL</span>
              }
            </button>
          </div>

          <p class="mt-2 text-xs text-ink-muted">
            Supported: {{ tool().supportedDomainsText }}
          </p>
        </div>

        @if (tool().supportsFileUpload) {
          <div class="border-t border-border pt-4">
            <label
              class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-canvas px-4 py-6 text-center hover:border-ink-muted hover:bg-surface-hover"
            >
              <div
                class="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-ink-secondary"
              >
                <lucide-icon [img]="uploadIcon" [size]="16" />
              </div>
              <div>
                <p class="text-sm font-medium text-ink-primary">
                  Click to upload a video or audio file for MP3 extraction
                </p>
                <p class="mt-0.5 text-xs text-ink-muted">
                  MP4, MOV, WebM, M4A, or WAV up to 100 MB · Processed via FFmpeg and deleted automatically
                </p>
              </div>
              <input
                type="file"
                accept="video/*,audio/*"
                class="sr-only"
                (change)="onFileSelected($event)"
              />
            </label>
          </div>
        }
      </form>

      @if (clipboardNotice()) {
        <p class="mt-3 text-xs text-ink-secondary">{{ clipboardNotice() }}</p>
      }

      @if (facade.statusMessage() && (facade.stage() === 'validating' || facade.stage() === 'processing')) {
        <div class="mt-4 border-t border-border pt-4 text-sm text-ink-secondary">
          {{ facade.statusMessage() }}
        </div>
      }

      @if (facade.errorMessage()) {
        <div
          role="alert"
          class="mt-4 border-t border-border pt-4 text-sm text-red-500 dark:text-red-400"
        >
          {{ facade.errorMessage() }}
        </div>
      }

      @if (facade.result(); as res) {
        <div class="mt-5 space-y-4 border-t border-border pt-5">
          <div class="flex flex-col gap-4 sm:flex-row">
            @if (res.thumbnailUrl) {
              <img
                [src]="res.thumbnailUrl"
                [alt]="res.title"
                class="h-28 w-44 shrink-0 rounded border border-border bg-canvas object-cover"
              />
            }

            <div class="min-w-0 flex-1 space-y-1.5">
              <p class="text-xs text-ink-muted">
                {{ res.platform }}
                @if (res.authorHandle) {
                  <span> · {{ res.authorHandle }}</span>
                } @else if (res.author) {
                  <span> · {{ res.author }}</span>
                }
                @if (res.durationSeconds) {
                  <span class="font-mono"> · {{ formatDuration(res.durationSeconds) }}</span>
                }
              </p>

              <h3 class="font-heading text-base font-medium text-ink-primary">
                {{ res.title }}
              </h3>

              <a
                [href]="res.sourceUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 text-xs text-ink-secondary hover:text-ink-primary"
              >
                <span class="truncate max-w-xs sm:max-w-md">{{ res.sourceUrl }}</span>
                <lucide-icon [img]="externalIcon" [size]="12" />
              </a>
            </div>
          </div>

          @if (previewVideoUrl(res); as videoSrc) {
            <div class="overflow-hidden rounded border border-border bg-black">
              <video
                controls
                playsinline
                preload="metadata"
                [poster]="res.thumbnailUrl || ''"
                [src]="videoSrc"
                class="max-h-96 w-full object-contain"
              ></video>
            </div>
          } @else {
            @if (previewAudioUrl(res); as audioSrc) {
              <div class="rounded border border-border bg-canvas p-3">
                <audio controls preload="metadata" [src]="audioSrc" class="w-full"></audio>
              </div>
            }
          }

          @if (res.limitationMessage) {
            <div class="rounded border border-border bg-canvas p-3.5 text-sm text-ink-secondary">
              {{ res.limitationMessage }}
            </div>
          }

          @if (res.notes && res.notes.length > 0) {
            <ul class="space-y-1 text-xs text-ink-muted">
              @for (note of res.notes; track note) {
                <li>{{ note }}</li>
              }
            </ul>
          }

          @if (res.formats.length > 0) {
            <div class="divide-y divide-border rounded border border-border bg-canvas">
              @for (fmt of res.formats; track fmt.id) {
                <div class="flex items-center justify-between gap-4 px-4 py-3">
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-ink-primary">{{ fmt.label }}</p>
                    <p class="font-mono text-xs text-ink-muted">
                      {{ fmt.format }} · {{ fmt.quality }}
                      @if (fmt.sizeBytes) {
                        <span> · {{ formatBytes(fmt.sizeBytes) }}</span>
                      }
                    </p>
                  </div>

                  <a
                    [href]="resolveApiUrl(fmt.downloadUrl)"
                    [attr.download]="fmt.filename"
                    class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-accent px-3.5 text-sm font-medium text-white hover:bg-accent-hover"
                  >
                    <lucide-icon [img]="downloadIcon" [size]="14" />
                    <span>Download</span>
                  </a>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class UrlProcessorComponent {
  readonly tool = input.required<ToolDefinition>();
  readonly initialUrl = input<string>('');

  protected readonly facade = inject(DownloaderFacadeService);
  protected readonly pasteIcon = ClipboardPaste;
  protected readonly clearIcon = X;
  protected readonly loaderIcon = Loader2;
  protected readonly downloadIcon = Download;
  protected readonly uploadIcon = Upload;
  protected readonly externalIcon = ExternalLink;

  protected urlInput = '';
  protected readonly clipboardNotice = signal<string | null>(null);

  constructor() {
    effect(() => {
      const slug = this.tool().slug;
      const incoming = this.initialUrl();
      this.facade.reset();
      this.clipboardNotice.set(null);
      if (incoming) {
        this.urlInput = incoming;
        void this.facade.processUrl(slug, incoming);
      } else {
        this.urlInput = '';
      }
    });
  }

  protected onSubmit(): void {
    this.clipboardNotice.set(null);
    void this.facade.processUrl(this.tool().slug, this.urlInput);
  }

  protected onClear(): void {
    this.urlInput = '';
    this.clipboardNotice.set(null);
    this.facade.reset();
  }

  protected async onPaste(): Promise<void> {
    this.clipboardNotice.set(null);
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        this.urlInput = text.trim();
        this.onSubmit();
      } else {
        this.clipboardNotice.set('Clipboard is empty.');
      }
    } catch {
      this.clipboardNotice.set(
        'Clipboard access was blocked by the browser. Paste manually with Cmd/Ctrl+V.',
      );
    }
  }

  protected onInputPaste(event: ClipboardEvent): void {
    const pasted = event.clipboardData?.getData('text')?.trim();
    if (pasted) {
      event.preventDefault();
      this.urlInput = pasted;
      this.onSubmit();
    }
  }

  protected onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;
    this.clipboardNotice.set(null);
    void this.facade.extractAudioFile(file);
    inputEl.value = '';
  }

  protected resolveApiUrl(pathOrUrl: string): string {
    if (!pathOrUrl.startsWith('/')) return pathOrUrl;
    const base = environment.apiBaseUrl.replace(/\/+$/, '');
    return `${base}${pathOrUrl}`;
  }

  protected previewVideoUrl(res: { formats: Array<{ type: string; downloadUrl: string }> }): string | null {
    const vid = res.formats.find((f) => f.type === 'video');
    if (!vid) return null;
    const resolved = this.resolveApiUrl(vid.downloadUrl);
    const sep = resolved.includes('?') ? '&' : '?';
    return `${resolved}${sep}inline=1`;
  }

  protected previewAudioUrl(res: { formats: Array<{ type: string; downloadUrl: string }> }): string | null {
    const aud = res.formats.find((f) => f.type === 'audio');
    if (!aud) return null;
    const resolved = this.resolveApiUrl(aud.downloadUrl);
    if (aud.downloadUrl.startsWith('/api/download')) {
      const sep = resolved.includes('?') ? '&' : '?';
      return `${resolved}${sep}inline=1`;
    }
    return resolved;
  }

  protected formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  protected formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }
}
