// src/ulde/plugins/system/ulde/ulde-devtools-panel.plugin.ts

import type {
  ULDEExecutionContext
} from "../../../types/context/ulde-context.types";
import type {
  ULDEPluginInstance,
  ULDEPluginKind
} from '../../../types/plugin/ulde-plugin.types';

export class ULDEDevToolsPanelPlugin implements ULDEPluginInstance {
  pluginKind: ULDEPluginKind = 'ulde';
  pluginName = "ULDEDevToolsPanelPlugin";
  description = "Adds a custom panel to the ULDE Devtools";
  enabled = true;

  async run(ctx: ULDEExecutionContext) {

    if (ctx.lifecyclePhase !== 'afterRender') return;
    if (!ctx.render) return;


    const panel = document.createElement("div");
    panel.className = "ulde-devtools-panel";
    panel.innerHTML = "<strong>Custom DevTools Panel</strong>";
    const appRoot = document.querySelector('app-root');
    appRoot?.appendChild(panel);

  };

}
