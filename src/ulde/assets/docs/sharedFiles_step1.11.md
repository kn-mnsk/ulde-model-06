# 1. // src/ulde/types/context/ulde-context.types.ts
```ts
// src/ulde/types/context/ulde-context.types.ts

// import { ULDEDiagnostic, ULDEDiagnosticLevel } from '@ulde/types/diagnostics';
import type{ ULDEDiagnostic, ULDEDiagnosticLevel } from '../diagnostics/ulde-diagnostics.types';

import type{ ULDEFrame } from "../frame/ulde-frame.types";
import type{ ULDELifecyclePhase } from '../lifecycle/ulde-lifecycle.types';
// import { ULDEPluginKind } from '@ulde/types/plugin';
import type{ ULDEPluginKind } from '../plugin/ulde-plugin.types';
import type Token from 'markdown-it/lib/token.mjs';

// ---------------------------------------------------------
// ULDE Context Objects
// ---------------------------------------------------------


// export interface ULDEAstNode {
//   type: string;
//   children?: ULDEAstNodeBase[];
//   value?: string;
//   depth?: number;
//   lang?: string;
//   meta?: Record<string, any>;
// }

export interface ULDEAstNodeBase {
  children?: ULDEAstNode[];
  // children?: ULDEAstNodeBase[];

  extensions?: Record<string, unknown>;
}

export interface ULDEPageSource {
  raw: string;
  tokens: Token[];
}

/**
 * role: input - contains only source document information
 * rule: represent the document before execution
 * plugins may read, or should rarely mutate it
 */
export interface ULDEPageContext {
  pageId: string;

  bookId: string;
  resourceId: string;

  /**
  * Original document source.
  * Must never be mutated by render plugins.
  */
  source: ULDEPageSource;

  /**
  * Page-level metadata.
  *
  * Examples:
  * - title
  * - description
  * - tags
  * - breadcrumbs
  * - navigation
  */
  meta: Record<string, unknown>;
}

export interface ULDERenderContext {
  pageId: string;

  /**
  * Final AST after all render plugins.
  */
  ast: ULDEAstNode[];

  /**
  * Final generated HTML.
  */
  html: string;

  /**
  * Layout identifier.
  */
  layout?: ULDELayout;
  // layout?: string;

  // /**
  // * @deprecated
  // * Use executionContext.artifacts instead.
  // */
  // artifacts?: ULDEArtifacts;
}

/** runtime truth
 * role: current execution - contains everything necessary for a single lifecycle run
 * rule: one execution, one document and one lifecycle
 * lifetime: created -> executed -> disposed
 */
export interface ULDEExecutionContext {
  lifecyclePhase: ULDELifecyclePhase;
  page: ULDEPageContext;
  render?: ULDERenderContext;
  artifacts: ULDEArtifacts;
}

export interface ULDETocEntry {
  id: string;
  text: string;
  depth: number;
}

export interface ULDEAnchorEntry {
  id: string;
  text: string;
  depth: number;
}

export interface ULDESectionInfo {
  id: string;
  depth: number;
  title: string;
}

// navigation artifact
export interface ULDEInternalLinkInfo {

  /**
   * Example:
   * #pageId:docs/angular-readme
   */
  href: string;

  title?: string;
}

// external resource artifact
export interface ULDEExternalLinkInfo {

  /**
   * Visible label.
   */
  text: string;

  /**
   * External URL.
   */
  href: string;

  title?: string;

  target?: string;

  rel?: string;
}

export interface ULDECodeBlockInfo {
  language?: string;
  content: string;
}

/** runtime outputs
 * role: execution outputs which are just results produced during execution, not analytics, not history
 * rule: everything produced by plugins belongs here, including diagnostics that are outputs, and frame that represents the result of the execution
 */
export interface ULDEArtifacts {
  // Navigation
  // toc: ULDETocEntry[];
  toc: ULDETocNode[];
  anchors: ULDEAnchorEntry[];
  sections: ULDESectionInfo[];

  // links
  internalLinks: ULDEInternalLinkInfo[];
  externalLinks: ULDEExternalLinkInfo[];

  // Content
  codeBlocks: ULDECodeBlockInfo[];

  // Diagnostics
  diagnostics: ULDEDiagnostic[];

  // navigation
  navigation?: ULDENavigationArtifact;

  // Runtime
  frame?: ULDEFrame;

  // Plugin Extension Area
  pluginData: Record<string, unknown>;

};



export interface ULDENavigationArtifact {

  pageId: string;

  scrollPosition: number;

  activeSectionId?: string;

  activeAnchorId?: string;
}

export interface ULDELayout {
  id: string;
  type:
  | 'book'
  | 'sidebar'
  | 'article'
  | 'api'
  | 'landing';
  responsive?: boolean;
  version?: string;
}

// Block Nodes
export interface ULDEHeadingNode extends ULDEAstNodeBase {
  type: 'heading';
  depth: number;
}

export interface ULDEParagraphNode extends ULDEAstNodeBase {
  type: 'paragraph';
}

export interface ULDEBlockquoteNode extends ULDEAstNodeBase {
  type: 'blockquote';
}

export interface ULDEListNode extends ULDEAstNodeBase {
  type: 'list';
  ordered: boolean;
  // meta: {
  //   ordered: boolean;
  // };
}

export interface ULDEListItemNode extends ULDEAstNodeBase {
  type: 'listItem';
}

export interface ULDETableNode extends ULDEAstNodeBase {
  type: 'table';
}

export interface ULDETableHeadNode extends ULDEAstNodeBase {
  type: 'tableHead';
}

export interface ULDETableBodyNode extends ULDEAstNodeBase {
  type: 'tableBody';
}

export interface ULDETableRowNode extends ULDEAstNodeBase {
  type: 'tableRow';
}

export interface ULDETableCellNode extends ULDEAstNodeBase {
  type: 'tableCell';
}

export interface ULDEThematicBreakNode extends ULDEAstNodeBase {
  type: 'thematicBreak';
}

// Inline Nodes
export interface ULDETextNode extends ULDEAstNodeBase {
  type: 'text';
  value: string;
}

export interface ULDEEmphasisNode extends ULDEAstNodeBase {
  type: 'emphasis';
}

export interface ULDEStrongNode extends ULDEAstNodeBase {
  type: 'strong';
}

export interface ULDEInlineCodeNode extends ULDEAstNodeBase {
  type: 'inlineCode';
  value: string;
}

export interface ULDEBreakNode extends ULDEAstNodeBase {
  type: 'break';
}

// ULE documentation navigation

export interface ULDELinkNodeBase
  extends ULDEAstNodeBase {
  /**
 * Example:
 * #pageId:docs/angular-readme, or
 * https://github.com/angular/angular-cli
 */
  href: string;
  /**
   * Optional metadata.
   */
  title?: string;
}

/** intra-page navigation
 * replacement of ULDEInternalLinkNode
 */
export interface ULDEIntraPageLinkNode
  extends ULDELinkNodeBase {
  type: 'intraPageLink';
}

/**
 * maybe for future
 */
export interface ULDEInterPageLinkNode
  extends ULDELinkNodeBase {
  type: 'interPageLink';
}

// /**
//  * renamed as ULDEItraPageLinkNode
//  * @deprecated
//  */
// export interface ULDEInternalLinkNode
//   extends ULDELinkNodeBase {
//   type: 'internalLink';
// }

// export type ULDEInternalLinkNode =
//   | ULDEIntraPageLinkNode
//   | ULDEInterPageLinkNode;

// web navigation
export interface ULDEExternalLinkNode
  extends ULDELinkNodeBase {

  type: 'externalLink';

}

export interface ULDEImageNode extends ULDEAstNodeBase {
  type: 'image';
  src: string;
  alt?: string;
  title?: string;
}

// Structural Nodes
export interface ULDERootNode extends ULDEAstNodeBase {
  type: 'root';
}

export interface ULDESectionNode extends ULDEAstNodeBase {
  type: 'section';
  id?: string;
  depth?: number;
}

export interface ULDEFrontmatterNode extends ULDEAstNodeBase {
  type: 'frontmatter';
  meta: Record<string, unknown>;
}

// Code & Media Nodes
export interface ULDECodeNode extends ULDEAstNodeBase {
  type: 'code';
  lang?: string;
  value: string;
}

export interface ULDEFenceNode extends ULDEAstNodeBase {
  type: 'fence';
  lang?: string;
  value: string;
}

export interface ULDEMathNode extends ULDEAstNodeBase {
  type: 'math';
  value: string;
}

export interface ULDEInlineMathNode extends ULDEAstNodeBase {
  type: 'inlineMath';
  value: string;
}

// ULDE Custom Nodes
export interface ULDEUldeBlockNode extends ULDEAstNodeBase {
  type: 'uldeBlock';
  name: string;
  options?: Record<string, unknown>;
  // meta: {
  //   name: string;
  //   options?: Record<string, any>;
  // };
}

export interface ULDEAdmonitionNode extends ULDEAstNodeBase {
  type: 'admonition';
  kind:
  | 'info'
  | 'warning'
  | 'danger'
  | 'success';
  title?: string;
  // meta: {
  //   kind: 'info' | 'warning' | 'danger' | 'success';
  //   title?: string;
  // };
}

export interface ULDEDemoNode extends ULDEAstNodeBase {
  type: 'demo';
  id: string;
  code: string;
  language?: string;
  // meta: {
  //   id: string;
  //   code: string;
  //   lang?: string;
  // };
}

export interface ULDEComponentNode extends ULDEAstNodeBase {
  type: 'component';
  name: string;
  properties?: Record<string, unknown>;
  // meta: {
  //   name: string;
  //   props?: Record<string, any>;
  // };
}

export interface ULDETocNode extends ULDEAstNodeBase {
  type: 'toc';
  entry: ULDETocEntry;
  collapsed?: boolean;
}

export interface ULDEAnchorNode extends ULDEAstNodeBase {
  type: 'anchor';
  id: string;
  // meta: {
  //   id: string;
  // };
}

// Meta Nodes
export interface ULDEPositionNode extends ULDEAstNodeBase {
  type: 'position';
  start: { line: number; column: number };
  end: { line: number; column: number };
  // meta: {
  //   start: { line: number; column: number };
  //   end: { line: number; column: number };
  // };
}

export interface ULDEMetaNode extends ULDEAstNodeBase {
  type: 'meta';
  meta: Record<string, any>;
}

export interface ULDEDiagnosticNode extends ULDEAstNodeBase {
  type: 'diagnostic';
  level: ULDEDiagnosticLevel;
  message: string;
  code?: string;
  pluginName?: string;
  pluginKind?: ULDEPluginKind;
  lifecyclePhase?: ULDELifecyclePhase;
  // meta: {
  //   level: ULDEDiagnosticLevel;
  //   message: string;
  //   code?: string;
  //   lifecyclePhase?: ULDELifecyclePhase;
  //   pluginName?: string;
  //   pluginKind?: ULDEPluginKind;
  // };
}

// Full ULDE AST Node Type Union
export type ULDEAstNode =
  | ULDEHeadingNode
  | ULDEParagraphNode
  | ULDEBlockquoteNode
  | ULDEListNode
  | ULDEListItemNode
  | ULDETableNode
  | ULDETableHeadNode
  | ULDETableBodyNode
  | ULDETableRowNode
  | ULDETableCellNode
  | ULDEThematicBreakNode
  | ULDETextNode
  | ULDEEmphasisNode
  | ULDEStrongNode
  | ULDEInlineCodeNode
  | ULDEBreakNode
  | ULDEInterPageLinkNode
  | ULDEIntraPageLinkNode
  | ULDEExternalLinkNode
  | ULDEImageNode
  | ULDERootNode
  | ULDESectionNode
  | ULDEFrontmatterNode
  | ULDECodeNode
  | ULDEFenceNode
  | ULDEMathNode
  | ULDEInlineMathNode
  | ULDEUldeBlockNode
  | ULDEAdmonitionNode
  | ULDEDemoNode
  | ULDEComponentNode
  | ULDETocNode
  | ULDEAnchorNode
  | ULDEPositionNode
  | ULDEMetaNode
  | ULDEDiagnosticNode;

```

