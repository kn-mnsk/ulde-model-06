// src/ulde/plugins/system/navigation/ulde-image-link.plugin.ts

import type{
  ULDEPluginInstance,
  ULDEPluginKind
} from '../../../types/plugin/ulde-plugin.types';

import type{ ULDEExecutionContext } from "../../../types/context/ulde-context.types";

import { isBrowser } from "@ulde/tools";

export class UldeImageLinkPlugin
  implements ULDEPluginInstance {

  pluginKind: ULDEPluginKind = 'navigation';
  pluginName = "UldeImageLinkPlugin";
  description = "register internal link as event lisner to load a image file";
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

    const imageLinks = markdownHost.querySelectorAll(
      'a[href^="#imageId:"]'
    );


    imageLinks.forEach(a => {
      a.addEventListener('click', (e: Event) => {

        e.preventDefault();

        const href = a.getAttribute('href')!;
        const imageId = href.replace('#imageId:', '');

        const ImageLinkEvent =
          new CustomEvent('ulde:imagelink', {
            detail: {
              imageId: imageId,
            },
            bubbles: true
          });

        markdownHost.dispatchEvent(ImageLinkEvent);

      });
    });

    // console.log(
    //   `Log: [UldeImageLinkPlugin]`,
    //   `\n\timageLinks=`, imageLinks,
    //   `\n\tmarkdown host=`, markdownHost,
    // );

    // console.log(`[UldeImageLinkPlugin] Finished`);

  }

}
