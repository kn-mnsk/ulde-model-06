// src/ulde/viewer/ulde-popup-mermaid.directives.ts

import {
  Directive,
  input,
  effect,
  ElementRef,
} from '@angular/core';

import mermaid from 'mermaid';
import MermaidError from 'mermaid'
import renderErrorSvg from 'mermaid'

import { ContentEngineService } from '@ulde/engine';
import { ULDEMermaidDarkThemeConfig } from '@ulde/types/constant';
import { UldePopupMermaidService } from '@ulde/viewer/services/ulde-popup-mermaid.service';

@Directive({
  selector: '[UldePopupMermaidDirective]',

})
export class UldePopupMermaidDirective {

  $mermaidId = input<string | null>(null);
  $isVisible = input<boolean>(false);

  constructor(
    private host: ElementRef<HTMLElement>,
    private mermaidService: UldePopupMermaidService,
    private contentEngine: ContentEngineService,

  ) {

    effect(() => {

      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      const id = this.$mermaidId();
      if (!id) return;

      if (!this.$isVisible()) {
        // host.nativeElement.innerHTML = '';
        console.warn(`[UldePopupMermaidDirective] $isVisible()`, this.$isVisible());
        return;
      }

      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      this.contentEngine.loadMermaid(id).then(f => {
        if (!f) {
          console.error(`[UldePopupMermaidDirective] mermaid file not resolved`, id);
          return;
        };
        // console.log(`[UldePopupMermaidDirective] mermaid file `, f);
        // host.nativeElement.innerHTML = f;


        // mermaid.initialize(ULDEMermaidDarkThemeConfig);

        // // const el = document.querySelector('#diagram');

        // const drawDiagram = async () => {

        //   const { svg, bindFunctions } = await mermaid.render('graphDiv', f);
        //   host.nativeElement.innerHTML = svg;
        //   bindFunctions?.(host.nativeElement); // Attach events if defined
        // };

        // drawDiagram().then(v => console.log(v));


        mermaidService.mermaidRender(f, host.nativeElement);


      });

    });
  }
}
