// src/ulde/viewer/ulde-viewer.ts

/**
 * Ownership
 *
 *
 */

import { OnInit, AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, effect, input, output, signal, computed, OutputRefSubscription } from '@angular/core';
// import { Subscription } from 'rxjs';
import { NgTemplateOutlet, } from '@angular/common';

import { ULDEDevtools, ULDEDevtoolsService } from '@ulde/devtools';
import type { ULDERendererState } from '@ulde/types/renderer';
import { UldeNavigationRuntimeService, ULDERendererService, UldePageRestorationService, UldeScrollspyService } from '@ulde/viewer/services';
import { ULDEAstNode, ULDEDevtoolsSnapshot, ULDETocEntry } from '@ulde/types';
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
  OnInit,
  AfterViewInit,
  OnDestroy {

  // Viewer Container
  @ViewChild('uldeViewerContainer', { static: false })
  viewerContainerRef!: ElementRef<HTMLElement>;

  // Aside - TOC
  @ViewChild('viewerToc', { static: false })
  viewerTocRef!: ElementRef<HTMLElement>;
  @ViewChild('viewerTocOverlay', { static: false })
  viewerTocOverlayRef?: ElementRef<HTMLElement>;

  // Main - Markdown
  @ViewChild('markdownHostContainer', { static: false })
  hostContainerRef!: ElementRef<HTMLElement>;
  @ViewChild('markdownHostOverlay', { static: false })
  markdownHostOverlayRef?: ElementRef<HTMLElement>;
  @ViewChild('markdownHost', { static: false })
  hostRef!: ElementRef<HTMLElement>;

  $inputPageId = input<string | null>(null);

  $currentRendererState = signal<ULDERendererState | null>(null);

  $interpageLinkPageId = signal<string | null>(null);

  $currentPageId = signal<string | null>(null);

  $ready = output<void>();
  $error = output<Error>();
  $rendererStateChange = output<ULDERendererState>();

  $prevPageId = signal<string | null>(null);


  //TOC
  $tocResizeRef =
    signal<ElementRef<HTMLElement> | undefined>(undefined);

  $toc = signal<ULDETocNode[]>([]);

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
    private devtoolsService: ULDEDevtoolsService,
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
        `[UldeViewer]`,
        `\n\teffect()`,
        `\n\tdebug count=`, this.debugCounter
      );

      if (this.debugCounter > 20) {
        debugger;
        throw new Error('Loop detected');
      }
      /** debug */

      const pageId = this.$inputPageId();
      if (!pageId) return;

      this.$currentPageId.set(pageId);

      if (!isBrowser()) return;


      if (
        !this.hostRef ||
        !this.hostContainerRef ||
        !this.viewerTocRef
      ) return;

      console.log(
        `Log: [UldeViewer] effect()`,
        `\n\t🔥1 inputPageId Begin`
      );

      this.executeLifecyclePipeline(
        pageId,
        this.hostRef.nativeElement,

      );

    });

    // react interpageLink
    effect(() => {

      const pageId = this.$interpageLinkPageId();
      if (!pageId) return;

      this.$currentPageId.set(pageId);

      if (!isBrowser()) return;


      if (
        !this.hostRef ||
        !this.hostContainerRef ||
        !this.viewerTocRef
      ) return;

      console.log(
        `Log: [UldeViewer] effect()`,
        `\n\t🔥2 interpageLink Begin`
      );

      this.executeLifecyclePipeline(
        pageId,
        this.hostRef.nativeElement,

      );

    });

    // VS Code auto-expand behavior
    effect(() => {
      const active = this.$activeHeading();
      const tree = this.$tocTree();

      if (!tree.length) return;

      if (!active) {
        // First load → expand everything
        tree.forEach(n => n.collapsed = false);
        return;
      }

      this.rendererService.updateTocCollapseState(tree, active);

    });

  }


  ngOnInit(): void { }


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


    // overlay off
    this.overlayService.hide(this.viewerTocRef);
    this.overlayService.hide(this.markdownHostOverlayRef);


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

  // generate ULDERendererState Object
  private executeLifecyclePipeline(pageId: string, host: HTMLElement) {

    this.lifeCycleService.executeLifecyclePipeline(pageId, host).then(rendererState => {

      // console.log(
      //   `[UldeViewer]`,
      //   `\n\teffect()`,
      //   `\n\trendererState=`, rendererState
      // );

      const executionContext = rendererState?.executionContext;


      if (
        !rendererState ||
        !executionContext
      ) return;

      this.$currentRendererState.set(rendererState);

      // set TOC
      const toc = executionContext.artifacts.toc;
      this.$toc.set(toc);

      // Toc layout rezizer setting
      this.$tocResizeRef.set(this.viewerTocRef);

      this.$prevPageId.set(
        this.pageRestore.getPrevPageId()
      );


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


      console.log(
        `Log: [UldeViewer] effect()`,
        `\n\t🔥 executeLifecyclePipeline() Finished`
      );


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

    const newPageId = this.$prevPageId();// prevPageId becomes newPageId
    if (!newPageId) return;

    this.pageRestore.swapPage(newPageId);

    this.$interpageLinkPageId.set(newPageId);

  }

  indexPage(): void {

    const indexPageId = 'docs/index'

    this.pageRestore.swapPage(indexPageId);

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
