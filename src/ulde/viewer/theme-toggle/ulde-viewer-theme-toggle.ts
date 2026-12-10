// src/ulde/viewer/theme-toggle/theme-toggle.ts

import { Component, signal, output } from '@angular/core';

import { UldeThemeService, defaultThemeName } from '@ulde/viewer';
import type { ThemeName } from '@ulde/viewer';

@Component({
  selector: 'ulde-viewer-theme-toggle',
  imports: [],
  templateUrl: './ulde-viewer-theme-toggle.html',
  styleUrl: './ulde-viewer-theme-toggle.scss',
})
export class UldeViewerThemeToggle {

  $onThemeChanged = output<string>();

  constructor(
    private themeService: UldeThemeService
  ) { }

  // Local UI state (optional)
  $themeName = signal<ThemeName>(defaultThemeName);

  toggle() {
    this.$themeName.update((v: ThemeName) => (v === 'dark') ? 'light' : 'dark');

    this.themeService.toggleTheme(this.$themeName());

    this.updateMermaidTheme(this.$themeName());
  }

  private updateMermaidTheme(theme: string): void {

    const mermaidExist = document.querySelector('code.language-mermaid > svg');
    if (!mermaidExist) return;

    // only when mermaid object exist
    this.$onThemeChanged.emit(theme);

  }

  onThemeTitle(): string {

    return (this.$themeName() === 'dark') ? 'Toggle 🌙→☀️' : 'Toggle ☀️→🌙';

  }

  isThemaDark(): boolean {

    return this.$themeName() === 'dark' ? true : false;

  }

}
