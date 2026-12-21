// src/ulde/viewer/services/ulde-theme.service.ts

import { Injectable } from '@angular/core';

// import { UldeSessionstateManageService } from '@ulde/viewer';
import { UldeSessionstateManageService } from './ulde-sessionstate-manage.service';
import { ULDE_DEFAULT_THEME } from '@ulde/types/constant';
import type { ULDEThemeName } from '@ulde/types/constant';
import { isBrowser } from '@ulde/tools';

@Injectable({ providedIn: 'root' })
export class UldeThemeService {

  private readonly attrName = 'data-theme';

  constructor(
    private sessionStateService: UldeSessionstateManageService,
  ) {
    if (!isBrowser()) return;

    // const { docTheme } = readSessionState(isBrowser());
    const docTheme =
      this.sessionStateService.getTheme();

    const saved = docTheme as
      ULDEThemeName ||
      ULDE_DEFAULT_THEME;

    this.applyTheme(saved, { animate: false });
  }

  get currentTheme(): ULDEThemeName {
    if (!isBrowser()) {
      return ULDE_DEFAULT_THEME;
    };
    let attr: ULDEThemeName | null = null;
    try {

      const docTheme =
        this.sessionStateService.getTheme();

      attr = docTheme as
        ULDEThemeName
        | null;

    } catch (err) {
      console.error(
        'Error: [ThemeService]:',
        err
      );
    }
    return attr ?? ULDE_DEFAULT_THEME;

  }

  toggleTheme(theme: ULDEThemeName): void {

    this.applyTheme(theme, { animate: true });

    this.sessionStateService.persistTheme(theme);

  }

  setTheme(theme: ULDEThemeName): void {

    this.applyTheme(theme, { animate: true });

    this.sessionStateService.persistTheme(theme);

  }

  private applyTheme(theme: ULDEThemeName, opts: { animate: boolean }) {

    // Apply attribute for CSS + Angular Material theming
    document.documentElement.setAttribute(this.attrName, theme);

    // Body fade-in (uses your @keyframes fade-in)
    if (opts.animate) {
      this.animateBodyFade();
    }

    // Artifacts panel micro animation
    if (opts.animate) {
      this.animateArtifactsPanelTheme();
    }
    // Mermaid micro animation
    if (opts.animate) {
      this.animateMermaid();
    }
  }

  private animateBodyFade() {
    const body = document.body;
    if (!body) return;

    // Restart animation
    body.style.animation = 'none';
    // Force reflow
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    body.offsetHeight;
    body.style.animation = 'fade-in 0.7s forwards ease-in-out';
  }

  private animateArtifactsPanelTheme() {
    const panel = document.querySelector('.ulde-artifacts-panel-content') as HTMLElement | null;
    if (!panel) return;

    panel.classList.add('theme-enter');
    setTimeout(() => panel.classList.remove('theme-enter'), 180);
  }

  // test implementation
  private animateMermaid() {
    // const mermaidSvgs = document.querySelectorAll('.language-mermaid');
    const mermaidSvgs = document.querySelectorAll('code.language-mermaid svg');
    mermaidSvgs.forEach(s => {
      s.classList.add('theme-enter');

      // console.log(`Log: mermaidSvg=`, s);

      setTimeout(() => s.classList.remove('theme-enter'), 700);
    });

  }
}
