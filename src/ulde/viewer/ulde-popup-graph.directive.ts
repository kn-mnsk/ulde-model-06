// src/ulde/viewer/ulde-popup-graph.directives.ts

import { Directive, input, ComponentRef, ViewContainerRef, effect } from '@angular/core';
import { UldeSceneRegistryService } from '@ulde/viewer/services/ulde-scene-registry.service';

@Directive({
  selector: '[UldePopupGraphDirective]',
})
export class UldePopupGraphDirective {
  $graphId = input<string | null>(null);
  $isVisible = input<boolean>(false);
  private componentRef: ComponentRef<any> | null = null;

  constructor(
    public vcr: ViewContainerRef,
    private sceneRegistry: UldeSceneRegistryService,
  ) {

    effect(() => {
      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      const id = this.$graphId();
      if (!id) return;

      if (!this.$isVisible()) {
        this.vcr.clear();
        this.componentRef?.destroy();
        this.componentRef = null;
      }

      // console.log(`Effect: Directive for ID=${this.$graphId()}`);

      this.sceneRegistry.inject(id, this.vcr);

    });
  }
}
