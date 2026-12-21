// src/ulde/viewer/services/ulde-scene-registry,service.ts

import {
  // signal,
  ComponentRef,
  Injectable,
  Type,
  ViewContainerRef
} from '@angular/core';
import { Router } from '@angular/router';

// import {
//   ULDE_BJSGRAPH_REGISTRY
// } from '@ulde/assets';
import { ULDE_BJSGRAPH_REGISTRY } from '../../assets/registries/bjsgraphs/bjsgraphs.registry';

@Injectable({
  providedIn: 'root',
})
export class UldeSceneRegistryService {

  constructor(
    private router: Router,
  ) { }


  private injectedRef: ComponentRef<any> | null = null;

  /** manage lifecycle more explicitly
   * Track and destroy previous component
   * @param id
   * @param vcr
   * @returns
   */
  async inject(
    graphId: string | null,
    vcr: ViewContainerRef
  ): Promise<ComponentRef<any> | null> {

    if (!graphId) return null;

    try {

      this.injectedRef?.destroy();
      vcr.clear();

      const componentType = await this.loader(graphId);

      this.injectedRef = vcr.createComponent(componentType);

      return this.injectedRef;

    } catch (err) {

      const ok = await this.router.navigate(
        ['/PageError'],
        {
          state: {
            title: `[ULdeSceneRegistryService] inject() error`,
            message: `Failed to load babylonjs component: ${graphId}`,
            error: `${err}`,
            url: ``
          }
        }
      );


      console.log(
        'Navigation result',
        ok
      );

      return null;  // throw new Error(`${err}`);

    }

  }


  private async loader(
    graphId: string
  ): Promise<Type<any>> {

    // console.log(
    //   `[]UldeScneRegistryService loader()`,
    //   `\n\tULDE_BJSGRAPH_REGISTRY`, ULDE_BJSGRAPH_REGISTRY
    // );
    return ULDE_BJSGRAPH_REGISTRY[graphId].loader();
    // return import('../../assets/bjsgraphs/components/bjs001/simple-scene').then(m => m.SimpleScene);
  }

}
