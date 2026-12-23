// src/ulde/viewer/services/ulde-renderer.service.ts

/**
 * Ownership should be
 *
1. render HTML
2. update DOM
3. emit event
 */

import {
  Injectable,
  WritableSignal
} from '@angular/core';

// import {
//   UldeNavigationRuntimeService,
//   UldeScrollspyService,
//   UldePageRestorationService
// } from '@ulde/viewer/services';
import {  UldeNavigationRuntimeService,} from './ulde-navigation-runtime.service';
import {  UldeScrollspyService,} from './ulde-scrollspy.service';
import {  UldePageRestorationService} from './ulde-page-restoration.service';

// import { ULDELifecycleService } from '@ulde/core';
import { ULDELifecycleService } from '../../core/ulde-lifecycle.service';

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
    private lifeCycleService: ULDELifecycleService,
  ) { }


  /**
   * Load markdwon file, generate html and,
   * inject the html into the markdwon host
   * @param pageId
   * @param host
   */
  async loadAndRender(
    pageId: string,
    hostContainer: HTMLElement,
    host: HTMLElement,
    $currRendererState: WritableSignal<ULDERendererState | null>,
    $interpageId: WritableSignal<string | null>,
    $graphId: WritableSignal<string | null>,
    $mermaidId: WritableSignal<string | null>,
    $imageId: WritableSignal<string | null>,
    $toc: WritableSignal<ULDETocNode[] | null>,
    debugMsg?: string,
  ): Promise<void | undefined> {

    this.lifeCycleService.executeLifecycle(
      pageId,
      host,
    ).then((rendererState) => {


      // console.log(
      //   `[loadAndRender]`,
      //   `\n\tloadAndRender()`,
      //   `\n\trendererState=`, rendererState,
      //   `\n\tmarkdown host=`, host,

      // );

      const executionContext = rendererState?.executionContext;

      if (
        !rendererState ||
        !executionContext
      ) {
        console.log(
          `[ULDERrenderService] undefined`,
          `\n\tdebugMsg sent from loadAndRender()=\n\t`, debugMsg
        );
        // to be coded for error handling
        return undefined;
      }

      $currRendererState.set(rendererState);

      // scrollspy setting through intersetionobserver
      this.scrollSpy.disconnect();
      this.scrollSpy.observe(
        hostContainer,
        executionContext
      );

      //setting link events
      this.navigationRuntimeService.bind(
        host,
        $interpageId,
        $graphId,
        $mermaidId,
        $imageId,
      );

      // scroll tracking
      this.scrollSpy.scrollTracking(
        pageId,
        hostContainer,
      );

      // restore scrolltop of page
      this.pageRestore.restorePagelPosition(
        host,
        pageId);

      // set TOC
      $toc.set(executionContext.artifacts.toc);



      if (debugMsg) {
        // const endtime = new Intl.DateTimeFormat('ja-Jp', {
        //   dateStyle: "short",
        //   timeStyle: "long",
        //   timeZone: "Japan",
        // }).format(
        //   Date.now()
        // );
        const endtime = (new Date()).toISOString();
        const msg = debugMsg + `\n\tend time=${endtime}`;
        console.log(msg);
      }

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
