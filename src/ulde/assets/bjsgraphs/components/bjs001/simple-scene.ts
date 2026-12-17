import { Component, OnInit, AfterViewInit, Inject, PLATFORM_ID, ViewChild, ElementRef, OnDestroy, } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subscription } from 'rxjs';

import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import { ArcRotateCamera, Camera, HemisphericLight, MeshBuilder, Tools, Vector3, HavokPlugin, Space, StandardMaterial, Color3, Material, } from '@babylonjs/core';

import { EngineService, BjsService } from '../../services';
// import { EngineService, BjsService } from '@ulde/assets'; //no work?

@Component({
  selector: 'app-simple-scene',
  standalone: true,
  imports: [],
  templateUrl: './simple-scene.html',
  styleUrl: './simple-scene.scss'
})
export class SimpleScene implements OnInit, AfterViewInit, OnDestroy {

  exampleId = "eg01"
  title = `${this.exampleId}: Simple Scene`;

  // destroySignal = signal<boolean>(false);
  // private destroySub: Nullable<EffectRef> = null;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas: ElementRef<HTMLCanvasElement> = {} as ElementRef<HTMLCanvasElement>;

  private camera: ArcRotateCamera = {} as ArcRotateCamera;
  private light: HemisphericLight = {} as HemisphericLight;

  private havokPhysicsSubscription: Subscription = {} as Subscription;
  // private sceneDestroySubscription: Nullable<Subscription> = null;

  // private destroySignal = computed(() => this.sceneRegistry.destroySignal());

  constructor(
    private engineService: EngineService,
    private bjs: BjsService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }


  ngOnInit() { }

  ngAfterViewInit() {

    if (!isPlatformBrowser(this.platformId)) return;

    this.initializeEngineAndScene();

  }


  private async initializeEngineAndScene(): Promise<void> {

    await this.engineService.init(this.rendererCanvas.nativeElement, 1080, 700);
    this.subscribeToHavokPhysics();

  }


  private subscribeToHavokPhysics(): void {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      error: (er) => console.error(`Error ${this.title} subscribeToHavokPhysics()`, JSON.stringify(er)),
      complete: () => this.finalizeSceneSetup()
    });

  }


  private setupPhysics(hk: HavokPhysicsWithBindings): void {
    const havokPlugin = new HavokPlugin(true, hk);
    // Enable physics in the scene with gravity
    this.engineService.getScene()?.enablePhysics(new Vector3(0, -9.8, 0), havokPlugin);
    // console.log('HavokPhysics initialized:', hk);
  }



  private finalizeSceneSetup(): void {
    const scene = this.engineService.getScene();
    if (!scene) return;
    this.createScene();
    this.engineService.startRenderLoop();
  }

  ngOnDestroy(): void {

    if (this.havokPhysicsSubscription) {
      this.havokPhysicsSubscription?.unsubscribe();
    }

    this.engineService.dispose();

    console.log(`Debug ${this.title} ngOnDestroy completed`);

  }



  /**
   * https://playground.babylonjs.com/#Z8HTUN#1
   * @param canvasRef
   */
  private createScene() {

    const scene = this.engineService.getScene();
    const canvas = this.engineService.getCanvas();
    if (scene === null || canvas === null) return;

    // console.log(`Debug SimpleSceneComponent eg01 createScne`);    // This creates a light, aiming 0,1,0 - to the sky (non-mesh)
    var light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
    // Default intensity is 1. Let's dim the light a small amount
    light.intensity = 0.7;

    this.camera = new ArcRotateCamera("ArcRotateCamera", Tools.ToRadians(60), Tools.ToRadians(80), 10, new Vector3(0, 0, 0), scene);
    this.camera.attachControl(canvas, true);
    this.camera.lowerRadiusLimit = 1.0;
    this.camera.upperRadiusLimit = 5000;
    this.camera.pinchDeltaPercentage = 0.01;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.fov = Tools.ToRadians(45); // default
    this.camera.fovMode = Camera.FOVMODE_HORIZONTAL_FIXED;

    // Our built-in 'ground' shape.
    const groundSize = 5;
    const ground = MeshBuilder.CreateGround("ground", { width: groundSize, height: groundSize }, scene);
    const groundMat = new StandardMaterial("groundMat", scene);
    groundMat.diffuseColor = new Color3(0, 1, 1);
    groundMat.transparencyMode = Material.MATERIAL_ALPHATESTANDBLEND;
    groundMat.alpha = 0.3;
    ground.material = groundMat;

    const sphere = MeshBuilder.CreateSphere("sphere", { diameter: 2, segments: 16 }, scene);

    // // Move the sphere upward at 4 units
    // sphere.position.y = 1;

    // // Create a static box shape.
    // const groundAggregate = new PhysicsAggregate(ground, PhysicsShapeType.BOX, { mass: 0 }, this.scene);

    // // Create a sphere shape and the associated body. Size will be determined automatically.
    // const sphereAggregate = new PhysicsAggregate(sphere, PhysicsShapeType.SPHERE, { mass: 1, restitution: 0.75 }, this.scene);


    // World axis
    // this.bjs.worldAxis(this.scene, (size / 2) * 3 / 4, 0.05);
    const world = this.bjs.Axes((groundSize / 2) * 1, "Arial", 36, Space.WORLD, scene);

  }

}

export default SimpleScene;
