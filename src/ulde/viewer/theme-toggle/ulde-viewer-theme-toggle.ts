// src/ulde/viewer/theme-toggle/theme-toggle.ts

import {
  Component,
  signal,
  output
} from '@angular/core';

// import { UldeThemeService } from '@ulde/viewer';
import { UldeThemeService } from '../services/ulde-theme.service';
import {
  ULDE_DEFAULT_THEME,
  ULDE_DARK_THEME,
  ULDE_LIGHT_THEME
} from '@ulde/types/constant';
import type { ULDEThemeName } from '@ulde/types/constant';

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
  $themeName = signal<ULDEThemeName>(ULDE_DEFAULT_THEME);

  toggle() {
    this.$themeName.update((v: ULDEThemeName) => (v === ULDE_DARK_THEME) ? ULDE_LIGHT_THEME : ULDE_DARK_THEME);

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

    return (this.$themeName() === ULDE_DARK_THEME) ? 'Toggle 🌙→☀️' : 'Toggle ☀️→🌙';

  }

  isThemaDark(): boolean {

    return this.$themeName() === ULDE_DARK_THEME ? true : false;

  }

}
