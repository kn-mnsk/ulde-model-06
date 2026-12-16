// src/ulde/viewer/services/ulde-scene-registry,service.ts

import {
  Injectable,
  // signal,
  ComponentRef,
  ViewContainerRef,
  Type
} from '@angular/core';
// import { Routes } from '@angular/router';

// import fg from 'fast-glob';
// // import fs from 'fs';
// import path from 'path';

import { unslugify, unslugifyA, unslugifyB } from '@ulde/tools';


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

    // const test = await this.loaderA(graphId);

    //   console.log(
    //   `[UldeSceneRegistryService] loaderA()`,
    //   `\n\ttest result=`, test,
    // );

    this.injectedRef = vcr.createComponent(componentType);

    return this.injectedRef;
  }


  private async loader(graphId: string): Promise<Type<any>> {

    const list = graphId.split('/');

    const objectName = unslugifyB(list.at(-1) ?? null);

    console.log(
      `[UldeSceneRegistryService] loader()`,
      `\n\tlist=`, list,
      `\n\tobjectName=`, objectName,
    );

    // const url = `../../../assets/${graphId}.ts`;
    // const url = `../../../assets/graph/eg03/multiple-boxes.ts`;
    return import(`../../../assets/graph/eg03/multiple-boxes`).then(m =>
      m.MultipleBoxes
    );
  }

  // async loaderA(graphId: string): Promise<Object> {

  //   const file = fg.sync(`src/assets/${graphId}.ts`).join('');

  //   const baseName = path.basename(path.dirname(file));

  //   let componentName: string = "";
  //   baseName.split("-").forEach(ele => {
  //     componentName += ele.substring(0, 1).toUpperCase() + ele.substring(1);
  //   });


  //   const importPath = file.replace('src', '..\\..\\..\\').replace(/\\/g, '/').replace(".ts", "");


  //   const results = `() => import('${importPath}').then(m => m.${componentName})`;

  //   return Object(results);

  // }

}
