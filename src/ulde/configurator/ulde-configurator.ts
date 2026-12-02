// src/ulde/configurator/configurator.ts

/**
 * Ownership
 *
 * Document
 *  1. Two functionalities
 *  1-1. Markdoen viewer
 *    1. page restoration
 *    2. input PageId to ulde-viewer selector
 *  1-2. Markdown editor
 *    To be IMplemented

 */



import { AfterViewInit, Component, computed, effect, ElementRef, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';

import { ULDELifecycleService } from '@ulde/core';
import { ULDEExecutionContext, ULDEPageContext } from '@ulde/types/context';

import { ContentEngineService } from '@ulde/engine';
import { ULDERendererState } from '@ulde/types/renderer/ulde-renderer.types';
import { UldePageRestorationService, UldeViewer } from '@ulde/viewer';
import { isBrowser } from '../../app/global.utils/global.utils';
import { UldeThemeService } from '@ulde/configurator';
import { ULDEDevtoolsSnapshot } from '@ulde/types';

import { ULDE_DEFAULT_PAGE_ID } from '@ulde/configurator';

@Component({
  selector: 'ulde-configurator',
  standalone: true,
  imports: [
    UldeViewer,
    // ULDEDevtools
  ],
  templateUrl: 'ulde-configurator.html',
  styleUrl: 'ulde-configurator.scss',
})
export class UldeConfigurator implements
  AfterViewInit,
  OnInit,
  OnDestroy {

  component = 'UldeConfigurator';


  $pageId = signal<string | null>(null);

  $reload = signal<number>(0);
  $page = computed(() => {
    return { id: this.$pageId(), reload: this.$reload() };
  })

  private readonly defaultRendererState: ULDERendererState = {

    executionContext: undefined,
    devtoolsSnapshot: undefined
  };

  $rendererState = signal<ULDERendererState | null>(null);

  // $devtoolsSnapshot =
  //   computed<ULDEDevtoolsSnapshot | undefined>(() => this.$rendererState()?.devtoolsSnapshot);

  private debugCounter: number = 0;

  $theme = signal<string>('dark');
  $visibility = signal<'visible' | 'hidden'>('hidden');

  // private handleKeydown!: (e: KeyboardEvent) => void;

  @ViewChild('configuratorContainer', { static: true })
  configuratorRef!: ElementRef<HTMLElement>;

  constructor(
    private router: Router,
    private contenEngine: ContentEngineService,
    private lifecycleService: ULDELifecycleService,
    private pageRestore: UldePageRestorationService,
    private themeService: UldeThemeService,
  ) {

    // this.onKeyDown = this.onKeyDown.bind(this);
    // this.handleKeydown = this.onKeyDown;

    // const currentPageId =
    //   this.pageRestore.getCurrentPageId();

    // if (!currentPageId) return;

    // console.log(
    //   `[UldeConfigurator]`,
    //   `\n\tconstructor()`,
    //   `\n\trecovered pageId =`, currentPageId
    // );

    // this.$pageId.set(currentPageId);
    // this.$reload.update(n => n + 1);


    // effect(() => {

    //   /** debug */
    //   this.debugCounter++;

    //   console.log(
    //     `[UldeConfigurator]`,
    //     `\n\teffect()`,
    //     `\n\tdebug count=`, this.debugCounter
    //   );

    //   if (this.debugCounter > 20) {
    //     debugger;
    //     throw new Error('Loop detected');
    //   }
    //   /** debug */

    //   if (!isBrowser()) return;

    //   const pageId = this.$page().id;
    //   if (!pageId) return;

    //   this.UldeLoadAndRender(pageId);

    //   console.log(
    //     `[UldeConfigurator]`,
    //     `\n\teffect()`,
    //     `\n\t🔥1 Finished`
    //   );

    //   // console.trace(`[UldeConfigurator] effect trace`);

    // });

  }



  async ngOnInit() { }

  ngAfterViewInit() {

    if (!isBrowser()) return;

    const currentPageId =
      this.pageRestore.getCurrentPageId();

    if (!currentPageId) return;

    console.log(
      `[UldeConfigurator]`,
      `\n\tconstructor()`,
      `\n\trecovered pageId =`, currentPageId
    );

    this.$pageId.set(currentPageId);

  }

  ngOnDestroy() { }


  restorePage(): string {

    const currentPageId =
      this.pageRestore.getCurrentPageId();

    if (!currentPageId) return ULDE_DEFAULT_PAGE_ID;



    /** debug */
    this.debugCounter++;

    console.log(
      `[UldeConfigurator`,
      `\n\trestorePage()`,
      `\n\tdebug count=`, this.debugCounter,
      `\n\tcurrentPageId=`, currentPageId,
    );

    if (this.debugCounter > 20) {
      debugger;
      throw new Error('Loop detected');
    }
    /** debug */

    return currentPageId

  }

  // private async buildPageContext(
  //   pageId: string
  // ): Promise<ULDEPageContext | void> {

  //   // load markdown file
  //   const markdown =
  //     // await this.contenEngine.load(pageId);
  //     await this.contenEngine.loadPage(pageId);

  //   if (!markdown) return;

  //   return {
  //     pageId: pageId,
  //     source: {
  //       raw: markdown,
  //       tokens: [],
  //     },
  //     meta: {},
  //   };
  // }

  // private async uldeRun(
  //   pageId: string
  // ): Promise<ULDEExecutionContext | undefined> {

  //   const pageContext =
  //     await this.buildPageContext(pageId);

  //   if (!pageContext) return undefined;

  //   const executionContext =
  //     await this.lifecycleService.executeLifecycle(pageContext);

  //   return executionContext;
  // }

  // private async UldeLoadAndRender(
  //   pageId: string
  // ): Promise<void> {

  //   const executionContext =
  //     await this.uldeRun(pageId);

  //   if (!executionContext) {
  //     console.error(
  //       `Error: [${this.component}]`,
  //       `\n\tUldeLoadAndRender()`,
  //       `\n\tRenderer context is not available.`
  //     );

  //     await this.router.navigate(['/PageError']);

  //     throw new Error(
  //       `Invalid PageId: ${pageId}`
  //     );

  //   };

  //   // $rendererState update
  //   const newState = { ...this.defaultRendererState, executionContext };

  //   newState.devtoolsSnapshot ??= {} as ULDEDevtoolsSnapshot;

  //   newState.devtoolsSnapshot.executionContext = executionContext;

  //   this.$rendererState.set(newState);
  //   // update(state =>
  //   // ({
  //   //   ...state,
  //   //   ...newState
  //   // })
  //   // );

  //   // console.log(
  //   //   `Log: [${this.component}] ngAfterViewInit \n rendererState:`,
  //   //   this.$rendererStateMarkdownViewer()
  //   // );

  // }

  //React


  // async onRendererStateChange(
  //   state: ULDERendererState
  // ): Promise<void> {

  //   const pageId =
  //     state.executionContext?.page.pageId;

  //   if (!pageId) return;

  //   // wap curentt page to prev page, and new page to current page...
  //   this.pageRestore.swapPage(pageId);

  //   if (pageId === this.$pageId()) {
  //     // this.$reload.update(n => n + 1);
  //     return;
  //   }



  //   /**
  //    * invoke effect =>
  //    * 1. load new page, and
  //    * 2. finally $rendererrState is updated
  //    */
  //   this.$pageId.set(
  //     pageId
  //   );


  //   console.log(
  //     `Log: [${this.component}]`,
  //     `\n\tonRndererStateChange()`,
  //     `\n\tRenderer State=`, state
  //   );

  // }

  // onErrorMarkdownViewer(
  //   error: Error
  // ): void {

  //   console.error(
  //     `Log: [${this.component}] onError error=`,
  //     JSON.stringify(error, null, 2)
  //   );

  // }

  // /**
  //  * Theme Switcher
  //  * @param theme
  //  */
  // setTheme(
  //   theme: 'light' | 'dark'
  // ): void {

  //   this.themeService.setTheme(theme);
  //   this.$theme.set(theme);

  // }

  // private onKeyDown = (e: KeyboardEvent) => {

  //   console.log(
  //     `[UldeConfigurator] onKeyDown`
  //   );

  //   if (
  //     e.ctrlKey &&
  //     e.key === 'k'
  //   ) {

  //     e.preventDefault();

  //     // console.log(`Log: [${this.component}] onkeyDown`, e);

  //     this.$visibility.update(b =>
  //       b ==
  //         'hidden' ?
  //         'visible' :
  //         'hidden'
  //     );

  //   };

  // };


}
