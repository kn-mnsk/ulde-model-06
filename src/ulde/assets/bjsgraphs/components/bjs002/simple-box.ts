// src/ulde/assets/bjsgraps/components/bjs002/simple-box.ts

import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy
} from '@angular/core';

import {
  ArcRotateCamera,
  Camera,
  DirectionalLight,
  MeshBuilder,
  Tools,
  Vector3,
  Texture,
  HavokPlugin,
  PhysicsAggregate,
  PhysicsShapeType,
  StandardMaterial,
  ShadowGenerator,
  Space,
  Color3,
  Material
} from '@babylonjs/core';
import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import { Subscription } from 'rxjs';

import {
  EngineService,
  BjsService
} from '../../services';
import { isBrowser } from '@ulde/tools';

@Component({
  selector: 'app-simple-box',
  imports: [],
  templateUrl: './simple-box.html',
  styleUrl: './simple-box.scss'
})
export class SimpleBox
  implements OnInit, AfterViewInit, OnDestroy {

  static readonly graphId: string = 'bjs001';
  static readonly title = `${SimpleBox.graphId}: Simple Box`;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas!: ElementRef<HTMLCanvasElement>;

  private camera!: ArcRotateCamera;
  private light!: DirectionalLight;

  private havokPhysicsSubscription!: Subscription;

  constructor(
    private engineService: EngineService,
    private bjsService: BjsService,
  ) { }

  ngOnInit() { }

  ngAfterViewInit() {
    // Initialize BabylonJS engine only if the platform is the browser
    if (!isBrowser()) return;

    this.initializeEngineAndScene();

  }

  private async initializeEngineAndScene(): Promise<void> {

    await this.engineService.init(
      this.rendererCanvas.nativeElement,
      1080,
      720
    );
    this.subscribeToHavokPhysics();

  }

  private subscribeToHavokPhysics(): void {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      error: (er) => console.error(
        `Error ${SimpleBox.title} subscribeToHavokPhysics()`,
        er
      ),
      complete: () => this.finalizeSceneSetup()
    });

  }

  private setupPhysics(
    hk: HavokPhysicsWithBindings): void {
    const havokPlugin = new HavokPlugin(
      true, hk
    );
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
      this.havokPhysicsSubscription.unsubscribe();
    }

    this.engineService.dispose();

    console.log(`Debug ${SimpleBox.title} ngOnDestroy completed`);

  }

  /**
   * https://playground.babylonjs.com/#KPZCU8
   * @param canvasRef
   */
  private createScene() {

    const scene = this.engineService.getScene();
    const canvas = this.engineService.getCanvas();
    if (
      scene === null ||
      canvas === null
    ) return;

    // This creates a light, aiming 0,1,0 - to the sky (non-mesh)
    this.light = new DirectionalLight(
      "sun",
      new Vector3(-1, -1, -1),
      scene
    );
    this.light.position = new Vector3(0, -10, 20);
    this.light.autoCalcShadowZBounds = true;
    this.light.autoUpdateExtends = true;

    this.camera = new ArcRotateCamera(
      "ArcRotateCamera",
      Tools.ToRadians(60),
      Tools.ToRadians(80), 30,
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
    const groundSize = 12;
    const ground = MeshBuilder.CreateGround(
      "ground",
      {
        width: groundSize,
        height: groundSize,
      }, scene
    );
    const groundMat = new StandardMaterial("groundMat", scene);
    groundMat.diffuseColor = new Color3(0, 1, 1);
    groundMat.transparencyMode = Material.MATERIAL_ALPHATESTANDBLEND;
    groundMat.alpha = 0.3;
    ground.material = groundMat
    ground.receiveShadows = true;

    //create our crate box
    const box = MeshBuilder.CreateBox("box");
    box.position.y = 2;

    //make crate material
    const boxMaterial = new StandardMaterial(
      "Box Material",
      scene
    );
    boxMaterial.diffuseTexture = new Texture(
      "ulde/assets/textures/babylonjs/crate.jpg",
      scene
    );
    box.material = boxMaterial;

    //make shadow generator
    var shadowGenerator = new ShadowGenerator(1024, this.light);
    shadowGenerator.useBlurExponentialShadowMap = true;
    shadowGenerator.addShadowCaster(box);
    shadowGenerator.setDarkness(0.5);

    // Create a box shape and the associated body. Size will be determined automatically.
    const boxAggregate = new PhysicsAggregate(
      box, PhysicsShapeType.BOX,
      {
        mass: 1,
        friction: 0.5,
        restitution: 0.5
      },
      scene
    );

    // Create a static box shape.
    const groundAggregate = new PhysicsAggregate(
      ground,
      PhysicsShapeType.BOX,
      {
        mass: 0,
        friction: 0.5,
        restitution: 0.5
      },
      scene);

    // World axis
    const world = this.bjsService.Axes(
      (groundSize / 2) * 1.0,
      "Arial", 36,
      Space.WORLD,
      scene
    );
  }

}

export default SimpleBox;
