// src/ulde/viewer/ulde-viewer.ts

/**
 * Key Ownership
 * Page Restoration
 * Rneder markdow file
 *
 */

import { NgTemplateOutlet, } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  // Signal,
  OnInit,
  ViewChild,
  computed,
  effect,
  input,
  signal
} from '@angular/core';

import { ULDEDevtools } from '../devtools/ulde-devtools';
import type { ULDETocNode } from '../types/context/ulde-context.types';
import type { ULDEDevtoolsSnapshot, } from '../types/devtools/ulde-devtools.types';

import { isBrowser } from '@ulde/tools';
import type { ULDERendererState } from '../types/renderer';
import { UldeOverlayService, } from './services/ulde-overlay.service';
import { UldePageRestorationService, } from './services/ulde-page-restoration.service';
import { ULDERendererService, } from './services/ulde-renderer.service';
import { UldeScrollspyService, } from './services/ulde-scrollspy.service';
import { UldeViewerThemeToggle } from './theme-toggle/ulde-viewer-theme-toggle';
import { UldePopupGraphDirective, } from './ulde-popup-graph.directive';
import { UldePopupMermaidDirective } from './ulde-popup-mermaid.directive';
import { UldeViewerTocResizerDirective, } from './ulde-viewer-toc-resizer.directive';

import { UldePopupImageDirective } from './ulde-popup-image.directive';
import { ULDE_DEFAULT_PAGE_ID } from '../constants/ulde-constant';
import { ULDEResolvedDocumentIdentity } from '../resources/resolvers/ulde-document-resolver.types';

