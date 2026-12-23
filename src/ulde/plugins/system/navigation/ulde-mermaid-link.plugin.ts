// src/ulde/plugins/system/navigation/ulde-mermaid-link.plugin.ts

import type{
  ULDEPluginInstance,
  ULDEPluginKind
} from '../../../types/plugin/ulde-plugin.types';

// import { ULDEExecutionContext } from "@ulde/types";
import type{ ULDEExecutionContext } from "../../../types/context/ulde-context.types";

import { isBrowser } from "@ulde/tools";

export class UldeMermaidLinkPlugin
  implements ULDEPluginInstance {

  pluginKind: ULDEPluginKind = 'navigation';
  pluginName = "UldeMermaidLinkPlugin";
  description = "register internal link as event lisner to load a mermaid file";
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

    const mermaidLinks = markdownHost.querySelectorAll(
      'a[href^="#mermaidId:"]'
    );

    mermaidLinks.forEach(a => {
      a.addEventListener('click', (e: Event) => {

        e.preventDefault();

        const href = a.getAttribute('href')!;
        const mermaidId = href.replace('#mermaidId:', '');

        const MermaidLinkEvent =
          new CustomEvent('ulde:mermaidlink', {
            detail: {
              mermaidId: mermaidId,
            },
            bubbles: true
          });

        markdownHost.dispatchEvent(MermaidLinkEvent);

      });
    });

    // console.log(
    //   `Log: [UldeMermaidLinkPlugin]`,
    //   `\n\tmermaidLinks=`, mermaidLinks,
    //   `\n\tmarkdown host=`, markdownHost,
    // );

    // console.log(`[UldeMermaidLinkPlugin] Finished`);

  }

}
