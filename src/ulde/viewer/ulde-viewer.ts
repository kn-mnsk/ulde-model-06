// src/ulde/viewer/ulde-viewer.ts

/**
 * Key Ownership
 * Page Restoration
 * Rneder markdow file
 *
 */

import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, computed, effect, input, signal, Signal, OnInit } from '@angular/core';
import { NgTemplateOutlet, } from '@angular/common';

import { ULDEDevtools } from '@ulde/devtools';
import { ULDEDevtoolsSnapshot, ULDETocNode } from '@ulde/types';
import type { ULDERendererState } from '@ulde/types/renderer';
import { ULDERendererService, UldePageRestorationService, UldeScrollspyService, UldeOverlayService } from '@ulde/viewer/services';
import { UldeViewerTocResizerDirective } from '@ulde/viewer/ulde-viewer-toc-resizer.directive';
import { UldePopupGraphDirective } from '@ulde/viewer/ulde-popup-graph.directive';
import { isBrowser } from '@ulde/tools';
import { UldeViewerThemeToggle } from './theme-toggle';
import { RouterOutlet } from '@angular/router';


@Component({
  selector: 'ulde-viewer',
  standalone: true,
  imports: [
    UldeViewerTocResizerDirective,
    ULDEDevtools,
    NgTemplateOutlet,
    UldeViewerThemeToggle,
    UldePopupGraphDirective,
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

  // $inputRestoredPageId = input<string | null>(null);
  $initialPageId = signal<string | null>(null);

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

  // debug
  private debugCounter: number = 0;
  private static nextId = 0;
  private instanceId = ++UldeViewer.nextId


  // graph handling - future use
  $contentId = signal<{ pageId: string, graphId: string }>({
    pageId: 'docs/index',
    graphId: ''
  }); // initial value

  $graphId = signal<string | null>(null);
  $isPopupVisible = signal<boolean>(false);

  constructor(
    public rendererService: ULDERendererService,
    private scrollSpy: UldeScrollspyService,
    private pageRestore: UldePageRestorationService,
    private overlayService: UldeOverlayService,
  ) {

    console.log(
      `[UldeViewer] constructor`,
      `\n\tinstanceId=`, this.instanceId,
    );

    // 🔥1 React to $inputPageId
    effect(() => {

      console.log(
        '[UldeViewer] effect 🔥1',
        `\n\tinstanceId=`, this.instanceId,
        `\n\tinitialPageId=`, this.$initialPageId()
      );

      /** debug for loop*/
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

      const pageId = this.$initialPageId();
      // const pageId = this.$inputRestoredPageId();
      if (!pageId) return;

      if (!isBrowser()) return;


      // const pageId = this.$inputPageId();
      // const pageId = this.$initialPageId();
      // if (!pageId) return;



      this.$currentPageId.set(pageId);

      this.$lastVisitedPageId.set(
        this.pageRestore.lastVisitedPageId
      );

      // const start = new Intl.DateTimeFormat('ja-Jp', {
      //   dateStyle: "short",
      //   timeStyle: "long",
      //   timeZone: "Japan",
      // }).format(Date.now());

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

      const debugMsg = `Log: [UldeViewer & UldeRendererService]🔥2 effect()` +
        `\n\n\tEnd: react to $interpageLinkPageId`;

      this.loadAndRender(pageId, debugMsg);

    });

    // 🔥3 react to $graphId
    effect(() => {

      const graphId = this.$graphId();
      if (!graphId) return;

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥3 effect()`,
        `\n\tBegin: react to $graphId`,
        `\n\tgraphId=`, graphId
      );

      this.$isPopupVisible.set(true);

    });



    // 🔥4 react to TOC auto-expand behavior(VS Code)
    effect(() => {

      const active = this.$activeHeading();
      const tocTree = this.$tocTree();

      if (!tocTree) return;

      if (!active) {
        // First load → expand everything
        tocTree.forEach(n => n.collapsed = false);
        return;
      }

      // console.log(
      //   `Log: [UldeViewer]🔥4 effect()`,
      //   `\n\tBegin: react to TOC auto-expand behaviors`
      // );

      this.rendererService.updateTocCollapseState(tocTree, active);

      // console.log(
      //   `Log: [UldeViewer]🔥4 effect()`,
      //   `\n\tEnd: react to TOC auto-expand behaviors`
      // );

    });

  }

  ngOnInit(): void {

    // const initialLoadPageId = this.pageRestore.currentPageId;
    // this.$initialPageId.set(initialLoadPageId);

  }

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


  private async loadAndRender
    (pageId: string,
      debugMsg?: string
    ): Promise<void> {

    // overlay on
    this.overlayService.show(this.hostOverlayRef.nativeElement,);
    this.overlayService.show(this.tocOverlayRef.nativeElement);

    // this.rendererService.loadAndRender(
    //   pageId,
    //   this.hostContainerRef.nativeElement,
    //   this.hostRef.nativeElement,
    //   this.$currentRendererState,
    //   this.$interpageLinkPageId,
    //   this.$toc,
    //   debugMsg
    // ).then(() => {
    //   this.overlayService.hide(this.tocOverlayRef.nativeElement);
    //   this.overlayService.hide(this.hostOverlayRef.nativeElement);

    //   // console.log(
    //   //   `[UldeViewer]`,
    //   //   `\n\tloadAndRender()`,
    //   //   `\n\tmarkdown host=`, this.hostRef.nativeElement,
    //   // );

    // });

    await this.rendererService.loadAndRender(
      pageId,
      this.hostContainerRef.nativeElement,
      this.hostRef.nativeElement,
      this.$currentRendererState,
      this.$interpageLinkPageId,
      this.$graphId,
      this.$toc,
      debugMsg
    );

    this.overlayService.hide(this.tocOverlayRef.nativeElement);
    this.overlayService.hide(this.hostOverlayRef.nativeElement);

    // console.log(
    //   `[UldeViewer]`,
    //   `\n\tloadAndRender()`,
    //   `\n\tmarkdown host=`, this.hostRef.nativeElement,
    // );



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
    this.$isPopupVisible.set(false);
    this.$graphId.set(null);
    // restore host screen scrolling
    document.body.style.overflow = '';

  }

}
