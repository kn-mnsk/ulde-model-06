
// src/ulde/assets/registries/bjsgraphs/bjsgraps.registry.ts

import {Type} from '@angular/core';

export interface ULDEBjsGraphResource {
  graphId: string;
  loader: () => Promise<Type<any>>;
};

/**
 * key: graphId
 */
export const ULDE_BJSGRAPH_REGISTRY: Record<string, ULDEBjsGraphResource> = {

    'bjsgraphs/components/bjs001/simple-scene':
      {
        graphId: 'bjsgraphs/components/bjs001/simple-scene',
        loader: () => import('../../bjsgraphs/components/bjs001/simple-scene').then(m => m.default)
      },

    'bjsgraphs/components/bjs002/simple-box':
      {
        graphId: 'bjsgraphs/components/bjs002/simple-box',
        loader: () => import('../../bjsgraphs/components/bjs002/simple-box').then(m => m.default)
      },

    'bjsgraphs/components/bjs003/multiple-boxes':
      {
        graphId: 'bjsgraphs/components/bjs003/multiple-boxes',
        loader: () => import('../../bjsgraphs/components/bjs003/multiple-boxes').then(m => m.default)
      },

    'bjsgraphs/components/bjs004/shooting-boxes':
      {
        graphId: 'bjsgraphs/components/bjs004/shooting-boxes',
        loader: () => import('../../bjsgraphs/components/bjs004/shooting-boxes').then(m => m.default)
      },

    'bjsgraphs/components/bjs005/cloth':
      {
        graphId: 'bjsgraphs/components/bjs005/cloth',
        loader: () => import('../../bjsgraphs/components/bjs005/cloth').then(m => m.default)
      },

    'bjsgraphs/components/bjs006/softball':
      {
        graphId: 'bjsgraphs/components/bjs006/softball',
        loader: () => import('../../bjsgraphs/components/bjs006/softball').then(m => m.default)
      },

    'bjsgraphs/components/bjs007/simpleball':
      {
        graphId: 'bjsgraphs/components/bjs007/simpleball',
        loader: () => import('../../bjsgraphs/components/bjs007/simpleball').then(m => m.default)
      },

    'bjsgraphs/components/bjs008/centrifugal':
      {
        graphId: 'bjsgraphs/components/bjs008/centrifugal',
        loader: () => import('../../bjsgraphs/components/bjs008/centrifugal').then(m => m.default)
      },

    'bjsgraphs/components/bjs009/rotatingdisc':
      {
        graphId: 'bjsgraphs/components/bjs009/rotatingdisc',
        loader: () => import('../../bjsgraphs/components/bjs009/rotatingdisc').then(m => m.default)
      },

    'bjsgraphs/components/bjs010/spheresurface':
      {
        graphId: 'bjsgraphs/components/bjs010/spheresurface',
        loader: () => import('../../bjsgraphs/components/bjs010/spheresurface').then(m => m.default)
      },
};
