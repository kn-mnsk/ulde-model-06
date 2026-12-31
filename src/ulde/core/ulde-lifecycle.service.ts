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

