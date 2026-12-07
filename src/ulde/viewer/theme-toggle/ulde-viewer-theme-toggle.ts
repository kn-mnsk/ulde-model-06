// src/ulde/viewer/theme-toggle/theme-toggle.ts

import { Component, signal } from '@angular/core';
import { UldeThemeService, defaultThemeName } from '@ulde/viewer';
import type { ThemeName } from '@ulde/viewer';

@Component({
  selector: 'ulde-viewer-theme-toggle',
  imports: [],
  templateUrl: './ulde-viewer-theme-toggle.html',
  styleUrl: './ulde-viewer-theme-toggle.scss',
})
export class UldeViewerThemeToggle {

  constructor(
    private themeService: UldeThemeService
  ) { }

  // Local UI state (optional)
  $themeName = signal<ThemeName>(defaultThemeName);

  toggle() {
    this.$themeName.update((v: ThemeName) => (v === 'dark') ? 'light' : 'dark');

    this.updateMermaidTheme(this.$themeName());

    this.themeService.toggleTheme(this.$themeName());

  }

  private updateMermaidTheme(theme: string): void {

    const mermaidStyles = document.querySelectorAll('svg > style');
    if (mermaidStyles.length < 1) return;

    const newTheme = theme === 'dark' ? 'neo-dark' : 'neo';

    let styles: string[] = [];

    switch (newTheme) {
      case 'neo-dark': {
        mermaidStyles.forEach(s => {
          const replaced = s.innerHTML.replace(
            /\[data-look='([^"]+)'\]/g, "[data-look='neo-dark']");
          s.innerHTML = replaced;
        });
        break;
      }

      case 'neo': {
        mermaidStyles.forEach(s => {
          const replaced = s.innerHTML.replace(
            /\[data-look='([^"]+)'\]/g, "[data-look='neo']");
          s.innerHTML = replaced;
        });
        break;
      }

    }

    //  const parsed = JSON.parse(styles);

    // console.log(`Log: [UldeViewerThemeToggle]`,
    //   `\n\tupdateMermaidTheme()`,
    //   `\n\tmermaidStyles=`, styles[0],
    // );

  }

}
