// src/ulde/viewer/ulde-popup-mermaid.directives.ts

import {
  Directive,
  input,
  // ComponentRef,
  // ViewContainerRef,
  effect,
  ElementRef,
  Renderer2,
} from '@angular/core';

import { ContentEngineService } from '@ulde/engine';

// import {}

@Directive({
  selector: '[UldePopupMermaidDirective]',
})
export class UldePopupMermaidDirective {

  $mermaidId = input<string | null>(null);
  $isVisible = input<boolean>(false);
  // private componentRef: ComponentRef<any> | null = null;

  constructor(
    // private host: ElementRef<HTMLElement>,
    // private renderer: Renderer2,
    private contentEngine: ContentEngineService,
    // public vcr: ViewContainerRef,
    // private sceneRegistry: UldeSceneRegistryService,
  ) {

    effect(() => {

      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      const id = this.$mermaidId();
      if (!id) return;

      if (!this.$isVisible()) {
        // host.nativeElement.innerHTML = '';
        console.log(`[UldePopupMermaidDirective] $isVisible()`, this.$isVisible());
        return;
      }

      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      this.contentEngine.loadMermaid(id).then(f => {
        if (!f) {
          console.log(`[UldePopupMermaidDirective] mermaid file not resolved`, id);
          return;
        };
        console.log(`[UldePopupMermaidDirective] mermaid file `, f);
      });

    });
  }
}
