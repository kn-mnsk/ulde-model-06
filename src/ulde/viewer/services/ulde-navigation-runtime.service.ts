// src/ulde/viewer/services/ulde-navigation-runtime.service
/**
 * Ownership
 *
1. Anchor clicks
2. TOC clicks
3. Jump-to-section
4. Internal document link
 */

import {
  Injectable,
  output,
  WritableSignal
} from '@angular/core';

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
    $interpageId: WritableSignal<string | null>,
    $graphId: WritableSignal<string | null>,
    $mermaidId: WritableSignal<string | null>,
    $imageId: WritableSignal<string | null>,
  ): void {

    this.bindTocLinks(host);

    this.bindInterPageLink(host, $interpageId);

    this.bindGraphLink(host, $graphId);

    this.bindMermaidLink(host, $mermaidId);

    this.bindImageLink(host, $imageId);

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
   * @param interpageId
   */
  private bindInterPageLink(
    host: HTMLElement,
    $interpageId: WritableSignal<string | null>
  ) {

    host.addEventListener(
      'ulde:interpagelink',
      (e: any) => {

        const newPageId = e.detail.newPageId;


        // set $invokeinterpageLinkpageId signal to invoke effect in ULDEViewer
        $interpageId.set(newPageId);

        // console.log(`Log: [UldeNavigationRuntimeService]`,
        //   `\n\tbindInternalNavigate()`,
        //   `\n\tpageId=`, newPageId,

        // );

      }
    );

  }

  private bindGraphLink(
    host: HTMLElement,
    $graphId: WritableSignal<string | null>
  ) {

    host.addEventListener(
      'ulde:graphlink',
      (e: any) => {

        const graphId = e.detail.graphId;

        // set $graphLinkgraphId signal to invoke effect in ULDEViewer
        $graphId.set(graphId);

        // console.log(`Log: [UldeNavigationRuntimeService]`,
        //   `\n\tbindGraphLink()`,
        //   `\n\tgraphId=`, graphId,
        // );

      }
    );

  }

  private bindMermaidLink(
    host: HTMLElement,
    $mermaidId: WritableSignal<string | null>
  ) {

    host.addEventListener(
      'ulde:mermaidlink',
      (e: any) => {

        const mermaidId = e.detail.mermaidId;

        // set $graphLinkgraphId signal to invoke effect in ULDEViewer
        $mermaidId.set(mermaidId);

        // console.log(`Log: [UldeNavigationRuntimeService]`,
        //   `\n\tbindMermaidhLink()`,
        //   `\n\tmermaidId=`, mermaidId,
        // );

      }
    );

  }

  private bindImageLink(
    host: HTMLElement,
    $imageId: WritableSignal<string | null>
  ) {

    host.addEventListener(
      'ulde:imagelink',
      (e: any) => {

        const imageId = e.detail.imageId;

        // set $graphLinkgraphId signal to invoke effect in ULDEViewer
        $imageId.set(imageId);

        // console.log(`Log: [UldeNavigationRuntimeService]`,
        //   `\n\tbindImageLink()`,
        //   `\n\timageId=`, imageId,
        // );

      }
    );

  }

}
