// src/ulde/viewer/services/ulde-scrollspy.service
/**
 * Ownership
 *
  1. Observe visible sections
  2. Determine active section
  3. Determine active anchor
  4. Update navigation artifact
  5. Update session state archive

  note: later implementation:
  1. activeAnchor
  2. URL synchronization
  3. ulde:scrollspy event
  4. history integration
  5. TOC manipulation
  6. scroll evvent and tracking
 */

import {
  Injectable,
  computed,
  signal,
  ElementRef,

} from '@angular/core';

// import {
//   ULDEExecutionContext,
//   ULDENavigationArtifact,
//   ULDETocNode,
//   ULDETocEntry,
// } from '@ulde/types';
import {
  ULDEExecutionContext,
  ULDENavigationArtifact,
  ULDETocNode,
  ULDETocEntry,
} from '../../types/context/ulde-context.types';
// import { UldePageRestorationService } from '@ulde/viewer';
import { UldePageRestorationService } from './ulde-page-restoration.service';
import { isBrowser } from '@ulde/tools';


@Injectable({
  providedIn: 'root',
})
export class UldeScrollspyService {

  private sectionObserver?: IntersectionObserver;

  private anchorObserver?: IntersectionObserver;

  private activeSectionId?: string;

  private activeAnchorId?: string;

  //TOC
  $toc = signal<ULDETocEntry[]>([]);

  $activeHeading = signal<string | null>(null);

  $viewerTocRef =
    signal<ElementRef<HTMLElement> | undefined>(undefined);

  readonly $isParentActive = computed(() => {
    const toc = this.$toc();
    const active = this.$activeHeading();
    return (item: ULDETocEntry) => this.isParentOfActive(item, toc, active);
  });

  readonly isParentActive = (node: ULDETocNode) =>
    this.isAncestor(node, this.$activeHeading());

  lastScrollTop = -1;


  // scroll tracking
  private saveTimer?: number;

  private handleScroll!: (e: Event) => void;

  // reactive signal for current scroll percentage
  readonly $scrollPercent = signal(0);
  get scrollPercent(): number {
    return this.$scrollPercent();
  }

  constructor(
    private pageRestore: UldePageRestorationService,
  ) { }

  observe(
    hostContainer: HTMLElement, //scroll container: hostContainerRef.nativeElement of UldeVierwer,
    ctx: ULDEExecutionContext
  ): void {

    this.observeSections(hostContainer, ctx);

    this.observeAnchors(hostContainer, ctx);

  }

  private observeSections(
    hostContainer: HTMLElement,
    // pageId: string,
    ctx: ULDEExecutionContext
  ): void {

    const sections =
      hostContainer.querySelectorAll(
        '[data-section-id]'
      );

    // console.log(
    //   `Log: [UldeScrollspyService]`,
    //   `\n\tobserveSections`,
    //   `\n\t sections=`, sections
    // );

    this.sectionObserver =
      new IntersectionObserver(
        entries =>
          this.onSectionIntersection(
            entries,
            ctx
          ),
        {
          root: hostContainer,
          // rootMargin:
          //   '-20% 0px -60% 0px',
          // threshold: 0
          rootMargin:
            '0px 0px 0px 0px',
          threshold: 0
        }
      );

    sections.forEach(
      section => this.sectionObserver?.observe(section)
    );

  };

  private observeAnchors(
    hostContainer: HTMLElement,
    ctx: ULDEExecutionContext
  ): void {

    const anchors =
      hostContainer.querySelectorAll(
        '[data-anchor-id]'
      );

    // console.log(
    //   `Log: [UldeScrollspyService] observeAnchors \nanchors=\n`,
    //   anchors
    // );

    this.anchorObserver =
      new IntersectionObserver(
        entries =>
          this.onAnchorIntersection(
            entries,
            ctx
          ),
        {
          root: hostContainer,
          // rootMargin:
          //   '-20% 0px -60% 0px',
          // threshold: 0
          rootMargin:
            '0px 0px 0px 0px',
          threshold: 0
        }
      );

    anchors.forEach(
      anchor => this.anchorObserver?.observe(anchor)
    );

  };


