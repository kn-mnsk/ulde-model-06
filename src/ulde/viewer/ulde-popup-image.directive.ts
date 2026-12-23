// src/ulde/viewer/ulde-popup-image.directives.ts

import {
  Directive,
  input,
  effect,
  ElementRef,
} from '@angular/core';

import { ContentEngineService } from '@ulde/engine';
// import { ULDEMermaidDarkThemeConfig } from '@ulde/types/constant';
// import { UldePopupMermaidService } from '@ulde/viewer/services/ulde-popup-mermaid.service';

@Directive({
  selector: '[UldePopupImageDirective]',

})
export class UldePopupImageDirective {

  $imageId = input<string | null>(null);
  $isVisible = input<boolean>(false);

  constructor(
    private host: ElementRef<HTMLElement>,
    // private mermaidService: UldePopupMermaidService,
    private contentEngine: ContentEngineService,

  ) {

    effect(() => {

      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      const id = this.$imageId();
      if (!id) return;

      if (!this.$isVisible()) {
        // host.nativeElement.innerHTML = '';
        console.warn(`[UldePopupImageDirective] $isVisible()`, this.$isVisible());
        return;
      }

      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      this.contentEngine.loadImage(id).then(image => {
        if (!image) {
          console.error(`[UldePopupImageDirective] image file not resolved`, id);
          return;
        };

        host.nativeElement.appendChild(image);

      });

    });
  }
}
