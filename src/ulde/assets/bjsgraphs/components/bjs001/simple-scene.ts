// src/ulde/assets/bjsgraps/components/bjs001/simple-scene.ts

import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy,
} from '@angular/core';

import { Subscription } from 'rxjs';

import {
  ArcRotateCamera,
  Camera,
  HemisphericLight,
  MeshBuilder,
  Tools,
  Vector3,
  HavokPlugin,
  Space,
  StandardMaterial,
  Color3,
  Material,
} from '@babylonjs/core';
import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import {
  EngineService,
  BjsService
} from '../../services';
import { isBrowser } from '@ulde/tools';

@Component({
  selector: 'app-simple-scene',
  standalone: true,
  imports: [],
  templateUrl: './simple-scene.html',
  styleUrl: './simple-scene.scss'
})
export class SimpleScene
  implements OnInit, AfterViewInit, OnDestroy {

  static readonly graphId: string = 'bjs001';
  static readonly title = `${SimpleScene.graphId}: Simple Scene`;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas!: ElementRef<HTMLCanvasElement>;

  private camera!: ArcRotateCamera;
  private light!: HemisphericLight;

  private havokPhysicsSubscription!: Subscription;

  constructor(
    private engineService: EngineService,
    private bjsService: BjsService,
  ) { }


  ngOnInit() { }

  ngAfterViewInit() {

    if (!isBrowser()) return;

    this.initializeEngineAndScene();

  }

  private async initializeEngineAndScene(): Promise<void> {

    await this.engineService.init(
      this.rendererCanvas.nativeElement,
      1080,
      700
    );
    this.subscribeToHavokPhysics();

  }

  private subscribeToHavokPhysics(): void {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      error: (er) => console.error(
        `Error ${SimpleScene.title} subscribeToHavokPhysics()`,
        er
      ),
      complete: () => this.finalizeSceneSetup()
    });

  }

  private setupPhysics(
    hk: HavokPhysicsWithBindings
  ): void {

    const havokPlugin = new HavokPlugin(true, hk);
    // Enable physics in the scene with gravity
    this.engineService.getScene()?.enablePhysics(
      new Vector3(0, -9.8, 0),
      havokPlugin
    );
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

    console.log(`Debug ${SimpleScene.title} ngOnDestroy completed`);

  }



  /**
   * https://playground.babylonjs.com/#Z8HTUN#1
   * @param canvasRef
   */
  private createScene() {

    const scene = this.engineService.getScene();
    const canvas = this.engineService.getCanvas();
    if (
      scene === null ||
      canvas === null
    ) return;

    // console.log(`Debug SimpleSceneComponent eg01 createScne`);    // This creates a light, aiming 0,1,0 - to the sky (non-mesh)
    var light = new HemisphericLight(
      "light",
      new Vector3(0, 1, 0),
      scene
    );
    // Default intensity is 1. Let's dim the light a small amount
    light.intensity = 0.7;

    this.camera = new ArcRotateCamera(
      "ArcRotateCamera",
      Tools.ToRadians(60),
      Tools.ToRadians(80), 10,
      new Vector3(0, 0, 0),
      scene
    );
    this.camera.attachControl(canvas, true);
    this.camera.lowerRadiusLimit = 1.0;
    this.camera.upperRadiusLimit = 5000;
    this.camera.pinchDeltaPercentage = 0.01;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.fov = Tools.ToRadians(45); // default
    this.camera.fovMode = Camera.FOVMODE_HORIZONTAL_FIXED;

    // Our built-in 'ground' shape.
    const groundSize = 5;
    const ground = MeshBuilder.CreateGround(
      "ground",
      {
        width: groundSize,
        height: groundSize
      },
      scene
    );
    const groundMat = new StandardMaterial(
      "groundMat",
      scene
    );
    groundMat.diffuseColor = new Color3(0, 1, 1);
    groundMat.transparencyMode = Material.MATERIAL_ALPHATESTANDBLEND;
    groundMat.alpha = 0.3;
    ground.material = groundMat;

    const sphere = MeshBuilder.CreateSphere(
      "sphere",
      {
        diameter: 2,
        segments: 16
      },
      scene
    );

    // // Move the sphere upward at 4 units
    // sphere.position.y = 1;

    // // Create a static box shape.
    // const groundAggregate = new PhysicsAggregate(ground, PhysicsShapeType.BOX, { mass: 0 }, this.scene);

    // // Create a sphere shape and the associated body. Size will be determined automatically.
    // const sphereAggregate = new PhysicsAggregate(sphere, PhysicsShapeType.SPHERE, { mass: 1, restitution: 0.75 }, this.scene);


    // World axis
    const world = this.bjsService.Axes(
      (groundSize / 2) * 1, "Arial",
      36,
      Space.WORLD,
      scene
    );

  }

}

export default SimpleScene;
