// src/udel/viewer/services/ulde-popup-mermaid.servicests.ts

import { Injectable } from '@angular/core';

import mermaid from 'mermaid';
import {
  genPostRenderCB,
} from '../../plugins/system/interactive/ulde-mermaid.plugin';

import {
  ULDE_DARK_THEME,
  ULDE_DEFAULT_THEME,
  ULDEMermaidDarkThemeConfig,
  ULDEMermaidLightThemeConfig
} from "../../constants";
import { UldeThemeService } from './ulde-theme.service';


@Injectable({
  providedIn: 'root',
})
export class UldePopupMermaidService {


  constructor(
    private themeService: UldeThemeService
  ) { }

  mermaidRender(mermaidRaw: string, host: HTMLElement): void {
    const theme =
      this.themeService.currentTheme ?? ULDE_DEFAULT_THEME;

    const postRenderCB = genPostRenderCB(host);

    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.classList.add('language-mermaid');
    code.innerHTML = mermaidRaw;
    pre.appendChild(code);
    host.appendChild(pre);

    const mermaidNodes = host.querySelectorAll<HTMLElement>(
      'pre code.language-mermaid'
    );

    try {

      mermaid.initialize(
        (theme === ULDE_DARK_THEME ?
          ULDEMermaidDarkThemeConfig :
          ULDEMermaidLightThemeConfig
        ),
      );

      // Run Mermaid
      /**
       * ensure to use await, otherwise overlay of tocHOst and markdownHost are hidden before the mermaid rendering is completed
       */

      // console.log(`Log: [UldeMermaidPlugin] mermaid run() Start`);
      mermaid.run(
        {
          nodes: mermaidNodes,
          postRenderCallback: postRenderCB
        }
      ).then(() => {
        console.log(`[UldePopupMermaidService] mermaid run() End`);
      });

    } catch (err: any) {
      console.error(`[UldePopupMermaidService] mermaid.run`, err);
    }
  }

}
