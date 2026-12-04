// src/ulde/viewer/theme-toggle/theme-toggle.ts

import { Component, signal } from '@angular/core';
import { UldeThemeService , defaultThemeName } from '@ulde/viewer';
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

    this.themeService.toggleTheme(this.$themeName());
  
  }
}
