// src/ulde/plugins/system/navigation/ulde-graph-link.plugin.ts

import {
  ULDEPluginInstance,
  ULDEPluginKind
} from "../../../types/plugin/ulde-plugin.types";

// import { ULDEExecutionContext } from "@ulde/types";
import { ULDEExecutionContext } from "../../../types/context/ulde-context.types";
import { isBrowser } from "@ulde/tools";

export class UldeGraphLinkPlugin
  implements ULDEPluginInstance {

  pluginKind: ULDEPluginKind = 'navigation';
  pluginName = "UldeGraphLinkPlugin";
  description = "register graph link as event lisner to load a babylonjs component to be displayed";
  enabled = true;

  async run(
    ctx: ULDEExecutionContext
  ): Promise<void> {

    if (ctx.lifecyclePhase !== 'hydrate') return;
    if (!ctx.render) return;
    if (!isBrowser()) return;

    const markdownHost =
      document.querySelector('.markdown-host');

    if (!markdownHost) {

      ctx.artifacts.diagnostics.push({
        level: "error",
        message: `'Can't find the htmlelement with class "markdown-host"`,
        lifecyclePhase: ctx.lifecyclePhase,
        pluginKind: this.pluginKind,
        pluginName: this.pluginName
      });
      return;
    }

    const graphLinks = markdownHost.querySelectorAll(
      'a[href^="#graphId:"]'
    );

    // console.log(
    //   `Log: [UldeGraphLinkPlugin]`,
    //   `\n\graphLinks=`, graphLinks,
    //   // `\n\tmarkdown host=`, markdownHost,

    // );

    graphLinks.forEach(a => {
      a.addEventListener('click', (e: Event) => {

        e.preventDefault();

        const href = a.getAttribute('href')!;
        const graphId = href.replace('#graphId:', '');
        // console.log(
        //   `Log: [UldeGraphLinkPlugin] addeventlistner`,
        //   `\n\graphId=`, graphId,
        //   // `\n\tmarkdown host=`, markdownHost,

        // );
        const GraphLinkEvent =
          new CustomEvent('ulde:graphlink', {
            detail: {
              graphId: graphId,
            },
            bubbles: true
          });

        markdownHost.dispatchEvent(GraphLinkEvent);

      });
    });

    // console.log(`[UldeGraphLinkPlugin] Finished`);

  }

}
