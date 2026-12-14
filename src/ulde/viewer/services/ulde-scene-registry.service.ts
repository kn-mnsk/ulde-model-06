import { Injectable, signal, ComponentRef, ViewContainerRef, Type } from '@angular/core';
import { Routes } from '@angular/router';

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
    id: string | null,
    vcr: ViewContainerRef
  ): Promise<ComponentRef<any> | null> {

    if (!id) return null;

    this.injectedRef?.destroy();
    vcr.clear();
    
    const componentType = await this.loader();
    this.injectedRef = vcr.createComponent(componentType);
    return this.injectedRef;
  }


private async loader(): Promise<Type<any>> {

return import('../../../assets/graph/eg03/multiple-boxes').then(m => m.MultipleBoxes);
}

}
