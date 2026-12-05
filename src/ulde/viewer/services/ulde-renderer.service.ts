// src/ulde/viewer/services/ulde-renderer.service.ts

/**
 * Ownership should be
 *
1. render HTML
2. update DOM
3. emit event
 */

import { Injectable, WritableSignal } from '@angular/core';

import { UldeNavigationRuntimeService, UldeScrollspyService, UldePageRestorationService, UldeOverlayService } from '@ulde/viewer/services';
import { ULDELifecycleService } from '@ulde/core';

import { ULDETocNode } from '@ulde/types/context';

import {
  ULDERendererState
} from '@ulde/types/renderer';


@Injectable({ providedIn: 'root' })
export class ULDERendererService {

  constructor(
    private navigationRuntimeService: UldeNavigationRuntimeService,
    private scrollSpy: UldeScrollspyService,
    public pageRestore: UldePageRestorationService,
    private overlayService: UldeOverlayService,
    private lifeCycleService: ULDELifecycleService,
  ) { }


  /**
   * Load markdwon file, generate html and,
   * inject the html into the markdwon host
   * @param pageId
   * @param host
   */
  loadAndRender(
    pageId: string,
    hostContainer: HTMLElement,
    hostOverlay: HTMLElement,
    host: HTMLElement,
    viewerToc: HTMLElement,
    viewerTocResizerSignal: WritableSignal<HTMLElement | null>,
    viewerTocOverlay: HTMLElement,
    currRendererStateSignal: WritableSignal<ULDERendererState | null>,
    interpageLinkPageIdSignal: WritableSignal<string | null>,
    tocSignal: WritableSignal<ULDETocNode[]>,
  ) {

    this.lifeCycleService.executeLifecycle(pageId, host).then(rendererState => {

      // console.log(
      //   `[UldeViewer]`,
      //   `\n\teffect()`,
      //   `\n\trendererState=`, rendererState
      // );

      const executionContext = rendererState?.executionContext;

      if (
        !rendererState ||
        !executionContext
      ) {
        // to be coded for error handling
        return;
      }

      currRendererStateSignal.set(rendererState);

      // overlay on
      this.overlayService.show(viewerTocOverlay);
      this.overlayService.show(hostOverlay);

      // scrollspy setting through intersetionobserver
      this.scrollSpy.disconnect();
      this.scrollSpy.observe(
        hostContainer,
        executionContext
      );

      // this.scrollTracking(
      //   pageId,
      //   hostContainer,
      //   this.$tocTree()
      //   // this.$toc()
      // );

      //setting intrapage link to hight linked anchor
      this.navigationRuntimeService.bind(
        host,
        interpageLinkPageIdSignal
      );

      // restore scrolltop of page
      this.pageRestore.restorePagelPosition(
        host,
        pageId);

      // set TOC
      tocSignal.set(executionContext.artifacts.toc);

      this.scrollSpy.scrollTracking(
        pageId,
        hostContainer,
      );

      // Toc layout rezizer setting
      viewerTocResizerSignal.set(viewerToc);

      console.log(
        `Log: [UldeViewer] effect()`,
        `\n\t🔥 executeLifecyclePipeline() Finished`
      );

      // overlay off
      this.overlayService.hide(viewerTocOverlay);
      this.overlayService.hide(hostOverlay);

    });

  }

  // VS Code auto-expand logic
  updateTocCollapseState(
    tree: ULDETocNode[],
    activeSlug: string | null
  ): void {

    const visit = (node: ULDETocNode): boolean => {

      const isSelfActive = node.entry.id === activeSlug;

      const children = node.children as ULDETocNode[] ?? [];
      const hasActiveDesc = children.some(child => visit(child)) ?? false;

      node.collapsed = !(isSelfActive || hasActiveDesc);

      return isSelfActive || hasActiveDesc;
    };

    tree.forEach(root => visit(root));
  }

}
