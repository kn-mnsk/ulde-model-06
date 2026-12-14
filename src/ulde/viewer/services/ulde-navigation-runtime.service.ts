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


@Injectable({
  providedIn: 'root',
})
export class UldeNavigationRuntimeService {

  // output sigmal that emits pageId<string>
  $outputPageId = output<string>;

  emitPageId(pageId: string): void {
    this.$outputPageId().emit(pageId);
  }

  constructor() { }

  bind(
    host: HTMLElement,
    pageIdSignal: WritableSignal<string | null>,
    graphIdSignal: WritableSignal<string | null>,
  ): void {

    this.bindTocLinks(host);

    this.bindInterPageLink(host, pageIdSignal);

    this.bindGraphLink(host, graphIdSignal);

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

        // set $invokeinterpageLinkpageId signal to invoke effect in ULDEViewer
        interpageLinkpageIdSignal.set(newPageId);

        // console.log(`Log: [UldeNavigationRuntimeService]`,
        //   `\n\tbindInternalNavigate()`,
        //   `\n\tpageId=`, newPageId,

        // );

      }
    );

  }

  private bindGraphLink(
    host: HTMLElement,
    graphLinkGraphIdSignal: WritableSignal<string | null>
  ) {

    host.addEventListener(
      'ulde:graphlink',
      (e: any) => {

        const graphId = e.detail.graphId;

        // set $graphLinkgraphId signal to invoke effect in ULDEViewer
        graphLinkGraphIdSignal.set(graphId);

        console.log(`Log: [UldeNavigationRuntimeService]`,
          `\n\tbindGraphLink()`,
          `\n\tgraphId=`, graphId,

        );

      }
    );

  }

}
