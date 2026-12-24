// src/ulde/plugins/system/demo/ulde-playground-injector.plugin.ts

import {
  createComponent,
  EnvironmentInjector
} from "@angular/core";

import type {
  ULDEPluginInstance,
  ULDEPluginKind
} from '../../../types/plugin/ulde-plugin.types';

import type {
  ULDEExecutionContext
} from "../../../types/context/ulde-context.types";

import {
  SimpleBox
} from "../../../assets/bjsgraphs/components";
import { isBrowser } from "@ulde/tools";

export class ULDEPlaygroundInjectorPlugin implements ULDEPluginInstance {
  pluginKind: ULDEPluginKind = 'demo';
  pluginName = "ULDEPlaygroundInjectorPlugin";
  description = "Hydrates <demo-playground> blocks into live Angular components";
  enabled = true;
  async run(ctx: ULDEExecutionContext) {

    if (ctx.lifecyclePhase !== 'hydrate') return;
    if (!ctx.render) return;
    if (!isBrowser()) return;

    const placeholders = document.querySelectorAll("demo-playground");
    // You must provide the Angular environment injector
    const injector = (window as any).ngEnvironment as EnvironmentInjector;

    for (const el of placeholders) {
      const cmpRef = createComponent(SimpleBox, {
        hostElement: el,
        environmentInjector: injector
      });

      cmpRef.changeDetectorRef.detectChanges();
    }
  }
}