# 2. // src/ulde/viewer/ulde-viewer.ts

```ts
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

```

# 3. // src/ulde/viewer/services/ulde-renderer.service.ts

```ts
// src/ulde/viewer/services/ulde-renderer.service.ts

/**
 * Ownership should be
 *
1. render HTML
2. update DOM
3. emit event
 */

import {
  Injectable,
  WritableSignal
} from '@angular/core';

import {
  UldeNavigationRuntimeService
} from './ulde-navigation-runtime.service';
import {
  UldeScrollspyService
} from './ulde-scrollspy.service';
import {
  UldePageRestorationService
} from './ulde-page-restoration.service';


import {
  ULDELifecycleService
} from '../../core/ulde-lifecycle.service';

import type { ULDETocNode } from '../..//types/context';

import type {
  ULDERendererState
} from '../../types/renderer';
import { ULDEDocumentRequest } from '../../resources/resolvers/ulde-document-resolver.types';


@Injectable({ providedIn: 'root' })
export class ULDERendererService {

  constructor(
    private navigationRuntimeService: UldeNavigationRuntimeService,
    private scrollSpy: UldeScrollspyService,
    public pageRestore: UldePageRestorationService,
    private lifeCycleService: ULDELifecycleService,
  ) { }


  /**
   * Load markdwon file, generate html and,
   * inject the html into the markdwon host
   * @param pageId
   * @param host
   */
  async loadAndRender(
    pageId: string,
    hostContainer: HTMLElement,
    host: HTMLElement,
    $currRendererState: WritableSignal<ULDERendererState | null>,
    $interpageId: WritableSignal<string | null>,
    $graphId: WritableSignal<string | null>,
    $mermaidId: WritableSignal<string | null>,
    $imageId: WritableSignal<string | null>,
    $toc: WritableSignal<ULDETocNode[] | null>,
    debugMsg?: string,
    // ): Promise<void | undefined> {
  ): Promise<void> {

    /**
     *  Note 1: One remaining consideration is that exceptions from executeLifecycle() now propagate to the caller. We should eventually ensure that the viewer hides its overlays in a finally block, even if rendering fails.
     * Note 2: One small caution => the proposed legacy adapter uses a flat-registry check and then scans the book-aware registry. This is acceptable for the current migration, but we should replace it with a generated compatibility index before supporting duplicate aliases across books.
     */

    const rendererState = await this.lifeCycleService.executeLifecycle(
      pageId,
      host,
    );

    // console.log(
    //   `[loadAndRender]`,
    //   `\n\tloadAndRender()`,
    //   `\n\trendererState=`, rendererState,
    //   `\n\tmarkdown host=`, host,

    // );

    const executionContext = rendererState?.executionContext;

    if (
      !rendererState ||
      !executionContext
    ) {
      console.log(
        `[ULDERrenderService] undefined`,
        `\n\tdebugMsg sent from loadAndRender()=\n\t`, debugMsg
      );
      // to be coded for error handling
      return undefined;
    }

    $currRendererState.set(rendererState);

    // scrollspy setting through intersetionobserver
    this.scrollSpy.disconnect();
    this.scrollSpy.observe(
      hostContainer,
      executionContext
    );

    //setting link events
    this.navigationRuntimeService.bind(
      host,
      $interpageId,
      $graphId,
      $mermaidId,
      $imageId,
    );

    // scroll tracking
    this.scrollSpy.scrollTracking(
      pageId,
      hostContainer,
    );

    // restore scrolltop of page
    this.pageRestore.restorePagelPosition(
      host,
      pageId);

    // set TOC
    $toc.set(executionContext.artifacts.toc);

    if (debugMsg) {
      // const endtime = new Intl.DateTimeFormat('ja-Jp', {
      //   dateStyle: "short",
      //   timeStyle: "long",
      //   timeZone: "Japan",
      // }).format(
      //   Date.now()
      // );
      const endtime = (new Date()).toISOString();
      const msg = debugMsg + `\n\tend time=${endtime}`;
      console.log(msg);
    }

  }

  // VS Code auto-expand logic
  updateTocCollapseState(
    tree: ULDETocNode[],
    activeSlug: string | null
  ): void {

    const visit = (node: ULDETocNode): boolean => {

      const isSelfActive = node.entry.id === activeSlug;

      const children = node.children as ULDETocNode[] ?? [];
      const hasActiveDesc = children.some(child => visit(child)) ?? false;

      node.collapsed = !(isSelfActive || hasActiveDesc);

      return isSelfActive || hasActiveDesc;
    };

    tree.forEach(root => visit(root));
  }

}

```

