// src/ulde/viewer/ulde-viewer.ts

/**
 * Ownership
 * Page Restoration
 * Rneder markdow file
 *
 */

import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, effect, input, signal, computed, } from '@angular/core';
import { NgTemplateOutlet, } from '@angular/common';

import { ULDEDevtools } from '@ulde/devtools';
import type { ULDERendererState } from '@ulde/types/renderer';
import { UldeNavigationRuntimeService, ULDERendererService, UldePageRestorationService, UldeScrollspyService } from '@ulde/viewer/services';
import { ULDEDevtoolsSnapshot } from '@ulde/types';
import { isBrowser } from '../../app/global.utils/global.utils';
import { ULDEExecutionContext, ULDETocNode } from '@ulde/types';
import { UldeViewerTocResizerDirective } from '@ulde/viewer/ulde-viewer-toc-resizer.directive';
import { UldeOverlayService } from '@ulde/viewer/services/ulde-overlay.service';
import { UldeViewerThemeToggle } from './theme-toggle';
import { UldeThemeService, ThemeName } from '@ulde/viewer/services';
import { ULDELifecycleService } from '@ulde/core';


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
  viewerTocOverlayRef?: ElementRef<HTMLElement>;

  // Main - Markdown
  @ViewChild('markdownHostContainer', { static: true })
  hostContainerRef!: ElementRef<HTMLElement>;
  @ViewChild('markdownHostOverlay', { static: true })
  markdownHostOverlayRef?: ElementRef<HTMLElement>;
  @ViewChild('markdownHost', { static: true })
  hostRef!: ElementRef<HTMLElement>;

  $inputPageId = input<string | null>(null);

  private $currentRendererState = signal<ULDERendererState | null>(null);

  private $interpageLinkPageId = signal<string | null>(null);

  $currentPageId = signal<string | null>(null);

  $prevPageId = signal<string | null>(null);

  //TOC
  $tocResizeRef =
    signal<ElementRef<HTMLElement> | undefined>(undefined);

  private $toc = signal<ULDETocNode[]>([]);

  readonly $tocTree = computed<ULDETocNode[]>(() =>
    this.$toc()
  );

  $activeHeading = computed<string | null>(() =>
    this.scrollSpy.$activeHeading()
  );

  // devtools
  $visibilityDevtools = signal<'visible' | 'hidden'>('hidden');

  $devtoolsSnapshot =
    computed<ULDEDevtoolsSnapshot | undefined>(() => this.$currentRendererState()?.devtoolsSnapshot);

  // event handler
  private handleKeydown!: (e: KeyboardEvent) => void;

  private debugCounter: number = 0;

  // graph handling - future use
  $contentId =
    signal<{ pageId: string, graphId: string }>({
      pageId: 'docs/index',
      graphId: ''
    }); // initial value

  constructor(
    public rendererService: ULDERendererService,
    private navigationRuntimeService: UldeNavigationRuntimeService,
    private scrollSpy: UldeScrollspyService,
    public pageRestore: UldePageRestorationService,
    private overlayService: UldeOverlayService,
    private themeService: UldeThemeService,
    private lifeCycleService: ULDELifecycleService,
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


    // // overlay off
    // this.overlayService.hide(this.viewerTocOverlayRef);
    // this.overlayService.hide(this.markdownHostOverlayRef);
  }

  ngOnDestroy(): void {

    this.pageRestore.stopScrollTracking(
      this.hostContainerRef.nativeElement
    );

    this.rendererService.dispose();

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

    if (
      !this.hostRef ||
      !this.hostContainerRef ||
      !this.viewerTocRef
    ) return;


    this.loadAndRender(
      pageId,
      this.hostRef.nativeElement,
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

    if (
      !this.hostRef ||
      !this.hostContainerRef ||
      !this.viewerTocRef
    ) return;


    this.loadAndRender(
      pageId,
      this.hostRef.nativeElement,
    );

  }


  private reactToTOCAutoExpand() {

    const active = this.$activeHeading();
    const tree = this.$tocTree();

    if (!tree.length) return;

    if (!active) {
      // First load → expand everything
      tree.forEach(n => n.collapsed = false);
      return;
    }

    this.rendererService.updateTocCollapseState(tree, active);

  }

  /**
   * Load markdwon file, generate html and,
   * inject the html into the markdwon host
   * @param pageId
   * @param host
   */
  private loadAndRender(pageId: string, host: HTMLElement) {

    // // overlay on
    // this.overlayService.show(this.viewerTocOverlayRef);
    // this.overlayService.show(this.markdownHostOverlayRef);

    this.lifeCycleService.executeLifecycle(pageId, host).
      then(rendererState => {

        // console.log(
        //   `[UldeViewer]`,
        //   `\n\teffect()`,
        //   `\n\trendererState=`, rendererState
        // );

        const executionContext = rendererState?.executionContext;

        if (
          !rendererState ||
          !executionContext
        ) {
          // to be coded for error handling
          return;
        }

        this.$currentRendererState.set(rendererState);

        // overlay on
        this.overlayService.show(this.viewerTocOverlayRef);
        this.overlayService.show(this.markdownHostOverlayRef);

        // scrollspy setting through intersetionobserver
        this.scrollSpy.disconnect();
        this.scrollSpy.observe(
          this.hostContainerRef.nativeElement,
          executionContext
        );

        this.scrollTracking(
          this.hostContainerRef.nativeElement,
          executionContext,
        );

        //setting intrapage link to hight linked anchor
        this.navigationRuntimeService.bind(
          // this.hostContainerRef.nativeElement,
          this.hostRef.nativeElement,
          this.$interpageLinkPageId
        );

        // restore scrolltop of page
        this.pageRestore.restorePagelPosition(host, pageId);

        // set TOC
        const toc = executionContext.artifacts.toc;
        this.$toc.set(toc);

        // Toc layout rezizer setting
        this.$tocResizeRef.set(this.viewerTocRef);

        console.log(
          `Log: [UldeViewer] effect()`,
          `\n\t🔥 executeLifecyclePipeline() Finished`
        );


        // overlay off
        this.overlayService.hide(this.viewerTocOverlayRef);
        this.overlayService.hide(this.markdownHostOverlayRef);

      });
  }


  /**
   * set scroll tracking
   * @param ctx
   * @param host
   */
  private scrollTracking(
    hostContainer: HTMLElement,
    ctx: ULDEExecutionContext,
  ) {

    // console.log(`Log: [UldeViewer] scrollTracking() beging`);

    const pageId =
      ctx.page.pageId;

    // restore page position
    this.pageRestore.
      restorePagelPosition(
        hostContainer,
        pageId
      );

    this.pageRestore.
      stopScrollTracking(
        hostContainer
      );


    this.pageRestore.
      startScrollTracking(
        hostContainer,
        pageId,
        this.$tocTree()
      );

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

    this.scrollSpy.scrollTo(host, slug, this.$tocTree());

  }


  // Theme toggle
  async onToggleTheme(theme: ThemeName): Promise<void> {
    this.themeService.toggleTheme(theme);

    const currentRedererState =
      this.$currentRendererState();
    if (!currentRedererState) return;
    this.rendererService.setState(currentRedererState);

  }


}
