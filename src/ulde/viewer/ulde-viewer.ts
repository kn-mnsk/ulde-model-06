// src/ulde/viewer/ulde-viewer.ts

/**
 * Key Ownership
 * Page Restoration
 * Rneder markdow file
 *
 */

import { NgTemplateOutlet, } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, computed, effect, input, signal } from '@angular/core';

import { ULDEDevtools } from '@ulde/devtools';
import { ULDEDevtoolsSnapshot, ULDETocNode } from '@ulde/types';
import type { ULDERendererState } from '@ulde/types/renderer';
import { ULDERendererService, UldeOverlayService, UldePageRestorationService, UldeScrollspyService } from '@ulde/viewer/services';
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

  $prevPageId = signal<string | null>(null);

  //TOC
  $viewerTocResizer = signal<HTMLElement | null>(null);

  private $toc = signal<ULDETocNode[]>([]);
  readonly $tocTree = computed<ULDETocNode[]>(() =>
    this.$toc()
  );

  readonly $activeHeading = computed<string | null>(() =>
    this.scrollSpy.$activeHeading()
  );

  // devtools
  $visibilityDevtools = signal<'visible' | 'hidden'>('hidden');

  readonly $devtoolsSnapshot = computed<ULDEDevtoolsSnapshot | undefined>(() =>
    this.$currentRendererState()?.devtoolsSnapshot
  );

  // event handler
  private handleKeydown!: (e: KeyboardEvent) => void;

  private debugCounter: number = 0;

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

      /** debug */
      this.debugCounter++;

      console.log(
        `[UldeViewer]🔥1 effect()`,
        `\n\tdebug count=`, this.debugCounter
      );

      if (this.debugCounter > 20) {
        debugger;
        throw new Error('Loop detected');
      }
      /** debug */

      console.log(
        `Log: [UldeViewer]🔥1 effect()`,
        `\n\tBegin: react to $inputPageId`
      );

      this.reactTo$InputPageId();

      console.log(
        `Log: [UldeViewer]🔥1 effect()`,
        `\n\tEnd: react to $inputPageId`
      );

    });

    // 🔥2 react to $interpageLinkPageId
    effect(() => {

      console.log(
        `Log: [UldeViewer]🔥2 effect()`,
        `\n\tBegin: react to $interpageLinkPageId`
      );

      this.reactTo$interpageLinkPageId();

      console.log(
        `Log: [UldeViewer]🔥2 effect()`,
        `\n\tEnd: react to $interpageLinkPageId`
      );

    });

    // 🔥3 react to TOC auto-expand behavior(VS Code)
    effect(() => {

      console.log(
        `Log: [UldeViewer]🔥3 effect()`,
        `\n\tBegin: react to TOC auto-expand behaviors`
      );

      this.reactToTOCAutoExpand();

      console.log(
        `Log: [UldeViewer]🔥3 effect()`,
        `\n\tEnd: react to TOC auto-expand behaviors`
      );

    });

  }

  ngAfterViewInit(): void {

    if (!isBrowser()) return;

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

  private reactTo$InputPageId() {

    const pageId = this.$inputPageId();
    if (!pageId) return;

    this.$currentPageId.set(pageId);

    this.$prevPageId.set(
      this.pageRestore.getPrevPageId()
    );

    if (!isBrowser()) return;

    this.rendererService.loadAndRender(
      pageId,
      this.hostContainerRef.nativeElement,
      this.markdownHostOverlayRef.nativeElement,
      this.hostRef.nativeElement,
      this.viewerTocRef.nativeElement,
      this.$viewerTocResizer,
      this.viewerTocOverlayRef.nativeElement,
      this.$currentRendererState,
      this.$interpageLinkPageId,
      this.$toc
    );

  }

  private reactTo$interpageLinkPageId() {

    const pageId = this.$interpageLinkPageId();
    if (!pageId) return;

    this.$currentPageId.set(pageId);

    this.pageRestore.swapPage(pageId);

    this.$prevPageId.set(
      this.pageRestore.getPrevPageId()
    );

    if (!isBrowser()) return;

    this.rendererService.loadAndRender(
      pageId,
      this.hostContainerRef.nativeElement,
      this.markdownHostOverlayRef.nativeElement,
      this.hostRef.nativeElement,
      this.viewerTocRef.nativeElement,
      this.$viewerTocResizer,
      this.viewerTocOverlayRef.nativeElement,
      this.$currentRendererState,
      this.$interpageLinkPageId,
      this.$toc
    );

  }

  private reactToTOCAutoExpand() {

    const active = this.$activeHeading();
    const tocTree = this.$tocTree();

    if (!tocTree.length) return;

    if (!active) {
      // First load → expand everything
      tocTree.forEach(n => n.collapsed = false);
      return;
    }

    this.rendererService.updateTocCollapseState(tocTree, active);

  }

  previousPage() {
    // console.log(`[UldeViewer] onBackToPrevPage 1`);

    // prevPageId becomes newPageId
    const newPageId = this.$prevPageId();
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

}