# 5. // src/ulde/viewer/services/ulde-navigation-runtime.service

```ts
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
```

# 6. // src/ulde/core/ulde-lifecycle.service.ts

```ts
// src/ulde/core/ulde-lifecycle.service.ts

import { Injectable } from '@angular/core';

import { ULDEPluginRegistryService } from './ulde-plugin-registry.service';
import { ULDERuntimeService } from './ulde-runtime.service';



import { ULDEExecutionContext, ULDEPageContext } from '@ulde/types/context';
import { ULDELifecyclePhase } from '@ulde/types/lifecycle';
import { ULDEDevtoolsService } from '../devtools/ulde-devtools.service';

import { ContentEngineService } from '../engine/ulde-content.engine.service';
import { ULDERenderContextBuilderService } from '../engine/ulde-render-context-builder.engine.service';

import { ULDERendererState } from '../types/renderer/ulde-renderer.types';
import type { ULDEDocumentRequest } from '../resources/resolvers/ulde-document-resolver.types';

import { ULDEDocumentResolver } from
  '../resources/resolvers/ulde-document-resolver';

import { DOC_REGISTRY } from
  '../assets/registries/docs/docs.registry';

import { BOOK_DOC_REGISTRY } from
  '../assets/registries/docs/book-docs.registry';

@Injectable({ providedIn: 'root' })
export class ULDELifecycleService {

  private readonly documentResolver =
    new ULDEDocumentResolver();

  constructor(
    private devtoolsService: ULDEDevtoolsService,
    private pluginRegistry: ULDEPluginRegistryService,
    private runtime: ULDERuntimeService,
    private renderContextBuilder: ULDERenderContextBuilderService,
    private contentEngine: ContentEngineService,
  ) { }

  /**
   *
   * @param request
   * @returns
   */
  private async buildPageContext(
    request: ULDEDocumentRequest
  ): Promise<ULDEPageContext | undefined> {

    const result = this.resolveDocumentRequest(request);

    if (!result.success) {
      console.error(
        '[ULDELifecycleService] Document resolution failed:',
        result.reason
      );

      return undefined;
    }

    const resource = result.resource;

    const markdown =
      await this.contentEngine.loadPageByPath(
        resource.filePath
      );

    if (markdown === undefined) {
      return undefined;
    }

    const pageId =
      request.kind === 'legacy'
        ? request.pageId
        : resource.alias;

    return {
      pageId,
      bookId: resource.bookId,
      resourceId: resource.resourceId,

      source: {
        raw: markdown,
        tokens: [],
      },

      meta: {},
    };
  }


  /**
   *
   * @param pageId
   * @returns
   * @depricated
   */
  // private async buildPageContext(
  //   pageId: string
  // ): Promise<ULDEPageContext | undefined> {

  //   // load markdown file
  //   const markdown =
  //     await this.contentEngine.loadPage(pageId);
  //   // await this.contentEngine.load(pageId);

  //   if (!markdown) {
  //     console.log(`[ULDELifeCycleService] markdown undefined`);
  //     return undefined;
  //   }

  //   return {
  //     pageId: pageId,
  //     source: {
  //       raw: markdown,
  //       tokens: [],
  //     },
  //     meta: {},
  //   };
  // }


  /**
   * Wrap lifecycle phase start/end with devtoolsService timing.
   */
  private async runPluginByLifecyclePhase(
    lifecyclePhase: ULDELifecyclePhase,
    executionCtx: ULDEExecutionContext
  ) {

    this.devtoolsService.startPhase(lifecyclePhase);

    try {

      await this.pluginRegistry.runPhase(executionCtx);

      this.devtoolsService.endPhase(lifecyclePhase);
    } catch (err) {

      this.devtoolsService.addDiagnostic({
        level: 'error',
        message: `Error in phase "${lifecyclePhase}": ${String(err)}`,
        lifecyclePhase,
      });
      // console.log(`Log: [ULDELifecycleServic - runPluginByLifecyclePhase]\nmessage=`, `Error in phase "${lifecyclePhase}": ${String(err)}`);
    }

  }


  /**
   * Full lifecycle execution for a page
   * @param pageId
   * @param host
   * @param areAllPluginsCompletedSignal
   * @returns
   */
  async executeLifecycle(
    // pageId: string,
    request: string | ULDEDocumentRequest,
    host: HTMLElement,
  ): Promise<ULDERendererState | undefined> {

    // Normalize the request
    const documentRequest: ULDEDocumentRequest =
      typeof request === 'string'
        ? {
          kind: 'legacy',
          pageId: request,
        }
        : request;

    // if (documentRequest.kind !== 'legacy') {
    //   console.warn(
    //     '[ULDELifecycleService] Book-aware requests are not yet supported.'
    //   );

    //   return undefined;
    // }

    // const pageId = documentRequest.pageId;

    // // Build ULDEPageContext Object
    // const pageContext = await this.buildPageContext(pageId);


    const pageContext =
      await this.buildPageContext(documentRequest);

    if (!pageContext) {
      return undefined;
    }

    console.log(`[UldeLifeCycleService] executeLifecycle() pageContext`,
      `\n\t pageId=`, pageContext.pageId,
      `\n\t bookId=`, pageContext.bookId,
      `\n\t resourceId=`, pageContext.resourceId,
    );


    if (pageContext === undefined) {
      return undefined;
    }

    // ULDEExecuinContext initial object
    const executionContext: ULDEExecutionContext = {
      lifecyclePhase: 'init',
      page: pageContext,
      artifacts: {
        internalLinks: [],
        externalLinks: [],
        toc: [],
        anchors: [],
        sections: [],
        codeBlocks: [],
        diagnostics: [],
        navigation: {
          pageId: pageContext.pageId,
          scrollPosition: 0
        },
        pluginData: {}
      },
    }

    // INIT-Phase Plugin
    executionContext.lifecyclePhase = 'init';
    await this.runPluginByLifecyclePhase('init', executionContext);

    // LOAD(content + navigation plugins)-Phase Plugin
    executionContext.lifecyclePhase = 'load';
    await this.runPluginByLifecyclePhase('load', executionContext);

    // GENERATE markdown-it tokens for the next step
    executionContext.page.source.tokens = await this.contentEngine.transform(executionContext.page.source.raw);

    // console.log(
    //   `Log: [ULDELifecycleService]`,
    //   `\n\texecuteLifecyclePipeline()`,
    //   `\n\tgenerated markdown-it tokens=\n\t`,
    //   executionContext.page.source.tokens
    // );

    // RENDER-Phase Plugin
    // 1. Build initial AST
    const initialAst = this.renderContextBuilder.buildInitialAst(executionContext);

    // ULDERendererContext Object
    executionContext.render = {
      pageId: pageContext.pageId,
      ast: initialAst,
      html: '',
      layout: undefined
    };

    // console.log(
    //   `Log: [ULDELifecycleService]`,
    //   `\n\tinitialAst=\n\t`,
    //   initialAst
    // );

    // 2. Run render phase plugins on AST
    executionContext.lifecyclePhase = 'render';
    await this.runPluginByLifecyclePhase('render', executionContext);
    // console.log(
    // `Log: [ULDELifecycleService]`,
    // `\n\trendercontex(after run render phase plugins on AST)=\n\t
    // `, executionContext.render
    // );

    // 3. Build final context (sections + diagnostics + HTML)
    this.renderContextBuilder.buildFinalContext(executionContext);
    // console.log(
    // `Log: [ULDELifecycleService]`,
    // `\n\trendercontex (after buildFinalContext())=\n\t`,
    // executionContext.render.html
    // );

    // generate host DOM here for later lifecycle phases
    const html = executionContext.render.html;
    host.innerHTML = html ?? `<p>HTML undefined</p>`;
    // console.log(
    // `Log: [ULDELifecycleService]`,
    // `\n\thost DOM=\n\t`,
    // host
    // );

    // HYDRATE (interactive plugins)
    executionContext.lifecyclePhase = 'hydrate';
    await this.runPluginByLifecyclePhase('hydrate', executionContext);

    // AFTER RENDER (ULDE system plugins)
    executionContext.lifecyclePhase = 'afterRender';
    await this.runPluginByLifecyclePhase('afterRender', executionContext);

    // Cleanup
    await this.pluginRegistry.destroyAll();
    this.runtime.finalizeFrameAndAnalyze();

    // finally add disgnostics caught by UldeDevtoolsService.addDiagnostics
    const diagnostics = this.devtoolsService.$diagnostics();
    executionContext.artifacts.diagnostics.push(...diagnostics);

    // console.log(
    // `Log: [ULDELifecycleService]`,
    // `\n\tfinal rendercontext=\n\t`,
    // executionContext.render
    // );

    // Generate ULDEDevtoolsSpapshot Object
    const devtoolsSnapshot = this.devtoolsService.$generateDevtoolsSnapshot(executionContext)();

    // Buld ULDERndererState Object
    const rendererState: ULDERendererState = {
      executionContext: executionContext,
      devtoolsSnapshot: devtoolsSnapshot
    };

    return rendererState;

  }



  private resolveDocumentRequest(
    request: ULDEDocumentRequest
  ) {
    if (request.kind === 'reference') {
      return this.documentResolver.resolve(
        request.reference,
        request.currentBookId
      );
    }

    const legacyResource = DOC_REGISTRY[request.pageId];

    if (!legacyResource) {
      return {
        success: false as const,
        reason: 'ALIAS_NOT_FOUND' as const,
      };
    }

    // Temporary compatibility lookup.
    const alias =
      request.pageId === 'index'
        ? 'personal-notes.index'
        : request.pageId;

    // Existing aliases are currently globally unique.
    // Find their owning book.
    for (const bookId of Object.keys(BOOK_DOC_REGISTRY)) {
      const resource = BOOK_DOC_REGISTRY[bookId][alias];

      if (resource) {
        return {
          success: true as const,
          resource,
        };
      }
    }

    return {
      success: false as const,
      reason: 'RESOURCE_NOT_FOUND' as const,
    };
  }

}


