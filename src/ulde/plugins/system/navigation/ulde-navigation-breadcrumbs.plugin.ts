// src/ulde/plugins/system/navigation/ulde-navigation-breadcrumbs.plugin.ts

import type {
  ULDEExecutionContext
} from "../../../types/context/ulde-context.types";
import type {
  ULDEPluginInstance,
  ULDEPluginKind
} from '../../../types/plugin/ulde-plugin.types';

export class ULDENavigationBreadcrumbsPlugin implements ULDEPluginInstance {
  pluginKind: ULDEPluginKind = 'navigation';
  pluginName = "ULDENavigationBreadcrumbsPlugin";
  description = "Generates breadcrumb navigationfrom route";
  enabled = true;
  async run(ctx: ULDEExecutionContext) {

    if (ctx.lifecyclePhase !== 'load') return;

    /** */
    // if (ctx.page.source.raw === undefined) return;
    // ⇓
    // revised
    const pageId = ctx.page.pageId;
    if (!pageId) return;
    /** */

    // console.log('Log: [ULDENavigationBreadcrumbsPlugin] run');

    /** */
    // const parts =
    //   ctx.page.source.raw.split("/").
    //     filter(Boolean);
    // ⇓
    // revised

    const parts = pageId.split("/").filter(Boolean);

    /** */

    const breadCrumbs = parts.map((p, i) => (
      {
        label: p,
        href: "/" + parts.slice(0, i + 1).join("/")
      }
    ));

    ctx.artifacts.pluginData['breadcrumbs'] = breadCrumbs;

    // console.log('Log: [ULDENavigationBreadcrumbsPlugin] finished');


  }

}
