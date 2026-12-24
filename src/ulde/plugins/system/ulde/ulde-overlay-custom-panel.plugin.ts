// src/ulde/plugins/system/ulde/ulde-overlay-custom-panel.plugin.ts

import type{
  ULDEExecutionContext
} from "../../../types/context/ulde-context.types";
import type{
   ULDEPluginInstance,
   ULDEPluginKind
  } from '../../../types/plugin/ulde-plugin.types';

export class ULDEOverlayCustomPanelPlugin implements ULDEPluginInstance {
  pluginKind: ULDEPluginKind = 'ulde';
  pluginName = "ULDEOverlayCustomPanelPlugin";
  description = "Adds a custom panel to the ULDE overlay";
  enabled = true;

  async run(ctx: ULDEExecutionContext) {

    if (ctx.lifecyclePhase !== 'afterRender') return;
    if (!ctx.render) return;

    const customPanel: string = `
      <div class="ulde-custom-panel">
      <strong>Custom ULDE Panel</strong>
      </div>
      `;

    const html = ctx.render.html;
    ctx.render.html = html + customPanel;


  };

}
