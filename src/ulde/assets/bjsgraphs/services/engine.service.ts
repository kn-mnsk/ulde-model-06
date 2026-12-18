// src/ulde/assets/bjsgraphs/services/ulde-scene-registry.service.ts

import {
  Injectable,
  // Inject,
  NgZone,
  // PLATFORM_ID,
  // Signal
} from '@angular/core';

// import {
//   isPlatformBrowser
// } from '@angular/common';

import {
  Engine,
  Nullable,
  Scene,
  WebGPUEngine,
  Color4
} from '@babylonjs/core';

import HavokPhysics, {
  HavokPhysicsWithBindings,
} from "@babylonjs/havok";

import {
  fromEvent,
  from,
  Observable,
  Subscription
} from 'rxjs';

import { isBrowser } from '@ulde/tools';


@Injectable({ providedIn: 'root' })
export class EngineService {

  private engine: Engine | WebGPUEngine | null = null;
  private scene: Scene | null = null;
  private canvas: HTMLCanvasElement | null = null;

  private pointerDownObservable!: Observable<PointerEvent>;// = {} as Observable<PointerEvent>;
  private auxClickObservable!: Observable<MouseEvent>;// = {} as Observable<MouseEvent>;
  private keyDwonObservable!: Observable<KeyboardEvent>;// = {} as Observable<KeyboardEvent>;
  private resizeObservable!: Observable<UIEvent>;// = {} as Observable<UIEvent>;
  // private animateObservable: Observable<Event> = {} as Observable<Event>;
  private havokPysicsObserbable!: Observable<HavokPhysicsWithBindings>;// = {} as Observable<HavokPhysicsWithBindings>;

  constructor(
    private ngZone: NgZone,
    // @Inject(PLATFORM_ID) private platformId: Object,
  ) {

    // if (isPlatformBrowser(this.platformId)) {
    if (isBrowser()) {
      // Initialize Observable
      this.pointerDownObservable = fromEvent<PointerEvent>(window, "ponterdown");
      this.auxClickObservable = fromEvent<MouseEvent>(window, "auxclick");
      this.keyDwonObservable = fromEvent<KeyboardEvent>(window, "keydown");
      this.resizeObservable = fromEvent<UIEvent>(window, "resize");
      // this.animateObservable = fromEvent<Event>(document, "DOMContentLoaded");
      this.havokPysicsObserbable = from(HavokPhysics({
        locateFile: (file) => {
          // console.log(`file=`, `"assets/${file}"`);
          return `assets/${file}`;
        }
      }));
    }
  }

  async init(canvas: HTMLCanvasElement, width: number, height: number, engineType?: typeof WebGPUEngine) {

    this.canvas = canvas;
    this.canvas.width = width;
    this.canvas.height = height;

    // console.log(`Debug EngineService init canvas`, this.canvas);

    try {
      if (engineType === undefined) {
        this.engine = new Engine(this.canvas, true);
        this.scene = new Scene(this.engine);
        this.scene.clearColor = new Color4(0.6, 0.6, 0.6, 1); // default

      } else {
        // console.log(`Debug EngineService WebGPUEngine to be used`);
        this.engine = new WebGPUEngine(this.canvas);

        await this.engine.initAsync();

        this.scene = new Scene(this.engine);
        this.scene.clearColor = new Color4(0.6, 0.6, 0.6, 1);

        // console.log(`Debug EngineService init WebGPUEngine scene=`, this.scene);

      }

      this.subscribeCommonObservableEvents();

    } catch (error) {
      console.error("Failed to initialize the engine or scene", error);
    }

  }

  getEngine(): Engine | WebGPUEngine | null {
    return this.engine;
  }

  getScene(): Scene | null {
    return this.scene;
  }

  getCanvas(): HTMLCanvasElement | null {
    return this.canvas;
  }

  dispose(): void {

    this.unsubscribeCommonObservableEvents();

    this.engine?.stopRenderLoop();
    this.engine?.dispose();

    this.scene?.stopAllAnimations();
    this.scene?.dispose();

    this.canvas?.remove();

    this.engine = null;
    this.scene = null;
    this.canvas = null;

  }

  getPointerDownObservable(): Observable<PointerEvent> {
    return this.pointerDownObservable;
  }
  getAuxClickObservable(): Observable<MouseEvent> {
    return this.auxClickObservable;
  }
  private getKeyDownObservable(): Observable<KeyboardEvent> {
    return this.keyDwonObservable;
  }
  // private keyDownSubscription: Subscription = {} as Subscription;
  private keyDownSubscription: Nullable<Subscription> = null;

  private getResizeObservable(): Observable<UIEvent> {
    return this.resizeObservable;
  }
  // private resizeSubscription: Subscription = {} as Subscription;
  private resizeSubscription: Nullable<Subscription> = null;

  // private getAnimateObservable(): Observable<Event> {
  //   return this.animateObservable;
  // }
  // private animateSubscription: Subscription = {} as Subscription;

  getHavokPhysicsObserbable(): Observable<HavokPhysicsWithBindings> {
    return this.havokPysicsObserbable;
  }


  private subscribeCommonObservableEvents(): void {

    this.keyDownSubscription = this.getKeyDownObservable().subscribe((event: KeyboardEvent) => {
      this.toggleInspector(event);
    });
    this.resizeSubscription = this.getResizeObservable().subscribe((event: UIEvent) => {
      this.onWindowResize();
    });
    // this.animateSubscription = this.getAnimateObservable().subscribe((event: Event) => {
    //   this.startRenderLoop(engine, scene);
    // });

  }


  private unsubscribeCommonObservableEvents(): void {

    if (this.keyDownSubscription !== null) {
      this.keyDownSubscription.unsubscribe();
    }
    if (this.resizeSubscription !== null) {
      this.resizeSubscription.unsubscribe();
    }
    // if (this.animateSubscription) {
    //   this.animateSubscription.unsubscribe();

    // }

  }

  // // depricated
  // public startRenderLoopSignal(engine: Engine | WebGPUEngine | null, scene: Scene | null, isReadyToRenderSignal: Signal<boolean>): void {

  //   if (engine === null || scene === null) return;
  //   this.ngZone.runOutsideAngular(() => {
  //     engine.runRenderLoop(() => {
  //       if (isReadyToRenderSignal()) {
  //         // console.log('Rendering frame...');
  //         scene.render();
  //       }
  //     });
  //   });

  // }

  startRenderLoop(): void {
    const engine = this.getEngine();
    const scene = this.getScene();
    if (engine === null || scene === null) return;
    this.ngZone.runOutsideAngular(() => {
      // console.log('Starting render loop scene ready=', scene.isReady());

      engine.runRenderLoop(() => {
        //  console.log('Rendering frame...'); // debug
        scene.render()
      });

    });
  }

  // startRenderLoopOld(): void {
  //   const engine = this.getEngine();
  //   const scene = this.getScene();
  //   if (engine === null || scene === null) return;

  //   // console.log('Starting render loop scene ready=', scene.isReady());

  //   engine.runRenderLoop(() => {
  //     //  console.log('Rendering frame...'); // debug
  //     scene.render()
  //   });

  // }

  private toggleInspector(event: KeyboardEvent): void {

    const scene = this.scene;
    if (scene === null) return;

    if (event.ctrlKey && event.key === 'i') {
      import("@babylonjs/inspector").then((Inspector) => {
        if (Inspector.Inspector.IsVisible) {
          Inspector.Inspector.Hide();
        } else {
          Inspector.Inspector.Show(scene, { embedMode: true });
        }
      });
    }

  }

  private onWindowResize(): void {

    this.engine?.resize();

  }


}