  disconnect(): void {

    this.sectionObserver?.disconnect();

    this.sectionObserver = undefined;

    this.activeSectionId = undefined;

    this.anchorObserver?.disconnect();

    this.anchorObserver = undefined;

    this.activeAnchorId = undefined;

  };

  private onSectionIntersection(
    entries: IntersectionObserverEntry[],
    ctx: ULDEExecutionContext
  ): void {

    const active =
      entries.find(
        e => e.isIntersecting
      );

    if (!active) {
      return;
    }

    const sectionId =
      active.target.getAttribute(
        'data-section-id'
      );

    if (!sectionId) {
      return;
    }

    if (this.activeSectionId === sectionId) {
      return;
    }

    this.activeSectionId = sectionId;

    this.updateNavigationArtifact(
      ctx,
      {
        activeSectionId: sectionId
      }
    );

    this.pageRestore.persistPageHistorySectionId(
      // this.persistSessionState(
      ctx.page.pageId,
      sectionId
    )

    // console.log(
    //   `Log: [UldeScrollspyService]`,
    //   `\n\tonSctionIntersection`,
    //   `\n\t pageId=`, ctx.page.pageId,
    //   `\n\t active SectionId=`, active.target,
    //   `\n\t archiveSectionId=`, sectionId,
    //   `\n\tentries=`, entries
    // );


  }

  private onAnchorIntersection(
    entries: IntersectionObserverEntry[],
    ctx: ULDEExecutionContext
  ): void {

    const active =
      entries.find(
        entry => entry.isIntersecting
      );

    if (!active) {
      return;
    }

    const anchorId =
      active.target.id;

    if (!anchorId) {
      return;
    }

    if (this.activeAnchorId === anchorId) {
      return;
    }

    this.activeAnchorId =
      anchorId;

    this.updateNavigationArtifact(
      ctx,
      {
        activeAnchorId: anchorId
      }
    );

    this.pageRestore.persistPageHistoryAnchorId(
      ctx.page.pageId,
      anchorId
    );


    // console.log(
    //   `Log: [UldeScrollspyService]`,
    //   `\n\tonAnchorIntersection`,
    //   `\n\t pageId=`, ctx.page.pageId,
    //   `\n\t active anchorId=`, active.target,
    //   `\n\t archiveAnchorId=`, anchorId,
    //   `\n\tentries=`, entries
    // );

  }

  private updateNavigationArtifact(
    ctx: ULDEExecutionContext,
    partial: Partial<ULDENavigationArtifact>
  ): void {
    if (!ctx.artifacts.navigation) return;

    ctx.artifacts.navigation = {

      ...ctx.artifacts.navigation,

      ...partial
    };

  }

  private hightLightIntersectingTocItem(
    pageId: string,
  ): void {

    const { archiveAnchorId, archiveSectionId } =
      this.pageRestore.getPageHistory(pageId) ?? {};

    if (!archiveAnchorId || !archiveSectionId) return;

    this.$activeHeading.set(archiveAnchorId);
    // this.$activeHeading.set(archiveSectionId);

  };

  private activateClickedTocItem(
    tree: ULDETocNode[],
    slug: string): void {

    for (const node of tree) {
      if (node.entry?.id === slug) {

        this.$activeHeading.set(slug);
        return;
      }
      this.activateClickedTocItem(
        node.children as ULDETocNode[],
        slug
      );

    }
  }

  /**
   *
   * @param wrapper
   * @param callback
   */
  private detectScrollEnd(
    wrapper: HTMLElement,
    callback: () => void
  ): void {

    this.lastScrollTop = -1;
    let counter = 1;

    const check = () => {
      const now = wrapper.scrollTop;

      if (now === this.lastScrollTop) {

        const lastScrollTop =
          Number(this.lastScrollTop.toFixed(2));

        // console.log(
        //   `Log: [UldeScrollspyService] detectScrollEnd()`,
        //   `\n\tfinal end=`, lastScrollTop,
        //   `\n\tounter=`, counter
        // );

        callback();

        return;
      }

      this.lastScrollTop = now;
      counter++;
      requestAnimationFrame(check);
    };

    requestAnimationFrame(check);
  }

