// src/ulde/viewer/ulde-viewer.ts

/**
 * Key Ownership
 * Page Restoration
 * Rneder markdow file
 *
 */

import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  input,
  signal,
  Signal,
  OnInit
} from '@angular/core';
import { NgTemplateOutlet, } from '@angular/common';

// import { ULDEDevtools } from '@ulde/devtools';
import { ULDEDevtools } from '../devtools/ulde-devtools';
// import {
//   ULDEDevtoolsSnapshot,
//   ULDETocNode
// } from '@ulde/types';
import { ULDEDevtoolsSnapshot, } from '../types/devtools/ulde-devtools.types';
import { ULDETocNode } from '../types/context/ulde-context.types';

import type { ULDERendererState } from '@ulde/types/renderer';
import { ULDERendererService, } from './services/ulde-renderer.service';
import { UldePageRestorationService, } from './services/ulde-page-restoration.service';
import { UldeScrollspyService, } from './services/ulde-scrollspy.service'
import { UldeOverlayService, } from './services/ulde-overlay.service';
import { UldeViewerThemeToggle } from './theme-toggle/ulde-viewer-theme-toggle';
import { UldeViewerTocResizerDirective, } from './ulde-viewer-toc-resizer.directive';
import { UldePopupGraphDirective, } from './ulde-popup-graph.directive';
import { UldePopupMermaidDirective } from './ulde-popup-mermaid.directive';
import { isBrowser } from '@ulde/tools';

import { ULDE_DEFAULT_PAGE_ID } from '../types/constant/ulde-constant';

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

  private $interpageId = signal<string | null>(null);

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
    pageId: ULDE_DEFAULT_PAGE_ID,
    graphId: ''
  }); // initial value

  $graphId = signal<string | null>(null);
  $isGraphVisible = signal<boolean>(false);

  $mermaidId = signal<string | null>(null);
  $isMermaidVisible = signal<boolean>(false);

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

    // 🔥2 react to $interpageId
    effect(() => {

      console.log(
        '[UldeViewer] effect 🔥2',
        `\n\tinstanceId=`, this.instanceId,
        `\n\tinitialpageId=`, this.$interpageId()
      );


      const pageId = this.$interpageId();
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

      const debugMsg = `Log: [UldeViewer & UldeRendererService]🔥2 effect()` +
        `\n\n\tEnd: react to $interpageLinkPageId`;

      this.loadAndRender(pageId, debugMsg);

    });

    // 🔥3 react to $graphId
    effect(() => {


      console.log(
        '[UldeViewer] effect 🔥3',
        `\n\tinstanceId=`, this.instanceId,
        `\n\tgraphId=`, this.$graphId()
      );


      const graphId = this.$graphId();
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


      console.log(
        '[UldeViewer] effect 🔥4',
        `\n\tinstanceId=`, this.instanceId,
        `\n\tmermaidId=`, this.$mermaidId()
      );

      const mermaidId = this.$mermaidId();
      if (!mermaidId) return;

      if (!isBrowser()) return;

      console.log(
        `Log: [UldeViewer]🔥4 effect()`,
        `\n\tBegin: react to $mermaidId`,
        `\n\tgraphId=`, mermaidId
      );

      this.$isMermaidVisible.set(true);

    });

    // 🔥5 react to TOC auto-expand behavior(VS Code)
    effect(() => {


      console.log(
        '[UldeViewer] effect 🔥5',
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
      this.$interpageId,
      this.$graphId,
      this.$mermaidId,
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

}