```

# 7. // src/ulde/devtools/ulde-devtools.service.ts

```ts
import { computed, Injectable, signal, Signal } from '@angular/core';

import type { ULDEExecutionContext } from '../types/context';
import type { ULDEPluginKind } from '../types/plugin/ulde-plugin.types';
import type {
  ULDEDevtoolsSnapshot,
  ULDEHeatmapCell,
  ULDEPluginStatistics,
  ULDETimelinePoint,
  ULDETrendSnapshot
} from '../types/devtools/ulde-devtools.types';
import type { ULDEDiagnostic } from '../types/diagnostics/ulde-diagnostics.types';
import type { ULDEFrame } from '../types/frame/ulde-frame.types';
import type {
  ULDELifecyclePhase,
  ULDELifecyclePhaseTiming
} from '../types/lifecycle/ulde-lifecycle.types';
import type { ULDEPluginTiming } from '../types/timing/ulde-timing.types';

@Injectable({ providedIn: 'root' })
export class ULDEDevtoolsService {

  // devtools visibility + controls
  $visible = signal(true);
  $pinned = signal(false);
  $opacity = signal(1);

  // Lifecycle state
  $lifecyclePhaseTimings = signal<ULDELifecyclePhaseTiming[]>([]);
  $currentLifecyclePhaseTiming = signal<ULDELifecyclePhaseTiming | null>(null);

  // Plugin timings
  $pluginTimings = signal<ULDEPluginTiming[]>([]);

  // Frames
  $frameHistory = signal<ULDEFrame[]>([]);
  $currentFrame = signal<ULDEFrame | undefined>(undefined);
  // Diagnostics
  $diagnostics = signal<ULDEDiagnostic[]>([]);

  // Analytics
  $timeline = signal<ULDETimelinePoint[]>([]);
  $heatMap = signal<ULDEHeatmapCell[]>([]);

  // Thresholds (tweakable)
  thresholds = {
    phaseWarn: 8,
    phaseError: 16,
  };

  // signal to update computed signal
  // Derived: sparkline points
  $sparklinePoints = computed(() => {
    const history = this.$frameHistory();
    let points: string;

    if (!history.length) {
      points = ''
    } else {
      points = history
        .map((f, i) => {
          const total = f.lifecyclePhaseTimings.reduce((a, p) => a + p.duration, 0);
          return `${i * 10},${40 - Math.min(total, 40)}`;
        })
        .join(' ');
    }

    console.log(`Log: [ULDEDevtoolsService] sparklinePoints`, points);

    return points;
  });
  // Derived: filtered plugin timings by lifecycle phase
  $filteredPluginTimings = computed(() => {
    const lifecyclePhaseTiming = this.$currentLifecyclePhaseTiming();
    const timings = this.$pluginTimings();

    if (!lifecyclePhaseTiming) return timings;
    return timings.filter(t => t.lifecyclePhase === lifecyclePhaseTiming.lifecyclePhase);
  });

  $pluginStats = computed<ULDEPluginStatistics[]>(() => {
    const timings = this.$pluginTimings();

    // sort by pluginKind, then by pluginName
    const tempResult1 = [...timings].sort((a, b) => {
      const pluginKindResult = safeCompare(a.pluginKind, b.pluginKind);
      if (pluginKindResult !== 0) {
        return pluginKindResult;
      }
      return safeCompare(a.pluginName, b.pluginName);
    }).map(t => { return { key: `${t.pluginKind},${t.pluginName}`, duration: t.duration }; }
    );

    // source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/
    const max: Record<string, number[]> = Object.create(null);
    const statsByKey = tempResult1.reduce((acc: Record<string, ULDEPluginStatistics>, curr) => {

      if (!acc[curr.key]) {
        acc[curr.key] = {
          pluginName: curr.key.split(',')[1],
          pluginKind: curr.key.split(',')[0] as ULDEPluginKind,
          executions: 0,
          averageDuration: 0,
          maxDuration: 0,
          totalDuration: 0
        }
        max[curr.key] = [];
      }

      acc[curr.key].pluginName = acc[curr.key].pluginName;
      acc[curr.key].pluginKind = acc[curr.key].pluginKind;
      max[curr.key].push(curr.duration);
      acc[curr.key].executions = acc[curr.key].executions + 1;
      acc[curr.key].totalDuration = acc[curr.key].totalDuration + curr.duration;
      acc[curr.key].averageDuration = (acc[curr.key].executions !== 0) ? acc[curr.key].totalDuration / acc[curr.key].executions : 0;
      acc[curr.key].maxDuration = Math.max(...max[curr.key]);

      return acc;
    },

      Object.create(null)
    );

    return Object.entries(statsByKey).map(([k, v]) => {
      return v;
    })
  });