  isParentOfActive(
    item: ULDETocEntry,
    toc: ULDETocEntry[],
    activeSlug: string | null
  ): boolean {

    const activeIndex =
      toc.findIndex(t => t.id === activeSlug);

    if (activeIndex === -1) return false;

    const active = toc[activeIndex];
    return item.depth < active.depth && toc.indexOf(item) < activeIndex;
  }

  private isAncestor(
    node: ULDETocNode,
    activeSlug: string | null
  ): boolean {

    node.children ??= [];

    for (const child of node.children as ULDETocNode[]) {

      if (child.entry?.id === activeSlug) return true;

      if (this.isAncestor(child, activeSlug)) return true;
    }

    return false;
  }


  // Scroll to heading
  /**
   * activate TOC heading, and scroll to heading in the main document
   * @param host
   * @param slug
   * @param tree
   * @returns
   */
  scrollTo(
    hostContainer: HTMLElement,
    slug: string,
    tree: ULDETocNode[] | null
  ): void {

    const el =
      hostContainer.querySelector(`a[data-anchor-id="${slug}"]`);

    // console.log(`Log: [UldeScrllSpy]`,
    //   `\n\tscrollTo()`,
    //   `\n\tdata-anchor-id=`, slug,
    //   `\n\t elected element=`, el
    // );

    if (!tree || !el) return;


    queueMicrotask(() => {

      // actvate and hightlight
      this.detectScrollEnd(hostContainer, () => {
        this.activateClickedTocItem(tree, slug);
      });

      // scroll to headng, and highlight
      el.scrollIntoView({ behavior: 'instant', block: 'center' });
      // el.scrollIntoView({ behavior: 'auto', block: 'start' });
      this.highlightElement(el as HTMLElement);

    });

  }

  scrollTracking(
    pageId: string,
    hostContainer: HTMLElement,
  ) {

    // restore page position
    this.pageRestore.restorePagelPosition(
      hostContainer,
      pageId
    );

    this.stopScrollTracking(
      hostContainer
    );

    this.startScrollTracking(
      hostContainer,
      pageId,
    );

  }


  /**
   * Begin tracking scroll position
   * @param host
   * @param pageId
   * @returns
   */
  private startScrollTracking(
    host: HTMLElement,
    pageId: string,
  ): void {

    if (!isBrowser()) {
      return;
    }

    this.handleScroll =
      (e) =>
        this.onScroll(
          e,
          // host,
          pageId
        );

    host.addEventListener(
      'scroll',
      this.handleScroll
    );

    // console.log(
    //   '[ScrollRestore] addEventLister'
    // );

  }

  stopScrollTracking(
    host: HTMLElement
  ): void {

    if (!isBrowser()) {
      return;
    }

    host.removeEventListener(
      'scroll',
      this.handleScroll
    );

    // console.log(
    //   '[ScrollRestore] removeEventLister'
    // );

    this.handleScroll =
      () =>
        void {};

    if (this.saveTimer) {
      clearTimeout(
        this.saveTimer
      );
    }

  }

  private highlightElement(el: HTMLElement) {
    const parent = el.parentElement ?? el;
    parent.classList.add('inline-highlight');
    setTimeout(() => {
      parent.classList.remove('inline-highlight');
      // console.log(`Log: [DocsViewer] highlightElement()`);
    },
      700
    );

  }

  /**
   * scroll event
   * @param e
  //  * @param host
   * @param pageId
   */
  private onScroll(
    e: Event,
    pageId: string,
  ): void {

    // console.log(
    //   '[ScrollRestore] onScroll',
    //   {
    //     target: e.target,
    //     pageId,
    //     // scrollTop: host.scrollTop
    //   }
    // );

    const target = e.target as HTMLElement;
    const scrollTop = target.scrollTop;
    const height = target.scrollHeight - target.clientHeight;
    const percent = height > 0 ? Math.round((scrollTop / height) * 100) : 0;
    this.$scrollPercent.set(percent);

    this.pageRestore.setPagePosition(pageId, scrollTop);

    this.hightLightIntersectingTocItem(
      pageId,
    );

    clearTimeout(
      this.saveTimer
    );

  };

}
