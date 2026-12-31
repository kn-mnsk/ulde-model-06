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

import {
  UldeNavigationRuntimeService
} from './ulde-navigation-runtime.service';
import {
  UldeScrollspyService
} from './ulde-scrollspy.service';
import {
  UldePageRestorationService
} from './ulde-page-restoration.service';


import {
  ULDELifecycleService
} from '../../core/ulde-lifecycle.service';

import type { ULDETocNode } from '../..//types/context';

import type {
  ULDERendererState
} from '../../types/renderer';
import { ULDEDocumentRequest } from '../../resources/resolvers/ulde-document-resolver.types';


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
    // ): Promise<void | undefined> {
  ): Promise<void> {

    /**
     *  Note 1: One remaining consideration is that exceptions from executeLifecycle() now propagate to the caller. We should eventually ensure that the viewer hides its overlays in a finally block, even if rendering fails.
     * Note 2: One small caution => the proposed legacy adapter uses a flat-registry check and then scans the book-aware registry. This is acceptable for the current migration, but we should replace it with a generated compatibility index before supporting duplicate aliases across books.
     */

    const rendererState = await this.lifeCycleService.executeLifecycle(
      pageId,
      host,
    );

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
