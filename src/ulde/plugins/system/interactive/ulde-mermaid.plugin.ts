// ulde/plugins/interactive/ulde-mermaid.plugin.ts

import mermaid from 'mermaid';
import Panzoom from '@panzoom/panzoom';

// import { UldeThemeService } from '@ulde/viewer';
import { UldeThemeService } from '../../../viewer/services/ulde-theme.service';
// import {
//   ULDEExecutionContext,
//   ULDEPluginInstance,
//   ULDEPluginKind
// } from "@ulde/types";
import {  ULDEExecutionContext} from '../../../types/context/ulde-context.types';
import {  ULDEPluginInstance,} from '../../../types/plugin/ulde-plugin.types';
import {  ULDEPluginKind} from "../../../types/plugin/ulde-plugin.types";

import { isBrowser } from "@ulde/tools";
import {
  ULDE_DEFAULT_THEME,
  ULDE_DARK_THEME,
  ULDEMermaidDarkThemeConfig,
  ULDEMermaidLightThemeConfig
} from "@ulde/types/constant";


/* ---------------------------------------------------------
   Panzoom Handler Storage
--------------------------------------------------------- */
type PanzoomHandler = {
  button: HTMLButtonElement;
  handler: (e: Event) => void
}[];

export class UldeMermaidPlugin
  implements ULDEPluginInstance {

  private zoomInHandlers: PanzoomHandler = [];

  private zoomOutHandlers: PanzoomHandler = [];

  private resetHandlers: PanzoomHandler = [];

  private panZoomHandlers: PanzoomHandler[] = [];

  pluginKind: ULDEPluginKind = 'interactive';
  pluginName = "UldeMermaidPlugin";
  description = "render mermaid graph";
  enabled = true;

  constructor(
    private themeService: UldeThemeService
  ) { }

  // async run(ctx: ULDEExecutionContext){
  async run(
    ctx: ULDEExecutionContext
  ): Promise<void> {

    if (ctx.lifecyclePhase !== 'hydrate') {
      return new Promise(() => undefined);
    };

    if (!ctx.render) {
      return new Promise(() => undefined);
    };

    if (!isBrowser()) {
      return new Promise(() => undefined);
    };


    // console.log(`Log: [UldeMermaidPlugin] run() Start`);

    const { diagnostics }
      = ctx.artifacts;

    const theme =
      this.themeService.currentTheme ?? ULDE_DEFAULT_THEME;

    const container: HTMLElement | null =
      document.querySelector<HTMLElement>(
        '.markdown-host'
      );

    if (!container) {
      diagnostics.push(
        {
          level: "error",
          lifecyclePhase: ctx.lifecyclePhase,
          message: `selector class='markdown-host' not found`,
          pluginKind: this.pluginKind,
          pluginName: this.pluginName
        }
      );
      return new Promise(() => undefined);
    }

    const postRenderCB = this.genPostRenderCB(container);

    // console.log(`Log: [UldeMermaidPlugin] container`, container);

    const mermaidNodes: NodeListOf<HTMLElement> =
      container.querySelectorAll<HTMLElement>(
        'pre code.language-mermaid'
      );

    if (mermaidNodes.length < 1) {
      diagnostics.push(
        {
          level: "info",
          lifecyclePhase: ctx.lifecyclePhase,
          message: `marmaidNodes: length=${mermaidNodes.length} in  \nselector 'code.language-mermaid' not found in this pageId(${ctx.page.pageId})`,
          pluginKind: this.pluginKind,
          pluginName: this.pluginName
        }
      );
    };

    try {

      mermaid.initialize(
        (theme === ULDE_DARK_THEME ?
          ULDEMermaidDarkThemeConfig :
          ULDEMermaidLightThemeConfig
        ),
      );



      // Run Mermaid
      /**
       * ensure to use await, otherwise overlay of tocHOst and markdownHost are hidden before the mermaid rendering is completed
       */

      // console.log(`Log: [UldeMermaidPlugin] mermaid run() Start`);
      await mermaid.run(
        {
          nodes: mermaidNodes,
          postRenderCallback: postRenderCB
        }
      ).then(() => {
        // console.log(`Log: [UldeMermaidPlugin] mermaid run() End`);
      });

    } catch (err: any) {
      // Only log to debug panel, not console

      diagnostics.push(
        {
          level: "error",
          lifecyclePhase: ctx.lifecyclePhase,
          message: `[ULDE Mermaid Browser Plugin caught error]\n${err?.message || String(err)}`,
          pluginKind: this.pluginKind,
          pluginName: this.pluginName
        }
      );
    }

    // });

  };

  async destroy(): Promise<void> {

    // console.log(`Log: [UldeMermaidPlugin] destroy() start`);

    this.panZoomHandlers.push(
      this.zoomInHandlers,
      this.zoomOutHandlers,
      this.resetHandlers
    );
    // tear down process
    this.panZoomHandlers.forEach(pHandler =>
      pHandler.forEach(p =>
        p.button.removeEventListener(
          'click',
          p.handler
        )

      )
    );

    this.zoomInHandlers = [];
    this.zoomOutHandlers = [];
    this.resetHandlers = [];
    this.panZoomHandlers = [];

  }

  /*
      Source - https://stackoverflow.com/a/79199554
      Posted by grappler
      Retrieved 2026-04-23, License - CC BY-SA 4.0
      */

  // mermaid code block <pre><code class="language-container">...</code></pre> by mardown-it
  /**
   * A callback to call after each diagram is rendered.
   * mermaid code block: <pre><code class="language-mermaid">'mermaid source'</code></pre>, generated by "markdown-it"
   * this callback changes <pre><code class="language-mermaid"><svg>...</svg></code></pre>to to
   * <pre class="mermaid-container"><div class="mermaid-button-container"><code class="language-mermaid"><svg>...</svg></code></pre>, also to implement zoomIn, zoomOut, reset evens.
   * @param svgId
   * @returns
   */
  private genPostRenderCB(
    container: HTMLElement
  ): (id: any) => void {

    return (svgId: any) => {

      const selectorId = "#" + svgId;

      const svg =
        container.querySelector(selectorId) as SVGElement;

      // console.log(`Log: [UldeMermaidBrowserPlugin] svg=`, svg);
      if (!svg) return;

      // Initialize Panzoom
      const panzoom = Panzoom(
        svg as SVGElement,
        {
          maxScale: 5,
          minScale: 0.5,
          step: 0.05,
          canvas: true,
          startScale: 0.6,
          startX: -100,
          // startY: -50,

        }
      );

      // code node
      const codeNode =
        svg.parentNode;

      // debug  Why data-lang="mermaid" is included in class???
      /**  'data-lang=mermaid' is added in the class  , somewhere in the pipeline*/
      // const code =
      //   svg.parentElement;
      // console.log(
      //   `[ULDEMermaidPlugin] code htmlelment=\n`,
      //   code
      // );
      // code?.classList.remove('data-lang="mermaid"')
      //debug

      // pre node
      const pre =
        codeNode?.parentElement;

      if (
        !pre ||
        !codeNode
      )
        return;

      pre.className =
        "mermaid-container";

      const buttonContainer =
        document.createElement('div');

      buttonContainer.className =
        "mermaid-button-container";

      // zoomin
      const zoomIn =
        document.createElement('button');

      zoomIn.className =
        "mermaid-zoomin-button";
      zoomIn.innerText = "＋";

      const handlerIn = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        panzoom.zoomIn({ animate: true });
      };

      zoomIn.addEventListener(
        'click',
        handlerIn
      );

      this.zoomInHandlers.push(
        {
          button: zoomIn,
          handler: handlerIn
        }
      );

      // zoomout
      const zoomOut =
        document.createElement('button');

      zoomOut.className =
        "mermaid-zoomout-button";

      zoomOut.innerText
        = "－";

      const handlerOut = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        panzoom.zoomOut({ animate: true });
      };

      zoomOut.addEventListener(
        'click',
        handlerOut
      );

      this.zoomOutHandlers.push(
        {
          button: zoomOut,
          handler: handlerOut
        }
      );

      // rset
      const reset =
        document.createElement('button');

      reset.className =
        "mermaid-reset-button";

      reset.innerText =
        "🔄️";

      const handlerReset = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        panzoom.reset({ animate: false });
      };
      reset.addEventListener(
        'click',
        handlerReset
      );

      this.resetHandlers.push(
        {
          button: reset,
          handler: handlerReset
        }
      );

      buttonContainer.appendChild(zoomIn);
      buttonContainer.appendChild(zoomOut);
      buttonContainer.appendChild(reset);

      pre.insertBefore(buttonContainer, codeNode);

      // console.log(`Log: [UldeMermaidBrowserPlugin]`,
      //   `\n\tmermaid rendered id =`, svgId,
      //   `\n\tpeocessed=`, code?.dataset['processed'],
      // );

    };
  };

}