@Component({
  selector: 'ulde-viewer',
  standalone: true,
  imports: [
    UldeViewerTocResizerDirective,
    ULDEDevtools,
    NgTemplateOutlet,
    UldeViewerThemeToggle,
    UldePopupGraphDirective,
    UldePopupMermaidDirective,
    UldePopupImageDirective,
    // RouterOutlet
  ],
  templateUrl: 'ulde-viewer.html',
  styleUrl: 'ulde-viewer.scss',
})
export class UldeViewer implements
  AfterViewInit,
  OnInit,
  OnDestroy {

  // Aside - TOC
  @ViewChild('viewerTocOverlay', { static: true })
  tocOverlayRef!: ElementRef<HTMLElement>;
  @ViewChild('viewerToc', { static: true })
  tocRef!: ElementRef<HTMLElement>;

  // Main - Markdown
  @ViewChild('markdownHostContainer', { static: true })
  hostContainerRef!: ElementRef<HTMLElement>;
  @ViewChild('markdownHostOverlay', { static: true })
  hostOverlayRef!: ElementRef<HTMLElement>;
  @ViewChild('markdownHost', { static: true })
  hostRef!: ElementRef<HTMLElement>;

  $initialPageId = signal<string | null>(null);

  // $initialPageLoad = computed<{ id: string | null, reloadCount: number }>(() => {
  //   return { id: this.$initialPageId(), reloadCount: this.$reload() };
  // });
  // $reload = signal<number>(0);


  private $currentRendererState = signal<ULDERendererState | null>(null);

  private $interpageId = signal<string | null>(null);

  $currentPageId = signal<string | null>(null);

  $lastVisitedPageId = signal<string | null>(null);

  readonly $currentDocumentIdentity =
    computed<ULDEResolvedDocumentIdentity | null>(() => {

      const page =
        this.$currentRendererState()?.executionContext?.page;

      if (!page) return null;

      return {
        bookId: page.bookId,
        resourceId: page.resourceId,
        pageId: page.pageId
      };
    });


  //TOC
  $viewerTocResizer = signal<HTMLElement | null>(null);

  private $toc = signal<ULDETocNode[] | null>(null);
  readonly $tocTree = computed<ULDETocNode[] | null>(() =>
    this.$toc()
  );

  readonly $activeHeading = computed<string | null>(() =>
    this.scrollSpy.$activeHeading()
  );

  // theme
  $onThemeChanged = input<string | null>(null);

  // devtools
  $visibilityDevtools = signal<'visible' | 'hidden'>('hidden');

  readonly $devtoolsSnapshot = computed<ULDEDevtoolsSnapshot | undefined>(() =>
    this.$currentRendererState()?.devtoolsSnapshot
  );

  // event handler
  private handleKeydown!: (e: KeyboardEvent) => void;

  // debug
  private debugCounter: number = 0;
  private static nextId = 0;
  private instanceId = ++UldeViewer.nextId


  // graph componentr handling
  $graphId = signal<string | null>(null);
  $isGraphVisible = signal<boolean>(false);

  // mermaid file handling
  $mermaidId = signal<string | null>(null);
  $isMermaidVisible = signal<boolean>(false);

  // image file handling
  $imageId = signal<string | null>(null);
  $isImageVisible = signal<boolean>(false);

  constructor(
    public rendererService: ULDERendererService,
    private scrollSpy: UldeScrollspyService,
    private pageRestore: UldePageRestorationService,
    private overlayService: UldeOverlayService,
  ) {

    // console.log(
    //   `[UldeViewer] constructor`,
    //   `\n\tinstanceId=`, this.instanceId,
    // );

    // 🔥1 React to $inputPageId
    effect(() => {

      const pageId = this.$initialPageId();

      // console.log(
      //   '[UldeViewer] effect 🔥1',
      //   `\n\tinstanceId=`, this.instanceId,
      //   `\n\tinitialPageId=`, pageId
      // );

      /** debug for loop*/
      // this.debugCounter++;

      // console.log(
      //   `[UldeViewer]🔥1 effect()`,
      //   `\n\tdebug count=`, this.debugCounter,
      //   `\n\tinitialPageId=`, pageId
      // );

      // if (this.debugCounter > 20) {
      //   debugger;
      //   throw new Error('Loop detected');
      // }

      /** debug */

      if (!pageId) return;

      this.$currentPageId.set(pageId);

      this.$lastVisitedPageId.set(
        this.pageRestore.lastVisitedPageId
      );

      if (!isBrowser()) return;

      // if (pageId === this.$currentPageId()) {
      //   // TBD
      // }


      const start = (new Date()).toISOString();

      console.log(
        `Log: [UldeViewer]🔥1 effect()`,
        `\n\tBegin: react to $initialPageId`,
        `\n\tpageId=`, pageId,
        `\n\tdebug count=`, this.debugCounter,
        `\n\tisBorwser()=`, isBrowser(),
        `\n\tstart time`, start,
      );

      const debugMsg = (
        `Log: [UldeViewer & UldeRendererService]\n\t🔥1 effect()` +
        `\n\tEnd: react to $initialPageId` +
        `\n\tpageId=${pageId}` +
        `\n\tdebug count=${this.debugCounter}` +
        `\n\tisBorwser()=${isBrowser()}` +
        `\n\tstart time=${start}`
      );

      this.loadAndRender(pageId, debugMsg);

    });

    // 🔥2 react to $interpageId
    effect(() => {

      const pageId = this.$interpageId();

      // console.log(
      //   '[UldeViewer] effect 🔥2',
      //   `\n\tinstanceId=`, this.instanceId,
      //   `\n\tinitialpageId=`, this.$interpageId()
      // );

      if (!pageId) return;

      this.$currentPageId.set(pageId);

      this.pageRestore.swapPage(pageId);

      this.$lastVisitedPageId.set(
        this.pageRestore.lastVisitedPageId
      );

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥2 effect()`,
        `\n\tBegin: react to $interpageId`
      );

      const debugMsg =
        `Log: [UldeViewer & UldeRendererService]🔥2 effect()` +
        `\n\n\tEnd: react to $interpageLinkPageId`;

      this.loadAndRender(pageId, debugMsg);

    });

    // 🔥3 react to $graphId
    effect(() => {

      const graphId = this.$graphId();

      // console.log(
      //   '[UldeViewer] effect 🔥3',
      //   `\n\tinstanceId=`, this.instanceId,
      //   `\n\tgraphId=`, this.$graphId()
      // );

      if (!graphId) return;

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥3 effect()`,
        `\n\tBegin: react to $graphId`,
        `\n\tgraphId=`, graphId
      );

      this.$isGraphVisible.set(true);

    });


    // 🔥4 react to $mermaidId
    effect(() => {

      const mermaidId = this.$mermaidId();

      // console.log(
      //   '[UldeViewer] effect 🔥4',
      //   `\n\tinstanceId=`, this.instanceId,
      //   `\n\tmermaidId=`, this.$mermaidId()
      // );

      if (!mermaidId) return;

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥4 effect()`,
        `\n\tBegin: react to $mermaidId`,
        `\n\timageId=`, mermaidId
      );

      this.$isMermaidVisible.set(true);

    });


    // 🔥5 react to $imageId
    effect(() => {

      const imageId = this.$imageId();

      // console.log(
      //   '[UldeViewer] effect 🔥5',
      //   `\n\tinstanceId=`, this.instanceId,
      //   `\n\tmermaidId=`, this.$imageId()
      // );

      if (!imageId) return;

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥5 effect()`,
        `\n\tBegin: react to $imageId`,
        `\n\timageId=`, imageId
      );

      this.$isImageVisible.set(true);

    });

    // 🔥6 react to TOC auto-expand behavior(VS Code)
    effect(() => {

      console.log(
        '[UldeViewer] effect 🔥6',
        `\n\tinstanceId=`, this.instanceId,
      );

      const active = this.$activeHeading();
      const tocTree = this.$tocTree();

      if (!tocTree) return;

      if (!active) {
        // First load → expand everything
        tocTree.forEach(n => n.collapsed = false);
        return;
      }

      // console.log(
      //   `Log: [UldeViewer]🔥6 effect()`,
      //   `\n\tBegin: react to TOC auto-expand behaviors`
      // );

      this.rendererService.updateTocCollapseState(tocTree, active);

      // console.log(
      //   `Log: [UldeViewer]🔥6 effect()`,
      //   `\n\tEnd: react to TOC auto-expand behaviors`
      // );

    });

  }

  ngOnInit(): void { }

  ngAfterViewInit(): void {

    if (!isBrowser()) return;

    console.log(
      '[UldeViewer] ngAfterViewInit',
      `\n\tinstanceId=`, this.instanceId
    );

    const initialLoadPageId = this.pageRestore.currentPageId;
    this.$initialPageId.set(initialLoadPageId);

    document.removeEventListener(
      'keydown',
      this.handleKeydown
    );
    this.handleKeydown = () => { };
    this.handleKeydown = this.onKeyDown;
    document.addEventListener(
      'keydown',
      this.handleKeydown
    );

  }

  ngOnDestroy(): void {

    this.scrollSpy.stopScrollTracking(
      this.hostContainerRef.nativeElement
    );

    this.scrollSpy.disconnect();

    this.handleKeydown = (e: Event): void => { };

    console.log(`Log: [UldeViewer]`,
      `\n\tngOnDestroy Completed`
    );

  }

  private reloadCurrentPageId(): void {

    const currentPageId = this.$currentPageId();
    if (!currentPageId) return;

    // console.log(`[UldeViewer] reloadCurrentPageId()`);

    this.loadAndRender(
      currentPageId,

    );

  }

  lastVisitedPage(): void {
    // console.log(`[UldeViewer] onBackToPrevPage 1`);

    // lastVisitedPageId becomes newPageId
    const newPageId = this.$lastVisitedPageId();
    if (!newPageId) {
      // to be coded for error handling
      return;
    }

    this.$interpageId.set(newPageId);

  }

  indexPage(): void {

    this.$interpageId.set(ULDE_DEFAULT_PAGE_ID);
  }

  private onKeyDown = (e: KeyboardEvent) => {

    // console.log(
    //   `[UldeConfigurator] onKeyDown`
    // );

    if (
      e.ctrlKey &&
      e.key === 'k'
    ) {

      e.preventDefault();

      // console.log(`Log: [${this.component}] onkeyDown`, e);

      this.$visibilityDevtools.update(b =>
        b ==
          'hidden' ?
          'visible' :
          'hidden'
      );

    };

  };

  /**
   *
   * @param pageId
   * @param debugMsg
   * Note:  One remaining consideration is that exceptions from executeLifecycle() now propagate to the caller. We should eventually ensure that the viewer hides its overlays in a finally block, even if rendering fails.
   */
  private async loadAndRender
    (pageId: string,
      debugMsg?: string
    ): Promise<void> {

    // overlay on
    this.overlayService.show(this.hostOverlayRef.nativeElement,);
    this.overlayService.show(this.tocOverlayRef.nativeElement);

    /**
     * This ensures that overlays are hidden even if an exception occurs.
     */
    try {
      await this.rendererService.loadAndRender(
        pageId,
        this.hostContainerRef.nativeElement,
        this.hostRef.nativeElement,
        this.$currentRendererState,
        this.$interpageId,
        this.$graphId,
        this.$mermaidId,
        this.$imageId,
        this.$toc,
        debugMsg
      );
    } finally {
      this.overlayService.hide(this.tocOverlayRef.nativeElement);
      this.overlayService.hide(this.hostOverlayRef.nativeElement);

      // console.log(
      //   `[UldeViewer]`,
      //   `\n\tAfter loadAndRender()`,
      //   `\n\t$currentDocumentIdentity())`, this.$currentDocumentIdentity()
      // );


      // console.log(
      //   `[UldeViewer]`,
      //   `\n\tloadAndRender()`,
      //   `\n\tmarkdown host=`, this.hostRef.nativeElement,
      // );

    }


  }

  isParentActive(node: ULDETocNode)
    : boolean {

    return this.scrollSpy.isParentActive(node);

  }

  // Scroll to heading
  scrollTo(host: HTMLElement, slug: string,
  ) {

    this.scrollSpy.scrollTo(
      host,
      slug,
      this.$toc()
    );

  }

  scrollPercent(): number {

    return this.scrollSpy.scrollPercent;

  }

  onThemeChanged(theme: string): void {

    // console.log(`onThemeChanged`, theme);
    this.reloadCurrentPageId();

  }


  closePopupGraph() {
    this.$isGraphVisible.set(false);
    this.$graphId.set(null);
    // restore host screen scrolling
    document.body.style.overflow = '';

  }


  closePopupMermaid() {
    this.$isMermaidVisible.set(false);
    this.$mermaidId.set(null);
    // restore host screen scrolling
    document.body.style.overflow = '';

  }



  closePopupImage() {
    this.$isImageVisible.set(false);
    this.$imageId.set(null);
    // restore host screen scrolling
    document.body.style.overflow = '';

  }
}