  $trendSnashot = computed<ULDETrendSnapshot>(() => {

    const pluginInfo = [...this.$pluginTimings()].filter(t => {
      return t.duration !== 0;
    }
    ).sort((a, b) => {
      return safeCompare(a.pluginName, b.pluginName);
    }).map(t => {
      return { pluginname: t.pluginName, duration: t.duration };
    }).reduce((acc: Record<string, { duration: number; executions: number, averageDuration: number }>, curr) => {

      if (!acc[curr.pluginname]) {
        acc[curr.pluginname] = {
          duration: 0,
          executions: 0,
          averageDuration: 0
        }
      }

      acc[curr.pluginname].duration = acc[curr.pluginname].duration + curr.duration;
      acc[curr.pluginname].executions = acc[curr.pluginname].executions + 1;
      acc[curr.pluginname].averageDuration = acc[curr.pluginname].executions !== 0 ? acc[curr.pluginname].duration / acc[curr.pluginname].executions : 0;

      return acc;
    },
      Object.create(null)
    );

    const { totalDurations, totalExecutions } = Object.entries(pluginInfo).map(([k, v]) => {
      return v;
    }).reduce((acc: { totalDurations: number; totalExecutions: number }, curr) => {
      const totalDurations = acc.totalDurations ?? 0;
      const totalExecutions = acc.totalExecutions ?? 0;

      acc.totalDurations = totalDurations + curr.duration;
      acc.totalExecutions = totalExecutions + curr.executions;

      return acc;
    },
      Object.create(null)
    );

    const averagePluginDuration = totalExecutions !== 0 ? totalDurations / totalExecutions : 0;

    const slowestPlugin = Object.entries(pluginInfo).map(([k, v]) => {
      return { pluginName: k, averageDuration: v.averageDuration };
    }).sort((a, b) => {
      return b.averageDuration - a.averageDuration;
    })[0];

    const frameInfo = [...this.$frameHistory()].map(f => {
      return {
        id: f.id, frameDuration: f.lifecyclePhaseTimings.map(t => t.duration).reduce((acc, curr) => {
          acc = acc + curr;
          return acc;
        })
      };
    }, 0);

    const worstFrameDuration = [...frameInfo].sort((a, b) => {
      return b.frameDuration - a.frameDuration;
    }).flat()[0].frameDuration;

    const { totalFrameDurations, totalFrameExecutions } = [...frameInfo].reduce((acc: { totalFrameDurations: number, totalFrameExecutions: number }, curr) => {
      const totalDurations = acc.totalFrameDurations ?? 0;
      const totalExecutions = acc.totalFrameExecutions ?? 0;

      acc.totalFrameDurations = totalDurations + curr.frameDuration;
      acc.totalFrameExecutions = totalExecutions + 1;
      return acc;
    },
      Object.create(null)
    )

    const averageFrameDuration = totalFrameDurations !== 0 ? totalFrameDurations / totalFrameExecutions : 0;

    return {
      averageFrameDuration: averageFrameDuration,
      worstFrameDuration: worstFrameDuration,
      averagePluginDuration: averagePluginDuration,
      slowestPlugin: slowestPlugin,
      regressionDetected: false // TO BE CLARIFIED: MEANING
    };

  });




  $generateDevtoolsSnapshot(executionContext: ULDEExecutionContext): Signal<ULDEDevtoolsSnapshot> {

    executionContext.artifacts.diagnostics = this.$diagnostics();
    executionContext.artifacts.frame = this.$currentFrame();

    return computed(() => {
      return {
        executionContext: executionContext,
        frameHistory: this.$frameHistory(),
        analytics: {
          timeline: this.$timeline(),
          heatMap: this.$heatMap(),
          trends: this.$trendSnashot(),
          pluginStats: this.$pluginStats(),
        }
      }
    });
  }


  constructor() { }

  // Frame lifecycle
  startPhase(lifecyclePhase: ULDELifecyclePhase) {
    this.$currentLifecyclePhaseTiming.set({
      lifecyclePhase,
      startTime: performance.now(),
      endTime: 0,
      duration: 0,
    });
  }
  endPhase(lifecyclePhase: ULDELifecyclePhase) {
    const phase = this.$currentLifecyclePhaseTiming();
    if (!phase || phase.lifecyclePhase !== lifecyclePhase) return;

    const end = performance.now();
    const duration = end - phase.startTime;

    const updatedPhase: ULDELifecyclePhaseTiming = {
      ...phase,
      endTime: end,
      duration,
    };

    this.$lifecyclePhaseTimings.update(list => [...list, updatedPhase]);
    this.$currentLifecyclePhaseTiming.set(null);
  }
  finalizeFrame() {
    const frame: ULDEFrame = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      lifecyclePhaseTimings: this.$lifecyclePhaseTimings(),
      pluginTimings: this.$pluginTimings()
    };

    this.$frameHistory.update(list => [...list.slice(-50), frame]); // keep last 50 frames

    this.$heatMap.set(this.buildHeatmap());
    this.$timeline.set(this.buildTimeline());
    this.generateWarnings();
    this.$currentFrame.set(frame);

    // reset for next frame
    this.$lifecyclePhaseTimings.set([]);
    // this.$pluginTimings.set([]);
  }

  // Diagnostics
  addDiagnostic(diag: ULDEDiagnostic) {
    this.$diagnostics.update(list => [...list, diag]);
  }
  /**
   * Generate warnings based on patterns in frame history.
   */
  generateWarnings() {
    const frameHistory = this.$frameHistory();
    if (frameHistory.length < 3) return;

    const lastThree = frameHistory.slice(-3);
    const durations = lastThree.map(f =>
      f.lifecyclePhaseTimings.reduce((sum, p) => sum + p.duration, 0)
    );

    const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
    const last = durations[durations.length - 1];

    // Sudden spike detection
    if (last > avg * 1.5) {
      this.addDiagnostic({
        level: 'warn',
        message: `Frame duration spike detected: ${last.toFixed(1)}ms (avg ${avg.toFixed(1)}ms)`
      });
    }

    // Consistent slowdown detection
    if (durations.every(d => d > avg)) {
      this.addDiagnostic({
        level: 'warn',
        message: `Consistent slowdown across last 3 frames`
      });
    }
  }

  // Analytics
  /**
   * Plugin timing recording
   * @param timing
   */
  recordPluginTiming(timing: ULDEPluginTiming) {
    this.$pluginTimings.update(list => [...list, timing]);
  }
  /**
     * Build a timeline of frames with total durations.
     */
  buildTimeline(): ULDETimelinePoint[] {
    return this.$frameHistory().map(frame => {
      const total = frame.lifecyclePhaseTimings.reduce((sum, p) => sum + p.duration, 0);

      return {
        frameId: frame.id,
        timeStamp: frame.timestamp,
        totalDuration: total,
        phases: frame.lifecyclePhaseTimings.map(p => ({
          lifecyclePhase: p.lifecyclePhase,
          duration: p.duration
        }))
      };
    });
  }
  /**
   * Generate a heatmap of plugin performance.
   * Normalizes plugin durations across all frames.
   */
  buildHeatmap(): ULDEHeatmapCell[] {
    const frameHistory = this.$frameHistory();
    const timings = frameHistory.flatMap(f => f.pluginTimings);

    if (!timings.length) return [];

    const max = Math.max(...timings.map(t => t.duration));

    return timings.map(t => ({
      pluginKind: t.pluginKind,
      pluginName: t.pluginName,
      hookName: t.hookName,
      lifecyclePhase: t.lifecyclePhase,
      intensity: t.duration / max // normalized 0–1
    }));
  }

  // UI - control methods
  toggle() {
    this.$visible.update(v => !v);
    console.log(`Log: [UldeDevtoolsService] toggle90 => $visible()=`, this.$visible());
  }
  pin() {
    this.$pinned.update(p => !p);
  }
  setOpacity(value: number) {
    this.$opacity.set(value);
  }

}

// Safe string comparison function
function safeCompare(a: string | null, b: string | null): number {
  const strA = a ?? ""; // Treat null/undefined as empty string
  const strB = b ?? "";
  return strA.localeCompare(strB, undefined, { sensitivity: "base" });
}

```

# 8. // src/ulde/core/ulde-plugin-registry.service.ts

```ts
import { Injectable } from '@angular/core';

// import { ULDEDevtoolsService } from '@ulde/devtools';
import { ULDEDevtoolsService } from '../devtools/ulde-devtools.service';

// import { ULDEPluginInstance, ULDEPluginFactory } from '@ulde/types/plugin';
import {
  ULDEPluginInstance,
  // ULDEPluginFactory
} from '../types/plugin/ulde-plugin.types';

// import { ULDE_PLUGIN_REGISTRY } from '@ulde/plugins/registry';
import { ULDE_PLUGIN_REGISTRY } from '../plugins/registry/ulde-plugin-registry';
import { ULDEExecutionContext } from '../types/context';

@Injectable({ providedIn: 'root' })
export class ULDEPluginRegistryService {

  /**
   * All instantiated plugins (run‑based instances).
   * Legacy plugins are wrapped using ULDEPluginHookAdapter.
   */
  // private instances: ULDEPluginInstance[] = [];

  constructor(private devtoolsService: ULDEDevtoolsService) {

    // this.instantiateAllPlugins();

  }

  /**
  * Instantiate all plugins from the registry using factories.
  */
  // private instantiateAllPlugins() {
  //   this.instances = Object.values(ULDE_PLUGIN_REGISTRY)
  //     .flat()
  //     .map((factory: any) => this.instantiateFromFactory(factory))
  //     .filter(plugin => plugin.enabled !== false);
  // }

