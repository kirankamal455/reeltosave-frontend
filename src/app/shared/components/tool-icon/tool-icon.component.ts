import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  Clock,
  Film,
  Globe,
  Image,
  LucideAngularModule,
  LucideIconData,
  Music,
  Share2,
  User,
  Video,
} from 'lucide-angular';

const ICON_MAP: Record<string, LucideIconData> = {
  film: Film,
  video: Video,
  image: Image,
  music: Music,
  clock: Clock,
  user: User,
  globe: Globe,
  'share-2': Share2,
};

@Component({
  selector: 'app-tool-icon',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lucide-icon [img]="resolvedIcon()" [size]="size()" [strokeWidth]="1.75" />
  `,
})
export class ToolIconComponent {
  readonly name = input.required<string>();
  readonly size = input<number>(18);

  protected readonly resolvedIcon = computed(
    () => ICON_MAP[this.name()] ?? Video,
  );
}
