// src/ulde/plugins/registry/ulde-plugin-registry.ts

// import { UldeSessionstateManageService } from '@ulde/viewer';
import {
  UldeSessionstateManageService
 } from '../../viewer/services/ulde-sessionstate-manage.service';
// import { UldeThemeService } from '@ulde/viewer';
import {
   UldeThemeService
   } from '../../viewer/services/ulde-theme.service';
import {
  ULDECodeblockPlugin,
  ULDEFrontmatterNormalizerPlugin
} from '../system/content';

import {
  ULDEDemoPlugin,
  ULDEPlaygroundInjectorPlugin
} from '../system/demo';

import {
  ULDEDummyTestPlugin,
  UldeMermaidPlugin,
  UldeKatexPlugin
} from '../system/interactive';

import {
  ULDEAnchorPlugin,
  ULDETocPlugin
} from '../system/layout';

import {
  ULDENavigationBreadcrumbsPlugin,
  UldeInterPageLinkPlugin,
  ULDEExternalLinkPlugin
} from '../system/navigation';

import {
  ULDEOverlayCustomPanelPlugin,
  ULDESlowPluginDetectorPlugin,
  ULDETimelineProfilerPlugin
} from '../system/ulde';
import {
   UldeGraphLinkPlugin
  } from '../system/navigation/ulde-graph-link.plugin';
import {
  UldeMermaidLinkPlugin
} from '../system/navigation/ulde-mermaid-link.plugin';
import {
  UldeImageLinkPlugin
} from '../system/navigation/ulde-image-link.plugin';

import type{
  ULDEPluginRegistryMap
 } from '../../types/plugin/ulde-plugin.types';



/** ULDE Plugin Registry (factory-based)
 * Phase‑aware, deterministic ULDE plugin registry.
 * This is the single source of truth for plugin ordering.
 */
export const ULDE_PLUGIN_REGISTRY: ULDEPluginRegistryMap = {
  // Reserved for future init‑only plugins
  init: [],

  // Content + navigation: operate on page context / tokens / early AST
  load: [
    () => new ULDEExternalLinkPlugin(),
    () => new ULDEFrontmatterNormalizerPlugin(),
    () => new ULDECodeblockPlugin(),
    () => new ULDEDemoPlugin(),
    () => new ULDEDummyTestPlugin(),
    () => new ULDENavigationBreadcrumbsPlugin(),

  ],

  // Layout: operate on AST structure (sections, anchors, TOC)
  render: [
    () => new ULDEAnchorPlugin(),
    () => new ULDETocPlugin(),
  ],

  // Interactive: operate on rendered HTML / DOM
  hydrate: [
    () => new ULDEPlaygroundInjectorPlugin(),
    () => new UldeMermaidPlugin(
      new UldeThemeService(
        new UldeSessionstateManageService()
      )
    ),
    () => new UldeKatexPlugin(),

    () => new UldeInterPageLinkPlugin(),

    () => new UldeGraphLinkPlugin(),

    () => new UldeMermaidLinkPlugin(),

    () => new UldeImageLinkPlugin(),
  ],

  // ULDE system: diagnostics, overlay, performance analysis
  afterRender: [

    // () => new UldeMermaidPlugin(),
    () => new ULDEOverlayCustomPanelPlugin(),
    () => new ULDETimelineProfilerPlugin(),
    () => new ULDESlowPluginDetectorPlugin(),

  ],
};