  /**
   * Instantiate plugin from factory.
   * Detect legacy plugins (ULDEPlugin) vs new plugins (ULDEPluginInstance).
   */
  // private instantiateFromFactory(factory: ULDEPluginFactory): ULDEPluginInstance {
  //   const raw = factory();

  //   return raw as ULDEPluginInstance;
  // }

  /**
   * Run all plugins assigned to a lifecycle phase.
   */
  async runPhase(executionCtx: ULDEExecutionContext): Promise<void> {

    const phase = executionCtx.lifecyclePhase;
    const factories = ULDE_PLUGIN_REGISTRY[phase] || [];

    for (const factory of factories) {
      const raw: ULDEPluginInstance = factory();

      const plugin = raw as ULDEPluginInstance;

      if (!plugin) continue;

      const start = performance.now();

      try {

        await plugin.run(executionCtx);

      } catch (err) {
        this.devtoolsService.addDiagnostic({
          level: 'error',
          message: `Plugin "${plugin.pluginName}" failed in phase "${phase}": ${String(err)}`,
          pluginName: plugin.pluginName,
          lifecyclePhase: phase,
        });
      }

      const end = performance.now();

      this.devtoolsService.recordPluginTiming({
        pluginName: plugin.pluginName,
        pluginKind: plugin.pluginKind,
        hookName: 'run',
        lifecyclePhase: phase,
        duration: end - start,
      })
        ;
    }
  }

  /**
   * Destroy all plugins (called at end of lifecycle).
   */
  async destroyAll() {

    // for (const plugin of this.instances) {
    //   if (!plugin.destroy) continue;

    //   const start = performance.now();

    //   try {
    //     await plugin.destroy();
    //   } catch (err) {

    //     this.devtoolsService.addDiagnostic({
    //       level: 'error',
    //       message: `Plugin "${plugin.pluginName}" failed in destroy(): ${String(err)}`,
    //       pluginName: plugin.pluginName,
    //       lifecyclePhase: 'afterRender',
    //     });
    //   }

    //   const end = performance.now();

    //   this.devtoolsService.recordPluginTiming({
    //     pluginName: plugin.pluginName,
    //     pluginKind: plugin.pluginKind,
    //     hookName: 'destroy',
    //     lifecyclePhase: 'afterRender',
    //     duration: end - start,
    //   });
    // }

    // this.instances = [];

  }

  /**
   * List all instantiated plugins.
   */
  // list() {
  //   return [...this.instances];
  // }
}
```

# 9. // src/ulde/core/ulde-runtime.service.ts

```ts
import { Injectable } from '@angular/core';
import {ULDEDevtoolsService } from '../devtools/ulde-devtools.service';
import { ULDEFrame } from '@ulde/types/frame';


@Injectable({ providedIn: 'root' })
export class ULDERuntimeService {
  // Simple thresholds (tune as needed)
  private phaseWarnThreshold = 12;   // ms
  private phaseErrorThreshold = 24;  // ms
  private pluginWarnThreshold = 8;   // ms
  private pluginErrorThreshold = 16; // ms

  constructor(
    private devtoolsService: ULDEDevtoolsService,

  ) { }

  /**
   * Called at the end of each full lifecycle (afterRender).
   * Orchestrates fro
   * ame finalization + anomaly detection.
   */
  finalizeFrameAndAnalyze() {
    this.devtoolsService.finalizeFrame();

    const frame = this.devtoolsService.$currentFrame();
    if (!frame) return;

    this.detectPhaseAnomalies(frame);
    this.detectPluginAnomalies(frame);
  }

  private detectPhaseAnomalies(frame: ULDEFrame) {
    for (const phase of frame.lifecyclePhaseTimings) {
      if (phase.duration > this.phaseErrorThreshold) {
        this.devtoolsService.addDiagnostic({
          level: 'error',
          message: `Lifecycle phase "${phase.lifecyclePhase}" exceeded error threshold (${this.phaseErrorThreshold}ms): ${phase.duration.toFixed(1)}ms`,
          lifecyclePhase: phase.lifecyclePhase,
        });
      } else if (phase.duration > this.phaseWarnThreshold) {
        this.devtoolsService.addDiagnostic({
          level: 'warn',
          message: `Lifecycle phase "${phase.lifecyclePhase}" exceeded warn threshold (${this.phaseWarnThreshold}ms): ${phase.duration.toFixed(1)}ms`,
          lifecyclePhase: phase.lifecyclePhase,
        });
      }
    }
  }

  private detectPluginAnomalies(frame: ULDEFrame) {
    for (const t of frame.pluginTimings) {
      if (t.duration > this.pluginErrorThreshold) {
        this.devtoolsService.addDiagnostic({
          level: 'error',
          message: `Plugin "${t.pluginName}" in hook "${t.hookName}" exceeded error threshold (${this.pluginErrorThreshold}ms): ${t.duration.toFixed(1)}ms`,
          pluginName: t.pluginName,
          lifecyclePhase: t.lifecyclePhase,
        });
      } else if (t.duration > this.pluginWarnThreshold) {
        this.devtoolsService.addDiagnostic({
          level: 'warn',
          message: `Plugin "${t.pluginName}" in hook "${t.hookName}" exceeded warn threshold (${this.pluginWarnThreshold}ms): ${t.duration.toFixed(1)}ms`,
          pluginName: t.pluginName,
          lifecyclePhase: t.lifecyclePhase,
        });
      }
    }
  }

  // in ULDERuntimeService
  // async runForPage(pageCtx: ULDEPageContext, renderCtx: ULDERenderContext) {
  //   await this.lifecycle.run(pageCtx, renderCtx);
  //   this.finalizeFrameAndAnalyze();
  // }

}
```

# 10. // src/ulde/engine/ulde-render-context-builder.engine.service.ts

```ts
import { Injectable } from '@angular/core';

import type {
  ULDEExecutionContext
} from '../types/context/ulde-context.types';
import {
  buildUldeAst
} from './ulde-ast-builder.engine';
import {
  renderUldeAstToHtml
} from './ulde-ast-renderer.engine';
import {
  ULDELayoutEngineService
} from './ulde-layout.engine.service';
import {
  ULDEDevtoolsService
} from '../devtools/ulde-devtools.service';


@Injectable({ providedIn: 'root' })
export class ULDERenderContextBuilderService {


  constructor(
    private layoutEngine: ULDELayoutEngineService,
    private devtoolsService: ULDEDevtoolsService,
  ) { }

  /**
    * Build the initial AST from page tokens.
    * This is called before the render phase plugins.
    */
  buildInitialAst(executionCtx: ULDEExecutionContext) {
    const page = executionCtx.page;
    const ast = buildUldeAst(page.source.tokens);

    // console.log(`Log: [ULDERenderContextBuilderService - buildInitialAst]\ntokens=`, page.source.tokens, `\nast=`, ast);

    return ast;
  }


  /**
     * Build the final render context AFTER layout plugins have
     * mutated the AST (sections, anchors, TOC, etc.).
     *
     * This is called AFTER the 'render' lifecycle phase.
     */


  buildFinalContext(executionCtx: ULDEExecutionContext) {
    // 1. Layout: sections (now that plugins have mutated AST)
    if (!executionCtx.render) return;
    const ast = executionCtx.render.ast;
    if (!ast) return;
    const sectionAst = this.layoutEngine.buildSections(ast);

    // 2. Inject diagnostics into AST
    const diagnostics = this.devtoolsService.$diagnostics();

    const finalAst = sectionAst;
    // const finalAst = [...sectionAst, ...diagnosticNodes];

    // 3. Render HTML from final AST
    const html = renderUldeAstToHtml(finalAst);

    // 4. Assemble

    executionCtx.render.ast = finalAst;
    executionCtx.render.html = html;
    executionCtx.render.layout = {
      id: 'technical-docs',
      type: 'book'
    };
    executionCtx.artifacts.diagnostics = diagnostics;

    const currentFrame = this.devtoolsService.$currentFrame() ?? undefined;
    executionCtx.artifacts.frame = currentFrame;

  }

}
```

# 11. // src/ulde/engine/ulde-content.engine.service.ts

```ts
// src/ulde/engine/ulde-content.engine.service.ts

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { DOC_REGISTRY } from '../assets/registries/docs/docs.registry';
import { MERMAID_REGISTRY } from '../assets/registries/mermaid/mermaid.registry';
import { IMAGE_REGISTRY } from '../assets/registries/images/images.registry';
import { isBrowser } from '@ulde/tools';

