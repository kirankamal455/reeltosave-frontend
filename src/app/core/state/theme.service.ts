import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'reeltosave-theme';

  private readonly _theme = signal<ThemeMode>(this.readInitialTheme());
  readonly theme = this._theme.asReadonly();

  toggle(): void {
    const next: ThemeMode = this._theme() === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
  }

  setTheme(mode: ThemeMode): void {
    this._theme.set(mode);
    const root = this.document.documentElement;
    if (mode === 'dark') {
      root.classList.remove('light');
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    try {
      this.document.defaultView?.localStorage.setItem(this.storageKey, mode);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  private readInitialTheme(): ThemeMode {
    try {
      const saved = this.document.defaultView?.localStorage.getItem(this.storageKey);
      if (saved === 'light') return 'light';
    } catch {
      // Default to dark
    }
    return 'dark';
  }
}
