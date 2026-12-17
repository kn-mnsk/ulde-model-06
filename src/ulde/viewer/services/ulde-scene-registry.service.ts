// src/ulde/viewer/services/ulde-scene-registry,service.ts

import {
  // signal,
  ComponentRef,
  Injectable,
  Type,
  ViewContainerRef
} from '@angular/core';
// import { Routes } from '@angular/router';

import { ULDE_BJSGRAPH_REGISTRY } from '@ulde/assets/registries';



@Injectable({
  providedIn: 'root',
})
export class UldeSceneRegistryService {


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

    this.injectedRef?.destroy();
    vcr.clear();

    const componentType = await this.loader(graphId);

    this.injectedRef = vcr.createComponent(componentType);

    return this.injectedRef;
  }


  private async loader(graphId: string): Promise<Type<any>> {

    
    return ULDE_BJSGRAPH_REGISTRY[graphId].loader();
  }

}
