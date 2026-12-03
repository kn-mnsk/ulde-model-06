// src/ulde/viewer/services/ulde-navigation-runtime.service
/**
 * Ownership
 *
1. Anchor clicks
2. TOC clicks
3. Jump-to-section
4. Internal document link
 */


import { Injectable, output, WritableSignal } from '@angular/core';
import { ULDEExecutionContext } from '@ulde/types';
import { UldePageRestorationService } from '@ulde/viewer/services/ulde-page-restoration.service';
import { ULDERendererService } from '@ulde/viewer/services/ulde-renderer.service';

@Injectable({
  providedIn: 'root',
})
export class UldeNavigationRuntimeService {

  // output sigmal that emits pageId<string>
  $outputPageId = output<string>;
  emitPageId(pageId: string): void {
    this.$outputPageId().emit(pageId);
  }

  constructor(
    private rendererService: ULDERendererService,
    private pageRestore: UldePageRestorationService,
  ) { }

  bind(
    host: HTMLElement,
    pageIdSignal: WritableSignal<string | null>
  ): void {

    this.bindTocLinks(host);

    this.bindInterPageLink(host, pageIdSignal);

  }

  private bindTocLinks(
    host: HTMLElement
  ) {

    host.querySelectorAll(
      '.ulde-toc a'
    ).forEach(link => {

      link.addEventListener(
        'click',
        e => {

          e.preventDefault();

          const href =
            link.getAttribute(
              'href'
            );

          if (!href) return;

          host
            .querySelector(href)
            ?.scrollIntoView({
              behavior: 'smooth'
            });

        }
      )

    })
  }


  /**
   * inter-page routing
   * @param host
   * @param interpageLinkpageIdSignal
   */
  private bindInterPageLink(
    host: HTMLElement,
    interpageLinkpageIdSignal: WritableSignal<string | null>
  ) {

    host.addEventListener(
      'ulde:interpagelink',
      (e: any) => {

        const newPageId = e.detail.newPageId;
        const currPageId = e.detail.currPageId;
        const currPageScrollTop = e.detail.currPageScrollTop as number;

        // save curPage scrollTop in SessionState
        this.pageRestore.setPagePosition(
          currPageId,
          currPageScrollTop
        );

        // invoke effect in ULDEViewer
        interpageLinkpageIdSignal.set(newPageId);

        console.log(`Log: [UldeNavigationRuntimeService]`,
          `\n\tbindInternalNavigate()`,
          `\n\tpageId=`, newPageId,
          // `\n\trenderer state=`, rendererState
        );

      });

  }

}
