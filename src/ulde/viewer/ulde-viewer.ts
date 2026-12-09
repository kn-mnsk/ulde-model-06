// src/ulde/viewer/ulde-viewer.ts

/**
 * Key Ownership
 * Page Restoration
 * Rneder markdow file
 *
 */

import { NgTemplateOutlet, } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, computed, effect, input, signal, Signal } from '@angular/core';

import { ULDEDevtools } from '@ulde/devtools';
import { ULDEDevtoolsSnapshot, ULDETocNode } from '@ulde/types';
import type { ULDERendererState } from '@ulde/types/renderer';
import { ULDERendererService, UldePageRestorationService, UldeScrollspyService, UldeOverlayService } from '@ulde/viewer/services';
import { UldeViewerTocResizerDirective } from '@ulde/viewer/ulde-viewer-toc-resizer.directive';
import { isBrowser } from '@ulde/tools';
import { UldeViewerThemeToggle } from './theme-toggle';


@Component({
  selector: 'ulde-viewer',
  standalone: true,
  imports: [
    UldeViewerTocResizerDirective,
    ULDEDevtools,
    NgTemplateOutlet,
    UldeViewerThemeToggle
  ],
  templateUrl: 'ulde-viewer.html',
  styleUrl: 'ulde-viewer.scss',
})
export class UldeViewer implements
  AfterViewInit,
  OnDestroy {

  // Viewer Container
  @ViewChild('uldeViewerContainer', { static: true })
  viewerContainerRef!: ElementRef<HTMLElement>;

  // Aside - TOC
  @ViewChild('tocContainer', { static: true })
  tocContainerRef!: ElementRef<HTMLElement>;
  @ViewChild('viewerToc', { static: true })
  viewerTocRef!: ElementRef<HTMLElement>;
  @ViewChild('viewerTocOverlay', { static: true })
  viewerTocOverlayRef!: ElementRef<HTMLElement>;

  // Main - Markdown
  @ViewChild('markdownHostContainer', { static: true })
  hostContainerRef!: ElementRef<HTMLElement>;
  @ViewChild('markdownHostOverlay', { static: true })
  markdownHostOverlayRef!: ElementRef<HTMLElement>;
  @ViewChild('markdownHost', { static: true })
  hostRef!: ElementRef<HTMLElement>;

  $inputPageId = input<string | null>(null);

  private $currentRendererState = signal<ULDERendererState | null>(null);

  private $interpageLinkPageId = signal<string | null>(null);

  $currentPageId = signal<string | null>(null);

  $lastVisitedPageId = signal<string | null>(null);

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

  private debugCounter: number = 0;

  private $isAllMermaidsProcessed!: Signal<boolean>;
  private $host = signal<HTMLElement | null>(null);

  // graph handling - future use
  $contentId = signal<{ pageId: string, graphId: string }>({
    pageId: 'docs/index',
    graphId: ''
  }); // initial value

  constructor(
    public rendererService: ULDERendererService,
    private scrollSpy: UldeScrollspyService,
    private pageRestore: UldePageRestorationService,
    private overlayService: UldeOverlayService,
  ) {

    // 🔥1 React to $inputPageId
    effect(() => {

      const pageId = this.$inputPageId();
      if (!pageId) return;

      /** debug for loop*/
      // this.debugCounter++;

      // console.log(
      //   `[UldeViewer]🔥1 effect()`,
      //   `\n\tdebug count=`, this.debugCounter
      // );

      // if (this.debugCounter > 20) {
      //   debugger;
      //   throw new Error('Loop detected');
      // }
      /** debug */

      this.$currentPageId.set(pageId);

      this.$lastVisitedPageId.set(
        this.pageRestore.lastVisitedPageId
      );

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥1 effect()`,
        `\n\tBegin: react to $inputPageId`
      );

      const debugMsg = `Log: [UldeViewer & UldeRendererService]\n🔥1 effect()\n\tEnd: react to $inputPageId`;

      this.loadAndRender(pageId, debugMsg);

    });

    // 🔥2 react to $interpageLinkPageId
    effect(() => {

      const pageId = this.$interpageLinkPageId();
      if (!pageId) return;

      this.$currentPageId.set(pageId);

      this.pageRestore.swapPage(pageId);

      this.$lastVisitedPageId.set(
        this.pageRestore.lastVisitedPageId
      );

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥2 effect()`,
        `\n\tBegin: react to $interpageLinkPageId`
      );

      const debugMsg = `Log: [UldeViewer & UldeRendererService]\n🔥2 effect()\n\tEnd: react to $interpageLinkPageId`;


      this.loadAndRender(pageId, debugMsg);

    });

    // 🔥3 react to TOC auto-expand behavior(VS Code)
    effect(() => {


      const active = this.$activeHeading();
      const tocTree = this.$tocTree();

      // if (!tocTree.length) return;
      if (!tocTree) return;

      if (!active) {
        // First load → expand everything
        tocTree.forEach(n => n.collapsed = false);
        return;
      }

      // console.log(
      //   `Log: [UldeViewer]🔥3 effect()`,
      //   `\n\tBegin: react to TOC auto-expand behaviors`
      // );

      this.rendererService.updateTocCollapseState(tocTree, active);

      // console.log(
      //   `Log: [UldeViewer]🔥3 effect()`,
      //   `\n\tEnd: react to TOC auto-expand behaviors`
      // );

    });

  }

  ngAfterViewInit(): void {

    if (!isBrowser()) return;

    this.$isAllMermaidsProcessed = computed(() => {
      const mermaidNodes: NodeListOf<HTMLElement> =
        this.hostRef.nativeElement.querySelectorAll<HTMLElement>(
          'pre code.language-mermaid'
        );

      let allProcessed: number[] = []
      mermaidNodes.forEach(el => {
        const processed = el.dataset['processed'] === 'true' ? 1 : 0
        allProcessed.push(processed);
      })


      console.log(`[UldeViewer] allProcessd = `, allProcessed);
      let result: number = 1;

      allProcessed.forEach(b => {
        result *= b;
      });
      return result === 1 ? true : false;
    });

    // event listner to open devtools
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

    this.$interpageLinkPageId.set(newPageId);

  }

  indexPage(): void {

    const indexPageId = 'docs/index'

    this.$interpageLinkPageId.set(indexPageId);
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


  private loadAndRender(pageId: string, debugMsg?: string): void {

    // overlay on
    this.overlayService.show(this.hostRef.nativeElement,);
    this.overlayService.show(this.viewerTocOverlayRef.nativeElement);

    this.rendererService.loadAndRender(
      pageId,
      this.hostContainerRef.nativeElement,
      this.hostRef.nativeElement,
      this.$host,
      this.$currentRendererState,
      this.$interpageLinkPageId,
      this.$toc,
      debugMsg
    ).then(() => {

      // overlay off
      if (this.$isAllMermaidsProcessed()) {
        this.overlayService.hide(this.viewerTocOverlayRef.nativeElement);
        this.overlayService.hide(this.hostRef.nativeElement,);
      }
      // // Fade-out after next paint
      // requestAnimationFrame(() => {
      //   requestAnimationFrame(() => {
      //     queueMicrotask(() => {
      //       this.overlayService.hide(this.viewerTocOverlayRef.nativeElement);
      //       this.overlayService.hide(this.hostRef.nativeElement,);
      //     });
      //   });
      // });

    });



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


}
