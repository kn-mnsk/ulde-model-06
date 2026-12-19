
// src/ulde/assets/registries/bjsgraphs/bjsgraps.registry.ts

/*
* The rgistry was programatically generated
* Date generated: 2026/12/19 15:32:12 JST
*/

import {Type} from '@angular/core';

export interface ULDEBjsGraphResource {
  graphId: string;
  fileName: string;
  loader: () => Promise<Type<any>>;
};

/**
 * key: graphId
 */
export const ULDE_BJSGRAPH_REGISTRY: Record<string, ULDEBjsGraphResource> = {

    'bjs001':
      {
        graphId: 'bjs001',
        fileName: 'simple-scene',
        loader: () => import('../../bjsgraphs/components/bjs001/simple-scene').then(m => m.default)
      },

    'bjs002':
      {
        graphId: 'bjs002',
        fileName: 'simple-box',
        loader: () => import('../../bjsgraphs/components/bjs002/simple-box').then(m => m.default)
      },

    'bjs003':
      {
        graphId: 'bjs003',
        fileName: 'multiple-boxes',
        loader: () => import('../../bjsgraphs/components/bjs003/multiple-boxes').then(m => m.default)
      },

    'bjs004':
      {
        graphId: 'bjs004',
        fileName: 'shooting-boxes',
        loader: () => import('../../bjsgraphs/components/bjs004/shooting-boxes').then(m => m.default)
      },

    'bjs005':
      {
        graphId: 'bjs005',
        fileName: 'cloth',
        loader: () => import('../../bjsgraphs/components/bjs005/cloth').then(m => m.default)
      },

    'bjs006':
      {
        graphId: 'bjs006',
        fileName: 'softball',
        loader: () => import('../../bjsgraphs/components/bjs006/softball').then(m => m.default)
      },

    'bjs007':
      {
        graphId: 'bjs007',
        fileName: 'simpleball',
        loader: () => import('../../bjsgraphs/components/bjs007/simpleball').then(m => m.default)
      },

    'bjs008':
      {
        graphId: 'bjs008',
        fileName: 'centrifugal',
        loader: () => import('../../bjsgraphs/components/bjs008/centrifugal').then(m => m.default)
      },

    'bjs009':
      {
        graphId: 'bjs009',
        fileName: 'rotatingdisc',
        loader: () => import('../../bjsgraphs/components/bjs009/rotatingdisc').then(m => m.default)
      },

    'bjs010':
      {
        graphId: 'bjs010',
        fileName: 'spheresurface',
        loader: () => import('../../bjsgraphs/components/bjs010/spheresurface').then(m => m.default)
      },
};
