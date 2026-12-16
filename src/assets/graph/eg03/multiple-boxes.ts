import { Component, OnInit, AfterViewInit, Inject, PLATFORM_ID, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Subscription } from 'rxjs';

import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import { ArcRotateCamera, Camera, DirectionalLight, MeshBuilder, Tools, Vector3, Texture, HavokPlugin, PhysicsAggregate, PhysicsShapeType, StandardMaterial, ShadowGenerator, Space, Color3, Material } from '@babylonjs/core';

import { EngineService } from '../engine.service';
import { BjsService } from '../bjs.service';

@Component({
  selector: 'app-multiple-boxes',
  imports: [],
  templateUrl: './multiple-boxes.html',
  styleUrl: './multiple-boxes.scss'
})
export class MultipleBoxes implements OnInit, AfterViewInit, OnDestroy {

  exampleId = "eg03"
  title = `${this.exampleId}: Multiple Boxes`;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas: ElementRef<HTMLCanvasElement> = {} as ElementRef<HTMLCanvasElement>;

  private camera: ArcRotateCamera = {} as ArcRotateCamera;
  private light: DirectionalLight = {} as DirectionalLight;

  private havokPhysicsSubscription: Subscription = {} as Subscription;

  constructor(
    private engineService: EngineService,
    private bjs: BjsService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit() { }

  async ngAfterViewInit() {
    // Initialize BabylonJS engine only if the platform is the browser
    if (isPlatformBrowser(this.platformId)) {

      await this.initializeEngineAndScene();

    }
  }

  private async initializeEngineAndScene(): Promise<void> {

    await this.engineService.init(this.rendererCanvas.nativeElement, 1080, 720);
    await this.subscribeToHavokPhysics();

    // console.log(`[MultipleBoxes] initializeEngineAndScene() ended`);

  }

  private async subscribeToHavokPhysics(): Promise<void> {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      error: (er) => {
        console.error(
          `Error ${this.title} subscribeToHavokPhysics()\n\t`,
          JSON.stringify(er)
        );
      },
      complete: () => this.finalizeSceneSetup()
    });

  }

  private setupPhysics(hk: HavokPhysicsWithBindings): void {

    // console.log(`[MultipleBoxes] setupPhysics() begin`);
    const havokPlugin = new HavokPlugin(true, hk);
    // Enable physics in the scene with gravity
    this.engineService.getScene()?.enablePhysics(new Vector3(0, -9.8, 0), havokPlugin);
    // console.log('HavokPhysics initialized:', hk);
    // console.log(`[MultipleBoxes] setupPhysics() end`);
  }

  private finalizeSceneSetup(): void {
    const scene = this.engineService.getScene();
    if (!scene) return;
    this.createScene();
    this.engineService.startRenderLoop();

    // console.log(`[MultipleBoxes] finalizeSceneSetup() ended`);
  }


  ngOnDestroy(): void {

    if (this.havokPhysicsSubscription) {
      this.havokPhysicsSubscription?.unsubscribe();
    }

    // this is specific to this : how to remove onAfterRenderObservable callbacks
    this.engineService.getScene()?.onAfterRenderObservable.observers.forEach(o => this.engineService.getScene()?.onAfterRenderObservable.remove(o)); // does this work?

    this.engineService.dispose();

    console.log(`Debug ${this.title} ngOnDestroy completed`);


  }

  /**
   * https://playground.babylonjs.com/#8P4W9T
   * @param canvasRef
   */
  private createScene() {

    const scene = this.engineService.getScene();
    const canvas = this.engineService.getCanvas();
    if (scene === null || canvas === null) return;

    // This creates a light, aiming 0,1,0 - to the sky (non-mesh)
    this.light = new DirectionalLight("sun", new Vector3(-1, -1, -1), scene);
    this.light.position = new Vector3(0, -10, 20);
    this.light.autoCalcShadowZBounds = true;
    this.light.autoUpdateExtends = true;

    this.camera = new ArcRotateCamera("ArcRotateCamera", Tools.ToRadians(60), Tools.ToRadians(80), 40, new Vector3(0, 0, 0), scene);
    this.camera.attachControl(canvas, true);
    this.camera.lowerRadiusLimit = 1.0;
    this.camera.upperRadiusLimit = 1000;
    this.camera.pinchDeltaPercentage = 0.01;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.fov = Tools.ToRadians(45); // default
    this.camera.fovMode = Camera.FOVMODE_HORIZONTAL_FIXED;


    // Our built-in 'ground' shape.
    const size = 15;
    const ground = MeshBuilder.CreateGround("ground", { width: size, height: size, }, scene);
    const groundMat = new StandardMaterial("groundMat", scene);
    groundMat.diffuseColor = new Color3(0, 1, 1);
    groundMat.transparencyMode = Material.MATERIAL_ALPHATESTANDBLEND;
    groundMat.alpha = 0.3;
    ground.material = groundMat;
    ground.receiveShadows = true;

    //make shadow generator
    var shadowGenerator = new ShadowGenerator(1024, this.light);
    shadowGenerator.useBlurExponentialShadowMap = true;
    shadowGenerator.setDarkness(0.5);

    // Create a static box shape from ground mesh
    const groundAggregate = new PhysicsAggregate(ground, PhysicsShapeType.BOX, { mass: 0, friction: 0.5, restitution: 0.5 }, scene);

    //create crate material and crate box
    const boxMaterial = new StandardMaterial("Box Material", scene);
    boxMaterial.diffuseTexture = new Texture("assets/physics/textures/babylonphysicstutorials/crate.jpg", scene);

    const NUM_BOXES = 8;
    const b = MeshBuilder.CreateBox("box");
    b.material = boxMaterial;
    b.isVisible = false;
    const boxes: any[] = [];

    for (let i = 0; i < NUM_BOXES; ++i) {
      const box = b.createInstance("box" + i);
      shadowGenerator.addShadowCaster(box);
      boxes.push(box);
      box.position.y = 10 + 2 * i;
      //create crate physics object
      new PhysicsAggregate(box, PhysicsShapeType.BOX, { mass: 1, friction: 0.5, restitution: 0.7 }, scene);

    }

    window.setTimeout(() => {
      this.engineService.getScene()?.onAfterRenderObservable.add(() => {
        for (var i = 0; i < NUM_BOXES; ++i) {
          if (boxes[i].position.y < 0)
            shadowGenerator.removeShadowCaster(boxes[i]);
        }
      }
      )
    }, 500);

    // World axis
    // this.bjs.worldAxis(this.scene, (size / 2) * 3 / 4, 0.05);
    const world = this.bjs.Axes((size / 2) * 1.0, "Arial", 36, Space.WORLD, scene);

  }

}
