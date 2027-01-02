// src/ulde/viewer/services/ulde-page-restoration.service.ts
/**
 * Ownership
 *
1. Save scroll position
2. Restore scroll position
3. Refresh recovery
4. Back/forward recovery
 */

import {
  Injectable,
  // signal
} from '@angular/core';

import {
  UldeSessionstateManageService,
} from './ulde-sessionstate-manage.service';
import type {
  ULDEPagePosition
} from './ulde-sessionstate-manage.service';

import { isBrowser } from '@ulde/tools';
import { ULDEResolvedDocumentIdentity } from '../../resources/resolvers/ulde-document-resolver.types';

@Injectable({
  providedIn: 'root',
})
export class UldePageRestorationService {

  constructor(
    private sessionStateService: UldeSessionstateManageService,
  ) { }


  /**
   * Save scroll position
   * @param pageId
   * @param scrollTop
   */
  setPagePosition(
    pageId: string,
    scrollTop: number
  ): void {

    this.sessionStateService.setPagePosition(
      pageId,
      scrollTop,
      isBrowser(),
    );

  }

  // /** Temporary migration arrangement - Identity-based
  //  *
  //  * @param identity
  //  * @param scrollTop
  //  */
  // setDocumentPosition(
  //   identity: ULDEResolvedDocumentIdentity,
  //   scrollTop: number
  // ): void {

  //   this.sessionStateService.setDocumentPosition(
  //     identity,
  //     scrollTop
  //   );

  // }



  /**
   * Restore saved position
   * @param host
   * @param pageId
   * @returns
   */
  restorePagelPosition(
    host: HTMLElement,
    pageId: string
  ): void {

    if (!isBrowser()) {
      return;
    }

    const scrollTop =
      this.sessionStateService.
        getPagePosition(
          pageId,
          isBrowser()
        );

    requestAnimationFrame(() => {

      host.scrollTop =
        scrollTop;

    });
  }

  get currentPageId(): string | null {

    const sessionState =
      this.sessionStateService.getState();

    if (!sessionState) {

      this.sessionStateService.initState();

      return this.sessionStateService.defaultPageId;

    }

    return sessionState.pageId;

  }

  get lastVisitedPageId(): string | null {

    const sessionState =
      this.sessionStateService.getState();

    if (!sessionState) {

      this.sessionStateService.initState();

      // return this.sessionStateService.getDefaultPageId();
      return this.sessionStateService.defaultPageId;

    }

    return sessionState.lastVisitedPageId;

  }



  /**
   * recover Page State
   * @param newPageId
   */
  swapPage(newPageId: string): void {

    this.sessionStateService.swapPage(newPageId);

  }


  getPageHistory(
    pageId: string
  ): ULDEPagePosition | undefined {

    return this.sessionStateService.getPageHistory(pageId);
  }

  persistPageHistorySectionId(
    pageId: string,
    sectionId: string
  ): void {

    this.sessionStateService.persistPageHistory(
      // this.persistSessionState(
      pageId,
      {
        archiveSectionId: sectionId
      }
    )

  }

  persistPageHistoryAnchorId(
    pageId: string,
    anchorId: string
  ): void {

    this.sessionStateService.persistPageHistory(
      pageId,
      {
        archiveAnchorId: anchorId
      }
    )

  }

}
