// src/ulde/plugins/system/navigation/ulde-internal-link.plugin.ts

import { ULDEPluginInstance, ULDEPluginKind } from "@ulde/types/plugin";

// import { Example01 } from "../../../../app/demo/example01/example01"; // TBD
import { ULDEExecutionContext } from "@ulde/types";
import { isBrowser } from "@ulde/tools";

export class UldeInterPageLinkPlugin implements
  ULDEPluginInstance {

  pluginKind: ULDEPluginKind = 'navigation';
  pluginName = "UldeInternalLinkPlugin";
  description = "register internal link as event lisner to load a new document or angular component";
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

    const interPageLinks = markdownHost.querySelectorAll(
      'a[href^="#pageId:docs/"]'
    );

    // console.log(
    //   `Log: [UldeInternalLinkPlugin]`,
    //   `\n\tinterPageLinks=`, interPageLinks,
    //   `\n\tmarkdown host=`, markdownHost,

    // );

    interPageLinks.forEach(a => {
      a.addEventListener('click', (e: Event) => {

        e.preventDefault();

        const href = a.getAttribute('href')!;
        const newPageId = href.replace('#pageId:', '');

        const InterPageLinkEvent =
          new CustomEvent('ulde:interpagelink', {
            detail: {
              newPageId: newPageId,
            },
            bubbles: true
          });

        markdownHost.dispatchEvent(InterPageLinkEvent);

      });
    });

    // console.log(
    //   `Log: [UldeInternalLinkPlugin]`,
    //   `\n\tinterPageLinks=`, interPageLinks,
    //   `\n\tmarkdown host=`, markdownHost,
    // );

    // console.log(`[UldeInterPageLinkPlugin] Finished`);

  }

}