import MarkdownIt from 'markdown-it';

import type Token from 'markdown-it/lib/token.mjs';

/** Document Resolver Test */
import { UldeDocumentResolverTest } from '../resources/resolvers/ulde-document-resolver.test';
/** Document Resolver Test */


@Injectable({
  providedIn: 'root',
})
export class ContentEngineService {

  title = "ContentEngineService";

  constructor(
    private router: Router,
  ) { }

  async loadPage(
    pageId: string
  ): Promise<string | undefined> {

    if (!isBrowser()) return undefined;


    /** Document Resolver Test */
    // const docResolverTest = new UldeDocumentResolverTest();
    // docResolverTest.testRun(pageId);
    /** Document Resolver Test */


    const url = DOC_REGISTRY[pageId]?.filePath;
    if (!url) {
      const ok = await this.router.navigate(
        ['/PageError'],
        {
          state: {
            title: `[ContentEngineService] loadPage() error`,
            message: `Failed to load markdown file: ${pageId}`,
            url: `Fetch url: ${url}`
          }
        }
      );
      return undefined

    }
    //  const url = `ulde/assets/${pageId}.md`;
    // const url = 'ulde/assets/does-not-exist.md';

    try {

      const response = await fetch(url);

      const raw = await response.text();

      if (raw.startsWith('<!DOCTYPE html')) {

        console.log(
          'Before navigation',
          this.router.url
        );

        const ok = await this.router.navigate(
          ['/PageError'],
          {
            state: {
              title: `[ContentEngineService] loadPage() error`,
              message: `Failed to load markdown file: ${pageId}`,
              url: `Fetch url: ${url}`
            }
          }
        );

        // const ok = await this.router.navigate(
        //   [{ outlets: { pageerror: ['PageError']}}]
        // );

        console.log(
          'Navigation result',
          ok
        );

        throw new Error('Received HTML instead of Markdown');
      }

      return raw;

    } catch (err) {

      console.error(`fetch: ${url}`, err);

      console.log(
        'After navigation',
        this.router.url
      );

      // throw new Error('Received HTML instead of Markdown');
      return undefined;
    }

  }


async loadPageByPath(
  filePath: string
): Promise<string | undefined> {

  if (!isBrowser()) return undefined;

  try {
    const response = await fetch(filePath);

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${filePath}`
      );
    }

    const raw = await response.text();

    if (raw.startsWith('<!DOCTYPE html')) {
      throw new Error(
        `Received HTML instead of Markdown: ${filePath}`
      );
    }

    return raw;

  } catch (err) {
    console.error(
      '[ContentEngineService] loadPageByPath()',
      err
    );

    return undefined;
  }
}


  async loadMermaid(
    mermaidId: string
  ): Promise<string | undefined> {

    if (!isBrowser()) return undefined;


    const url = MERMAID_REGISTRY[mermaidId]?.filePath;
    if (!url) {
      const ok = await this.router.navigate(
        ['/PageError'],
        {
          state: {
            title: `[ContentEngineService] loadMermaid() error`,
            message: `Failed to load Mermaid file: ${mermaidId}`,
            url: `Fetch url: ${url}`
          }
        }
      );
      return undefined

    }
    //  const url = `ulde/assets/${pageId}.md`;
    // const url = 'ulde/assets/does-not-exist.md';

    try {

      const response = await fetch(url);

      const raw = await response.text();

      if (raw.startsWith('<!DOCTYPE html')) {

        console.log(
          'Before navigation',
          this.router.url
        );

        const ok = await this.router.navigate(
          ['/PageError'],
          {
            state: {
              title: `[ContentEngineService] loadPage() error`,
              message: `Failed to load mermaid file: ${mermaidId}`,
              url: `Fetch url: ${url}`
            }
          }
        );

        // const ok = await this.router.navigate(
        //   [{ outlets: { pageerror: ['PageError']}}]
        // );

        console.log(
          'Navigation result',
          ok
        );

        throw new Error('Received HTML instead of Mermaid');
      }

      return raw;

    } catch (err) {

      console.error(`fetch: ${url}`, err);

      console.log(
        'After navigation',
        this.router.url
      );

      // throw new Error('Received HTML instead of Markdown');
      return undefined;
    }

  }

  async loadImage(imageId: string): Promise<HTMLElement | undefined> {


    if (!isBrowser()) return undefined;


    const path = IMAGE_REGISTRY[imageId]?.filePath;
    if (!path) {
      const ok = await this.router.navigate(
        ['/PageError'],
        {
          state: {
            title: `[ContentEngineService] loadImage() error`,
            message: `Failed to load image file path: ${imageId}`,
            url: `Fetch url: ${path}`
          }
        }
      );
      return undefined;
    }

    // fetch('image-url')
    //   .then(response => response.blob())
    //   .then(blob => URL.createObjectURL(blob))
    //   .then(url => {
    //     const img = document.createElement('img');
    //     img.src = url;
    //     document.body.appendChild(img);
    //   });

    try {

      const response = await fetch(path);

      if (!response.ok) {

        console.log(
          'Before navigation',
          this.router.url
        );

        const ok = await this.router.navigate(
          ['/PageError'],
          {
            state: {
              title: `[ContentEngineService] loadImage() error`,
              message: `Failed to load image file: ${imageId}`,
              url: `Fetch url: ${path}`
            }
          }
        );

        console.log(
          'Navigation result',
          ok
        );

        throw new Error(`Response = ${response.ok}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const img = document.createElement('img');
      img.src = url;


      return img

    } catch (err) {

      console.error(`fetch: ${path}`, err);

      console.log(
        'After navigation',
        this.router.url
      );

      return undefined;
    }



  }


  async transform(raw: string): Promise<Token[]> {
    /* existing parser */

    const md = new MarkdownIt({
      html: true
    });
    // const md = new MarkdownIt();
    const tokens = md.parse(raw, {});

    // console.log(`Log: [${this.title}] tokens=\n`, tokens);

    return tokens;

  }
}

```

# 12. // src/ulde/viewer/services/ulde-page-restoration.service.ts

```ts
// src/ulde/viewer/services/ulde-page-restoration.service.ts
/**
 * Ownership
 *
1. Save scroll position
2. Restore scroll position
3. Refresh recovery
4. Back/forward recovery
 */

import {
  Injectable,
  // signal
} from '@angular/core';

import {
  UldeSessionstateManageService,
} from './ulde-sessionstate-manage.service';
import type{
  ULDEPagePosition
} from './ulde-sessionstate-manage.service';

import { isBrowser } from '@ulde/tools';

@Injectable({
  providedIn: 'root',
})
export class UldePageRestorationService {

  constructor(
    private sessionStateService: UldeSessionstateManageService,
  ) { }


  /**
   * Save scroll position
   * @param pageId
   * @param scrollTop
   */
  setPagePosition(
    pageId: string,
    scrollTop: number
  ): void {

    this.sessionStateService.setPagePosition(
      pageId,
      scrollTop,
      isBrowser(),
    );

  }

  /**
   * Restore saved position
   * @param host
   * @param pageId
   * @returns
   */
  restorePagelPosition(
    host: HTMLElement,
    pageId: string
  ): void {

    if (!isBrowser()) {
      return;
    }

    const scrollTop =
      this.sessionStateService.
        getPagePosition(
          pageId,
          isBrowser()
        );

    requestAnimationFrame(() => {

      host.scrollTop =
        scrollTop;

    });
  }

  get currentPageId(): string | null {

    const sessionState =
      this.sessionStateService.getState();

    if (!sessionState) {

      this.sessionStateService.initState();

      return this.sessionStateService.defaultPageId;

    }

    return sessionState.pageId;

  }

  get lastVisitedPageId(): string | null {

    const sessionState =
      this.sessionStateService.getState();

    if (!sessionState) {

      this.sessionStateService.initState();

      // return this.sessionStateService.getDefaultPageId();
      return this.sessionStateService.defaultPageId;

    }

    return sessionState.lastVisitedPageId;

  }



