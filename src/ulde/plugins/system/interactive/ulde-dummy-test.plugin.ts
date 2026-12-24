// src/ulde/plugins/system/interactive/ulde-dummy-test.plugin.ts

import type {
  ULDEExecutionContext
} from "../../../types/context/ulde-context.types";
import type {
  ULDEPluginInstance,
  ULDEPluginKind
} from '../../../types/plugin/ulde-plugin.types';

export class ULDEDummyTestPlugin implements ULDEPluginInstance {
  pluginKind: ULDEPluginKind = 'interactive';
  pluginName = 'ULDEDummyTestPlugin';
  version = '0.0.1';
  description = 'create dummy test plugin';
  enabled = true;
  async run(ctx: ULDEExecutionContext) {
    if (ctx.lifecyclePhase !== 'load') return;
    if (!ctx.artifacts) return;

    const { artifacts } = ctx;

    /**
     * To be coded
     */


  };

}

