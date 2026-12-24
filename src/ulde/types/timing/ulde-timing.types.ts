// src/ulde/types/timing/ulde-timing.types.ts

import type {
  ULDEPluginKind,
  ULDEPluginExecutionHook
} from "../plugin/ulde-plugin.types";
import type {
  ULDELifecyclePhase
} from "../lifecycle/ulde-lifecycle.types";


/**
 * ULDE Plugin Timing
 * timing of ONE plugin hook execution
 */
export interface ULDEPluginTiming {
  pluginName: string;
  pluginKind: ULDEPluginKind;
  hookName: ULDEPluginExecutionHook;
  lifecyclePhase: ULDELifecyclePhase;
  duration: number;
}