  /**
   * recover Page State
   * @param newPageId
   */
  swapPage(newPageId: string): void {

    this.sessionStateService.swapPage(newPageId);

  }


  getPageHistory(
    pageId: string
  ): ULDEPagePosition | undefined {

    return this.sessionStateService.getPageHistory(pageId);
  }

  persistPageHistorySectionId(
    pageId: string,
    sectionId: string
  ): void {

    this.sessionStateService.persistPageHistory(
      // this.persistSessionState(
      pageId,
      {
        archiveSectionId: sectionId
      }
    )

  }

  persistPageHistoryAnchorId(
    pageId: string,
    anchorId: string
  ): void {

    this.sessionStateService.persistPageHistory(
      pageId,
      {
        archiveAnchorId: anchorId
      }
    )

  }

}

```

# 13. // src/ulde/viewer/services/ulde-sessionstate-manage.service.ts

```ts
// src/ulde/viewer/services/ulde-sessionstate-manage.service.ts

import { Injectable } from '@angular/core';

import { isBrowser } from '@ulde/tools';
import type { ULDEThemeName } from '../../constants';
import {
  ULDE_DEFAULT_PAGE_ID,
  ULDE_DEFAULT_THEME
} from '../../constants';


// Session State
export interface ULDESessionState {

  pageId: string;

  lastVisitedPageId: string // i.e., prevPageId

  docTheme: string;

  /**
   * key: pageId
   * value: history
   */
  pageHistories: Record<
    string,
    ULDEPagePosition
  >;

}

export interface ULDEPagePosition {
  scrollTop: number;
  archiveAnchorId?: string;
  archiveSectionId?: string;
}

const ULDE_SESSION_STATE_KEY = 'UldeSessionState';

export const ULDE_DEFAULT_PAGE_HISTORY: Record<string, ULDEPagePosition> = {
  'index': {
    scrollTop: 0
  }
};

export const ULDE_SESSION_STATE_DEFAULT: ULDESessionState = {
  // selector: 'ulde-viewer',
  pageId: ULDE_DEFAULT_PAGE_ID,
  lastVisitedPageId: ULDE_DEFAULT_PAGE_ID,
  docTheme: ULDE_DEFAULT_THEME,
  // pageHistories: {
  //   'index': {
  //     scrollTop: 0
  //   }
  pageHistories: ULDE_DEFAULT_PAGE_HISTORY
};

@Injectable({
  providedIn: 'root',
})
export class UldeSessionstateManageService {

  private readonly title = '[UldeSessionstateManageService]';

  constructor() { }

  // -------------------------
  // Session state helpers
  // -------------------------

  private readSessionState(
    isBrowser: boolean
  ): ULDESessionState {

    if (!isBrowser) {
      return ULDE_SESSION_STATE_DEFAULT;
    }

    const raw =
      localStorage.getItem(ULDE_SESSION_STATE_KEY);
    if (!raw) {
      return ULDE_SESSION_STATE_DEFAULT;
    }

    try {
      const parsed =
        JSON.parse(raw) as Partial<ULDESessionState>;

      return {
        pageId: parsed.pageId ?? ULDE_DEFAULT_PAGE_ID,
        lastVisitedPageId: parsed.lastVisitedPageId ?? ULDE_DEFAULT_PAGE_ID,
        docTheme: parsed.docTheme ?? ULDE_DEFAULT_THEME,
        // pageHistories: parsed.pageHistories ?? {
        //   'index': {
        //     scrollTop: 0
        //   }
        //  }
        pageHistories: parsed.pageHistories ?? ULDE_DEFAULT_PAGE_HISTORY
      };

    } catch {
      return ULDE_SESSION_STATE_DEFAULT;
    }
  }

  private writeSessionState(
    partial: Partial<ULDESessionState>,
    isBrowser: boolean,
    debug?: string | null
  ): void {

    if (!isBrowser) return;

    const current =
      this.readSessionState(isBrowser);

    const next: ULDESessionState = {
      ...current,
      ...partial,
    };

    localStorage.setItem(
      ULDE_SESSION_STATE_KEY,
      JSON.stringify(next)
    );

    /**Debug purpose */
    const debugMsg =
      debug !== undefined ?
        `\n[Debug: called from ${debug}]` :
        '';

    // console.log(
    //   `Debug: [${this.title}]`,
    //   `\n\twriteSessionState call finished`,
    //   `\n\tDebug message=`, debugMsg,
    // );

  }

  initState(): void {

    this.writeSessionState(
      ULDE_SESSION_STATE_DEFAULT,
      isBrowser(),
      `${this.title} initState()`
    );

  }

  get defaultPageId()
    : string {

    return ULDE_DEFAULT_PAGE_ID;

  }

  getState()
    : ULDESessionState {

    return this.readSessionState(isBrowser())

  }

  /**
   * get scrollTop of the pageId
   * @param pageId
   * @param isBrowser
   * @returns
   */
  getPagePosition(
    pageId: string,
    isBrowser: boolean
  ): number {

    const state = this.readSessionState(isBrowser);

    // in case of undefined
    state.pageHistories ??= {};
    state.pageHistories[pageId] ??= {
      scrollTop: 0
    };

    return state.pageHistories?.[pageId].scrollTop;
  }

  /**
   * pagePositions[pageId].scrollTop = scrollTop
   * @param pageId - current pageId as key
   * @param scrollTop
   * @param isBrowser
   */
  setPagePosition(
    pageId: string,
    scrollTop: number,
    isBrowser: boolean
  ): void {

    const state = this.readSessionState(isBrowser);

    // in case of undefined
    state.pageHistories ??= {};
    state.pageHistories[pageId] ??= {
      scrollTop: 0
    };

    state.pageHistories[pageId].scrollTop = scrollTop;

    // update
    this.writeSessionState(
      state,
      isBrowser,
      `[${this.title}] setPagePosition()`
    );
  }


  clearSessionState(
    isBrowser: boolean
  ): void {

    if (!isBrowser) return;

    localStorage.removeItem(
      ULDE_SESSION_STATE_KEY
    );

    console.log(`Log: ${this.title} clearSessionState()`);

  }

  /**
   * swap pageId  for lastVisitedPageId, and
   * Set newPageId to pageId
   * @param newpageId
   */
  swapPage(newPageId: string): void {

    const state = this.readSessionState(isBrowser());

    // console.log(`Log: [${this.title}]`,
    //   `\n\tswapPage()`,
    //   '\n\tbefore=', state,
    // );

    const swapped = {
      pageId: newPageId,
      lastVisitedPageId: state.pageId ?? '',
    };

    const newState = { ...state, ...swapped };

    // console.log(`Log: [${this.title}]`,
    //   `\n\tswapPage()`,
    //   '\n\tafter=', newState,
    // );

    this.writeSessionState(
      newState,
      isBrowser(),

    )

  }

  /**
   * Keep pagePoisition in sync
   * @param pageId
   * @param partial
   */
  persistPageHistory(
    pageId: string,
    partial: Partial<ULDEPagePosition>
  ): void {

    const sessionState =
      this.readSessionState(
        isBrowser()
      );


    sessionState.pageHistories ??= {};

    const current =
      sessionState.pageHistories[pageId] ?? {
        scrollTop: 0
      };

    sessionState.pageHistories[pageId] = {
      ...current,
      ...partial
    };

    this.writeSessionState(
      sessionState,
      isBrowser(),
      `[${this.title}] persistPageHistory()`
    );

  }

  persistTheme(theme: ULDEThemeName): void {

    this.writeSessionState(
      { docTheme: theme },
      isBrowser(),
      `[${this.title}] persistTheme()`
    );

  }

  getTheme(): ULDEThemeName {

    const { docTheme } =
      this.readSessionState(isBrowser());

    return docTheme as ULDEThemeName;

  }

  /**
   * return a history by pageId
   * @param pageId
   * @returns
   */
  getPageHistory(
    pageId: string
  ): ULDEPagePosition | undefined {

    const { pageHistories } =
      this.readSessionState(isBrowser());

    return pageHistories?.[pageId];

  }

}


```
