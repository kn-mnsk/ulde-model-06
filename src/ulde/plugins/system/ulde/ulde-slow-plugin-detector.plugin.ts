// src/ulde/plugins/system/ulde/ulde-slow-pluging-detector.plugin.ts

import type {
  ULDEExecutionContext
} from "../../../types/context/ulde-context.types";
import type {
  ULDEPluginInstance,
  ULDEPluginKind
} from '../../../types/plugin/ulde-plugin.types';
import type {
  ULDEPluginTiming
} from "../../../types/timing/ulde-timing.types";

export class ULDESlowPluginDetectorPlugin implements ULDEPluginInstance {
  pluginKind: ULDEPluginKind = 'ulde';
  pluginName = "SlowPluginDetector";
  description = "Warns when plugin execution exceeds threshold";
  enabled = true;
  async run(ctx: ULDEExecutionContext) {


    if (ctx.lifecyclePhase !== 'afterRender') return;
    if (ctx.artifacts.frame === undefined) return;

    const timings: ULDEPluginTiming[] = ctx.artifacts.frame.pluginTimings; // ULDE exposes timing store
    // const timings = window.ULDE.timings; // ULDE exposes timing store
    const threshold = 200; // ms

    for (const t of timings) {
      if (t.duration > threshold) {

        ctx.artifacts.diagnostics.push({
          level: "warn",
          message: `[ULDE] Plugin "${t.pluginName}" exceeded ${threshold}ms: ${t.duration}ms`,
          lifecyclePhase: `${ctx.lifecyclePhase}`,
          pluginKind: this.pluginKind,
          pluginName: this.pluginName
        })
        // console.warn(
        //   `[ULDE] Plugin "${t.pluginName}" exceeded ${threshold}ms: ${t.duration}ms`
        // );
      }
    }
  };

}
