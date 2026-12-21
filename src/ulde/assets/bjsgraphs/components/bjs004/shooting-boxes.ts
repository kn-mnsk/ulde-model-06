// src/ulde/assets/bjsgraps/components/bjs004/shooting-boxes.ts

import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy
} from '@angular/core';

import {
  Tools,
  ArcRotateCamera,
  Camera,
  DirectionalLight,
  MeshBuilder,
  Scene,
  Vector3,
  Matrix,
  Texture,
  HavokPlugin,
  PhysicsAggregate,
  PhysicsShapeType,
  StandardMaterial,
  ShadowGenerator,
  Color3,
  Space,
  Material,
  Observer
} from '@babylonjs/core';
import * as GUI from "@babylonjs/gui"
import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import { Subscription, tap } from 'rxjs';

import {
  EngineService,
  BjsService
} from '../../services';
import { isBrowser } from '@ulde/tools';

@Component({
  selector: 'app-shooting-boxes',
  imports: [],
  templateUrl: './shooting-boxes.html',
  styleUrl: './shooting-boxes.scss'
})
export class ShootingBoxes
  implements OnInit, AfterViewInit, OnDestroy {

  static readonly graphId: string = 'bjs001';
  static readonly title = `${ShootingBoxes.graphId}: Shooting Boxes`;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas!: ElementRef<HTMLCanvasElement>;

  private camera!: ArcRotateCamera;
  private light!: DirectionalLight;
  private havokPhysicsSubscription!: Subscription;

  private auxClickSubscription!: Subscription;

  private textBlock: GUI.TextBlock = new GUI.TextBlock();

  constructor(
    private engineService: EngineService,
    private bjsService: BjsService,
  ) { }

  ngOnInit() { }

  ngAfterViewInit() {
    // Initialize BabylonJS engine only if the platform is the browser
    if (isBrowser()) {

      this.initializeEngineAndScene();

    }
  }

  private async initializeEngineAndScene(): Promise<void> {

    await this.engineService.init(
      this.rendererCanvas.nativeElement,
      1080,
      720
    );

    this.auxClickSubscription = this.engineService.getAuxClickObservable().
      pipe(
        tap(
          {
            complete: () => {
              // this.ball.dispose(true, true);
              // this.ballAggregate.dispose();
            }
          })
      ).
      subscribe({
        next: (event: MouseEvent) => {
          const scene = this.engineService.getScene();
          if (scene) {
            this.fireBall(
              scene,
              this.camera,
              this.textBlock
            );
          }
        }
      });

    this.subscribeToHavokPhysics();

  }

  private subscribeToHavokPhysics(): void {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      error: (er) => console.error(
        `Error ${ShootingBoxes.title} subscribeToHavokPhysics()`,
        er),
      complete: () => this.finalizeSceneSetup()
    });

  }

  private setupPhysics(
    hk: HavokPhysicsWithBindings
  ): void {

    const havokPlugin = new HavokPlugin(
      true,
      hk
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

    if (this.auxClickSubscription) {
      this.auxClickSubscription.unsubscribe();
    }

    // this is specific to this : how to remove onAfterRenderObservable callbacks
    this.engineService.getScene()?.onAfterRenderObservable.observers.forEach((o: Observer<Scene>) => this.engineService.getScene()?.onAfterRenderObservable.remove(o)); // does this work?

    this.engineService.dispose();

    console.log(`Debug ${ShootingBoxes.title} ngOnDestroy completed`);

  }

  /**
   * https://playground.babylonjs.com/#VSB2WG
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
      Tools.ToRadians(90),
      Tools.ToRadians(80), 60,
      new Vector3(0, 0, 0),
      scene
    );
    this.camera.attachControl(canvas, true);
    this.camera.lowerRadiusLimit = 1.0;
    this.camera.upperRadiusLimit = 1000;
    this.camera.pinchDeltaPercentage = 0.01;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.fov = Tools.ToRadians(45); // default
    this.camera.fovMode = Camera.FOVMODE_HORIZONTAL_FIXED;

    // Our built-in 'ground' shape.
    const size = 20;
    const ground = MeshBuilder.CreateGround(
      "ground",
      {
        width: size,
        height: size
      },
      scene
    );
    const groundMat = new StandardMaterial(
      "groundMat",
      scene)
      ;
    groundMat.diffuseColor = new Color3(0, 1, 1);
    groundMat.transparencyMode = Material.MATERIAL_ALPHATESTANDBLEND;
    groundMat.alpha = 0.3;
    ground.material = groundMat;
    ground.receiveShadows = true;

    // create physics objects from ground mesh
    const groundAggregate = new PhysicsAggregate(
      ground,
      PhysicsShapeType.BOX,
      {
        mass: 0,
        friction: 0.5,
        restitution: 0.5
      },
      scene
    );

    // Create crate material and crate box
    const boxMaterial = new StandardMaterial(
      "Box Material",
      scene
    );
    boxMaterial.diffuseTexture = new Texture(
      "ulde/assets/textures/babylonjs/crate.jpg",
      scene
    );

    const b = MeshBuilder.CreateBox(
      "box",
      {
        size: 1.0
      },
      scene);
    b.material = boxMaterial;
    b.isVisible = false;
    const boxes: any[] = [];

    let y = 1;
    let NUM_BOXES = 0;

    for (let j = 1; j <= 7; ++j) {
      for (let i = -5; i <= 5; ++i) {
        const box = b.createInstance("box" + i);
        boxes.push(box);
        box.position.x = i;
        box.position.y = y + 0.5;

        // Create crate physics object
        const boxAggregate = new PhysicsAggregate(
          box,
          PhysicsShapeType.BOX,
          {
            mass: 1,
            friction: 0.5,
            restitution: 0.6
          },
          scene
        );
        ++NUM_BOXES;
      }
      y++;
    }

    // Create a shadow generator
    const shadowGenerator = new ShadowGenerator(
      1024,
      this.light)
      ;
    shadowGenerator.setDarkness(0.5);
    boxes.forEach(box => shadowGenerator.addShadowCaster(box));

    window.setTimeout(() => {
      this.engineService.getScene()?.onAfterRenderObservable.add(() => {
        for (let i = 0; i < NUM_BOXES; ++i) {
          if (boxes[i].position.y < 0)
            shadowGenerator.removeShadowCaster(boxes[i]);
        }
      });
    }, 500);

    // GUI text setting on screen
    const ui = GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI");
    const stackPanel = new GUI.StackPanel("Panel");
    stackPanel.width = "60%";
    stackPanel.height = "35%";
    stackPanel.left = 0;
    stackPanel.top = 0;
    stackPanel.horizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    stackPanel.verticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
    stackPanel.background = "green";
    stackPanel.paddingBottom = "0";
    stackPanel.alpha = 0.4;
    ui.addControl(stackPanel);

    this.textBlock = new GUI.TextBlock();
    this.textBlock.text = ``;
    this.textBlock.fontSize = 15;
    this.textBlock.color = "white";
    this.textBlock.fontWeight = "bold";
    this.textBlock.paddingTop = 1;
    this.textBlock.paddingBottom = 1;
    this.textBlock.horizontalAlignment = GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    this.textBlock.verticalAlignment = GUI.Control.VERTICAL_ALIGNMENT_TOP;
    this.textBlock.height = "200px"; // Use fixed height
    stackPanel.addControl(this.textBlock);
    /**
     * By the way, how are they different, scene.onPointerDown = fireBall vs window.addEventListener("pointerdown", fireBall.bind(this));
      Great question! The two methods for handling events in JavaScript are indeed different and serve distinct purposes.

        1. scene.onPointerDown = fireBall
      Assigns a Single Handler: This approach assigns a single event handler to the onPointerDown property. If you assign another handler to the same property later, it will replace the existing one.

      Context: The context (this value) inside the handler function will depend on how the function is defined. If it's defined as an arrow function, it will inherit the context from where it was defined. If it's a regular function, the context will be the scene.

      2. window.addEventListener("pointerdown", fireBall.bind(this))
      Multiple Handlers: This approach allows you to add multiple event handlers for the same event type on the same element without overwriting any existing handlers.

      Context Binding: Using bind(this) ensures that the context (this value) inside the fireBall function is explicitly set to the desired context, which is particularly useful if you want to maintain the context of the class or object where the event handler is defined.

      Key Differences
      Flexibility: window.addEventListener is more flexible because it allows multiple event handlers for the same event type, while scene.onPointerDown supports only one handler at a time.

      Context Management: window.addEventListener("pointerdown", fireBall.bind(this)) provides explicit control over the context using bind, ensuring that the this value inside the handler function is what you expect.

      Example Scenarios
      Single Handler: Use scene.onPointerDown = fireBall when you need a single event handler for the onPointerDown event and don't anticipate needing multiple handlers.

      Multiple Handlers and Context Management: Use window.addEventListener("pointerdown", fireBall.bind(this)) when you need multiple event handlers for the same event or need to manage the context explicitly.

      Both methods are valid, but which one you choose depends on the specific requirements of your application.
          */

    // World axis
    const world = this.bjsService.Axes(
      (size / 2) * 1.0,
      "Arial",
      36,
      Space.WORLD,
      scene
    );

  }
  /**
   * Mouse down event to create and fire a new ball
   * @param scene
   * @param camera
   * @param ball
   * @param ballAggregate
   * @param ballmass
   * @param ballspeed
   * @param textblock
   */
  private fireBall(
    scene: Scene,
    camera: Camera,
    textblock: GUI.TextBlock
  ): void {

    // console.log(`Debug: eg04 fireBall begin, ballAggregate=`, ballAggregate);

    const ray = scene.createPickingRay(
      scene.pointerX,
      scene.pointerY,
      Matrix.Identity(),
      camera
    );

    const ballMass = 1;
    const ballRadius = 0.4;
    const ballSpeed = 100;

    const ball = MeshBuilder.CreateSphere(
      "sphere",
      {
        diameter: ballRadius * 2,
        segments: 16
      },
      this.engineService.getScene() ?? undefined
    );
    ball.receiveShadows = true;
    ball.isVisible = false;
    // Create our projectile sphere
    const ballMaterial = new StandardMaterial(
      "ballMat",
      this.engineService.getScene() ?? undefined
    );
    ballMaterial.diffuseColor = new Color3(1, 0, 0);

    ball.material = ballMaterial;

    // ballAggregate?.dispose();// dispose previous ball agregate
    ball.position = ray.origin;
    ball.isVisible = true;
    const ballAggregate = new PhysicsAggregate(
      ball,
      PhysicsShapeType.SPHERE,
      {
        mass: ballMass,
        friction: 0.5,
        restitution: 0.5
      }, scene
    );

    const vel = ray.direction.multiplyByFloats(
      ballSpeed,
      ballSpeed,
      ballSpeed
    );

    textblock.text = `Scene pointer:\n`;
    textblock.text += `  X: ${scene.pointerX}, Y:${scene.pointerY}\n`;
    textblock.text += `Ray:\n`;
    textblock.text += `  Origin: ${ray.origin}\n`;
    textblock.text += `  Direction: ${ray.direction}\n`;
    console.log(
      `Ray Origin: ${ray.origin},
      \nRay Direction: ${ray.direction}`
    );

    textblock.text += `\nball:\n`;
    textblock.text += `  Position: ${ball.position}\n`;
    textblock.text += `  Velocity: ${vel}`;
    console.log(`Ball Position: ${ball.position}, Velocity: ${vel}`);

    ballAggregate!.body.setLinearVelocity(vel); // Use body from PhysicsAggregate
    ballAggregate!.body.applyImpulse(
      vel,
      ball.absolutePosition
    ); // Use body from PhysicsAggregate

    console.log(`Debug: eg04 fireBall end, ballAggregate=`, ballAggregate);

  }

}

export default ShootingBoxes;
