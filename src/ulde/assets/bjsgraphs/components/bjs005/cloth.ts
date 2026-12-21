// src/ulde/assets/bjsgraps/components/bjs005/cloth.ts

import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy,
  // NgZone
} from '@angular/core';

import {
  WebGPUEngine,
  Mesh,
  Camera,
  ArcRotateCamera,
  DirectionalLight,
  Tools,
  MeshBuilder,
  Scene,
  Vector3,
  Texture,
  HavokPlugin,
  PhysicsAggregate,
  PhysicsShapeType,
  StandardMaterial,
  ShadowGenerator,
  Color3,
  PhysicsBody,
  DistanceConstraint,
  VertexBuffer,
  VertexData,
  TransformNode,
  Nullable,
  FloatArray,
  Observer,
  IndicesArray,
  IBasePhysicsCollisionEvent,
  Space,
  EventState,
  Material
} from '@babylonjs/core';
import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import { Observable, Subscription } from 'rxjs';

import {
  EngineService,
  BjsService
} from '../../services';
import { isBrowser } from '@ulde/tools';


interface MeshMetadata {
  isRigged: boolean,
  linked: {
    index: number,
    distance: number,
    constaint: DistanceConstraint
  }[], // indices of clothSpheres elements, which are linked by havokPhysics constraint, and distances between itself and its linked ones for later use
  initialPosition: Vector3,
  aggregate: PhysicsAggregate // for PhysicsAggreagte of s
};

@Component({
  selector: 'app-cloth',
  imports: [],
  templateUrl: './cloth.html',
  styleUrl: './cloth.scss'
})
export class Cloth
  implements OnInit, AfterViewInit, OnDestroy {

  exampleId = "eg05";
  title = `${this.exampleId}: Cloth`;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas!: ElementRef<HTMLCanvasElement>;

  private camera!: ArcRotateCamera;
  private light!: DirectionalLight;
  private havokPhysicsSubscription!: Subscription;
  private havokPlugin!: HavokPlugin;

  public ballPosition = new Vector3(0, 8, 0); // default

  private ball!: Mesh; // fire ball
  // private ballBody!: PhysicsBody;// fireball aggregate
  // private ballAggregate!: PhysicsAggregate; // Array to track physics aggregates
  private balls: Mesh[] = []; // Array to track fire balls
  private totalNumUnriggedVertices: number = 0;
  private numRiggedVertices: number = 0;
  private totalNumRiggedVertices: number = 0;
  private clothSphereMass: number = 0.3;
  private fireBallMass: number = 2;

  private CoT!: TransformNode;;
  private cloth: Mesh = {} as Mesh;
  // private clothAggregate!: PhysicsAggregate;
  private clothPositionKind: Nullable<FloatArray> = [];
  private clothIndices: Nullable<IndicesArray> = [];
  private clothSpheresContainer: Mesh[] = [];
  public clothPosition: Vector3 = new Vector3(0, 5, 0);
  public clothLowestPosition: Vector3 = this.clothPosition.clone();
  // private clothCollideObserver!: Observer<Mesh>;

  private initDistanceConstraint(
    bodyA: PhysicsBody,
    bodyB: PhysicsBody,
    constraint: DistanceConstraint
  ): void {
    this.havokPlugin.initConstraint(
      constraint,
      bodyA,
      bodyB,
    )
  }

  public numFiredBalls: number | undefined = 0;
  public gravity: Vector3 | undefined = new Vector3(0, -9.8, 0); // default

  private auxClickSubscription: Subscription | null = null;

  constructor(
    private engineService: EngineService,
    private bjsService: BjsService,
    // private ngZone: NgZone,
  ) { }

  ngOnInit() { }


  /** error happens
   * https://angular.dev/errors/NG0100
   */
  async ngAfterViewInit() {
    // Initialize BabylonJS engine only if the platform is the browser
    if (isBrowser()) {

      this.initializeEngineAndScene();

    }
  }

  private async initializeEngineAndScene(): Promise<void> {

    await this.engineService.init(
      this.rendererCanvas.nativeElement,
      1080,
      720,
      WebGPUEngine
    );
    this.subscribeToHavokPhysics();
  }

  private subscribeToHavokPhysics(): void {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      complete: () => this.finalizeSceneSetup()
    });

  }

  private setupPhysics(hk: HavokPhysicsWithBindings): void {
    this.havokPlugin = new HavokPlugin(
      true,
      hk
    );
    this.engineService.getScene()?.enablePhysics(
      this.gravity,
      this.havokPlugin
    );
    // Optional: tune physics here
  }

  private finalizeSceneSetup(): void {
    const scene = this.engineService.getScene();
    if (!scene) return;

    scene.onBeforeRenderObservable.add((eventData: Scene, eventState:EventState) => this.syncClothVertices(
      eventData,
      eventState
    ));
    scene.onAfterPhysicsObservable.add(() => this.updatePhysicsInfo());

    this.createScene();
    this.engineService.startRenderLoop();
  }

  private syncClothVertices(
    eventData: Scene,
    eventState: EventState
  ): void {
    // this.havokPlugin._hknp.HP_World_Step(this.havokPlugin.world, 1 / 60); // Step the physics simulation with the desired time step

    // allign cloth vertex data to spheres vertex data
    const positions: number[] = this.clothSpheresContainer.flatMap((s: Mesh) =>
      [s.position.x, s.position.y, s.position.z]
    );

    this.cloth.setVerticesData(
      VertexBuffer.PositionKind,
      positions,
      true)
      ;
    const normals: number[] = [];
    VertexData.ComputeNormals(
      positions,
      this.cloth.getIndices(),
      normals
    );
    this.cloth.setVerticesData(
      VertexBuffer.NormalKind,
      normals,
      true
    );
    this.cloth.refreshBoundingInfo();

    // this.clothAggregate.dispose();
    // this.clothAggregate = new PhysicsAggregate(this.cloth, PhysicsShapeType.BOX, { mass: 0, friction: 0.5, restitution: 0.5 }, this.scene);

    this.updatePhysicsInfo();

    // https://forum.babylonjs.com/t/havok-set-position-of-physics-body/40201

    // https://forum.babylonjs.com/t/havok-understanding-synctransform-in-havokplugin-ts-source/51565Body
    // this.havokPlugin.syncTransform(this.clothAggregate.body, this.cloth);
    // this.clothAggregate.body.transformNode.position = this.cloth.getAbsolutePosition();
    // console.log(`Debug: CoT position=`, this.CoT.position);

    // console.log(`Debug: updatePhysicsInfo .onAfterRenderObservable`);

  }

  ngOnDestroy(): void {

    if (this.havokPhysicsSubscription) {
      this.havokPhysicsSubscription.unsubscribe();
    }

    if (this.auxClickSubscription) {
      this.auxClickSubscription.unsubscribe();
    }

    // this is specific to this : how to remove onAfterRenderObservable callbacks
    this.engineService.getScene()?.onBeforeRenderObservable.observers.forEach((o: Observer<Scene>) => o.remove()); // does this work?
    this.engineService.getScene()?.onAfterRenderObservable.observers.forEach((o: Observer<Scene>)  => o.remove()); // does this work?


    if (this.ball) {
      this.ball.dispose();
    }

    this.clearFireBalls();

    if (this.clothSpheresContainer) {
      this.clothSpheresContainer.forEach(s => {
        s.dispose();
      })
      this.clothSpheresContainer.length = 0;
    }

    this.engineService.dispose();

    console.log(`Debug ${this.title} ngOnDestroy completed`);

  }

  /** References to Examples
   * https://www.babylonjs-playground.com/#0BS5U0#0
   *
   * https://github.com/BabylonJS/Documentation/tree/master/content/features/featuresDeepDive/physics/v2
   *
   * https://mmmovania.blogspot.com/2014/04/havok-physics-engine-tutorial-series.html
   *
   * https://github.com/Dexesttp/physics-project
   *
   * https://github.com/mmmovania/HavokPhysicsTutorials/tree/master
   *
   ** Cube with Slider https://playground.babylonjs.com/#9N9MF5#3

   * canvasRef https://playground.babylonjs.com/#19II2Y#7
   *
   * https://doc.babylonjs.com/legacy/physics/softBodies
   * https://playground.babylonjs.com/#8IJ09P#10
   *
   * // https://forum.babylonjs.com/t/havok-spring-joints/40997
   * //https://forum.babylonjs.com/t/havok-spring-joints/40997/2
   *
   * // https://playground.babylonjs.com/#0GNRK9#12 (No Rendering due to errors?)
   *
   * BabylonJS V2
   * Document https://doc.babylonjs.com/features/featuresDeepDive/physics
   * Tutorial https://github.com/BabylonJS/Documentation/tree/master/content/features/featuresDeepDive/physics/v2
   * *https://github.com/BabylonJS/Documentation/blob/master/content/features/featuresDeepDive/physics/v2/constraints.md#examples

  //https://doc.babylonjs.com/features/featuresDeepDive/physics/constraints
  * https://playground.babylonjs.com/#NAMYYQ#2
  * https://playground.babylonjs.com/#RMF5CJ
  * https://playground.babylonjs.com/#EXL6K#9

  * https://softbody-demo.dot-sine.com/

   https://github.com/Dexesttp/physics-project/tree/master

   https://github.com/mmmovania/HavokPhysicsTutorials/tree/master
*/

  private createScene() {

    // console.log(`Debug ${this.title} createScne`);

    const scene = this.engineService.getScene();
    const canvas = this.engineService.getCanvas();

    if (
      scene === null ||
      canvas === null
    ) return;

    // This creates a light, aiming 0,1,0 - to the sky (non-mesh)
    const lightDirection = new Vector3(-1, -1, 0)
    this.light = new DirectionalLight(
      "sun",
      lightDirection,
      scene
    );
    // this.light = new HemisphericLight("sun", new Vector3(-1, -1, -1), this.scene);
    this.light.position = new Vector3(0, 0, 0);
    this.light.autoCalcShadowZBounds = true;
    this.light.autoUpdateExtends = true;

    this.camera = new ArcRotateCamera(
      "ArcRotateCamera",
      Tools.ToRadians(90),
      Tools.ToRadians(80),
      60,
      new Vector3(0, 3, 0),
      scene
    );
    this.camera.attachControl(canvas, true);
    this.camera.lowerRadiusLimit = 1.0;
    this.camera.upperRadiusLimit = 1000;
    this.camera.pinchDeltaPercentage = 0.01;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.fov = Tools.ToRadians(45); // default
    this.camera.fovMode = Camera.FOVMODE_HORIZONTAL_FIXED;

    const shadowGenerator = new ShadowGenerator(1024, this.light);
    shadowGenerator.setDarkness(0.6);

    this.CoT = new TransformNode("root", scene);
    // this.CoT.setAbsolutePosition(this.clothPosition);

    const groundSize = 30
    const ground = MeshBuilder.CreateGround(
      "ground",
      {
        width: groundSize,
        height: groundSize
      },
      scene
    );
    ground.position = new Vector3(0, 0, 0);
    const groundMat = new StandardMaterial("groundMat", scene);
    groundMat.diffuseColor = new Color3(0, 1, 1);
    groundMat.transparencyMode = Material.MATERIAL_ALPHATESTANDBLEND;
    groundMat.alpha = 0.3;
    groundMat.backFaceCulling = false;
    ground.material = groundMat;

    // this.CoT.position = new Vector3(0, -5, 0);
    // ground.parent = this.CoT;
    // ground.isVisible = false; // for debug

    ground.receiveShadows = true;
    new PhysicsAggregate(
      ground,
      PhysicsShapeType.BOX,
      {
        mass: 0,
        friction: 0.5,
        restitution: 0.5
      },
      scene
    );

    //create cloth by builtin ground, as softbody
    const clothSize = 10;
    const subDivisions = 39;
    this.numRiggedVertices = subDivisions + 1;
    this.totalNumRiggedVertices = (this.numRiggedVertices - 1) * 4;
    this.totalNumUnriggedVertices = (subDivisions + 1) * (subDivisions + 1) - this.totalNumRiggedVertices;

    this.cloth = MeshBuilder.CreateGround(
      "cloth",
      {
        width: clothSize,
        height: clothSize,
        subdivisions: subDivisions,
      },
      scene
    );
    const material = new StandardMaterial("clothMat", scene);
    const flagTexture = new Texture(
      "ulde/assets/textures/babylonjs/cloth_pattern.png"
    );
    material.diffuseTexture = flagTexture;
    material.backFaceCulling = false;
    // material.emissiveColor = new Color3(0.12, 0.62, 0.71);
    this.cloth.material = material;
    this.cloth.isPickable = false;
    this.cloth.isVisible = true;
    this.cloth.receiveShadows = true;
    this.cloth.parent = this.CoT;
    // this.cloth.setAbsolutePosition(this.clothPosition); // debug
    // this.cloth.position = this.clothPosition.clone(); // debug

    shadowGenerator.addShadowCaster(this.cloth);
    this.clothPositionKind = this.cloth.getVerticesData(
      VertexBuffer.PositionKind
    );
    this.clothIndices = this.cloth.getIndices();
    // console.log(`Debug: cloth mesh indices=`, this.clothIndices);

    // this.clothAggregate = new PhysicsAggregate(this.cloth, PhysicsShapeType.BOX, { mass: 0, friction: 0.5, restitution: 0.5 }, this.scene);
    // this.clothAggregate.transformNode.position = this.clothPosition;

    // create fire ball objects, those are to be cloned for freball function
    this.ball = MeshBuilder.CreateSphere(
      "ball",
      {
        diameter: clothSize / 3,
        segments: 16
      },
      scene
    );
    // this.ball.parent = this.CoT;
    this.ball.receiveShadows = true;
    const collideMat = new StandardMaterial("collideMat", scene);
    collideMat.diffuseColor = new Color3(1, 0, 0);
    collideMat.emissiveColor = new Color3(0.5, 0, 0);
    this.ball.material = collideMat;
    this.ball.isVisible = false;
    this.ball.position = this.ballPosition.multiplyByFloats(1, 1.7, 1.);
    this.ball.receiveShadows = true;
    shadowGenerator.addShadowCaster(this.ball);

    // initialization constraints among cloth spheres
    this.initClothSpheresJoint();

    // this.cloth.dispose();

    // this.bjs.worldAxes2(this.scene, (size) * 3 / 4, 0.05);

    const world = this.bjsService.Axes(
      (groundSize / 2) * 1.0,
      "Arial",
      36,
      Space.WORLD,
      scene
    );

  }


  private initClothSpheresJoint() {

    if (
      this.clothPositionKind == null ||
      this.clothIndices == null
    ) {
      return;
    }

    const scene = this.engineService.getScene();
    if (scene === null) return;

    // clear clothSpheresContainer
    this.clothSpheresContainer.forEach(s => {
      s.dispose();
    })
    this.clothSpheresContainer.length = 0;

    const unriggedMat = new StandardMaterial(
      "unrigged",
      scene
    );
    unriggedMat.emissiveColor = new Color3(0, 0, 1);
    const riggedMat = new StandardMaterial(
      "rigged",
      scene
    );
    riggedMat.emissiveColor = new Color3(1, 0, 0); // rigged

    // create a center of transformation
    // const sphereContainer = new TransformNode("_sim", this.scene);
    // const CoSphere = new TransformNode('root', this.scene);
    const originalSphere = MeshBuilder.CreateSphere(
      `s`,
      { diameter: 0.1 },
      scene
    );
    originalSphere.parent = this.CoT;

    for (let i = 0; i < this.clothPositionKind.length; i = i + 3) {

      const v = Vector3.FromArray(this.clothPositionKind, i);
      // console.log(`Debug: Cloth Vetices Postion=`, v);

      const iFloor = Math.floor(i / 3);

      const s = originalSphere.clone(`s-${iFloor}`);

      s.parent = this.cloth;
      // s.isVisible = false;
      s.isVisible = true; // for debug

      // position for spheres and cloth
      s.position = v.add(this.clothPosition); // add offset
      // this.clothAggregate.transformNode.position = this.clothPosition
      // s.position = v; // add offset
      // s.setAbsolutePosition(v.add(this.clothPosition)); // add offset


      const isRigged = (iFloor <= (this.numRiggedVertices - 1)) || (iFloor >= this.numRiggedVertices * (this.numRiggedVertices - 1)) || (iFloor % this.numRiggedVertices == 0) || (iFloor % this.numRiggedVertices == (this.numRiggedVertices - 1));


      s.material = (isRigged) ? riggedMat : unriggedMat;

      const aggregate = new PhysicsAggregate(s, PhysicsShapeType.SPHERE, { mass: (isRigged) ? 0 : this.clothSphereMass, restitution: 0.5, friction: 0.6 }, scene);
      aggregate.body.setLinearDamping(0.8);

      const metadata: MeshMetadata = {
        isRigged: isRigged,
        linked: [], // indices of clothSpheres elements, which are linked by havokPhysics constraint, and distances between itself and its linked ones for later use
        // initialPosition: v.add(posOffsetVce3),
        initialPosition: s.position.clone(),//s.getAbsolutePosition(),//s.position.clone(),
        aggregate: aggregate
      };
      (s.metadata as MeshMetadata) = metadata;

      this.clothSpheresContainer.push(s);

    }

    // delete original objects as it is not any more necessary.
    originalSphere.dispose();

    // initial setting of distance joint
    for (let i = 0; i < this.clothIndices.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        const idx0 = this.clothIndices[i + j];
        const idx1 = this.clothIndices[i + ((j + 1) % 3)];

        // constraint from idx0 to idx1
        const distance01 = Vector3.Distance(
          this.clothSpheresContainer[idx0].position,
          this.clothSpheresContainer[idx1].position
        );
        const constraint01 = new DistanceConstraint(
          distance01,
          this.engineService.getScene() ?? {} as Scene
        );
        this.initDistanceConstraint(
          this.clothSpheresContainer[idx0].metadata.aggregate.body,
          this.clothSpheresContainer[idx1].metadata.aggregate.body,
          constraint01
        );
        this.clothSpheresContainer[idx0].metadata.linked.push(
          {
            index: idx1,
            distance: distance01,
            constraint: constraint01
          }
        );

        // constraint from idx1 to idx0
        const distance10 = Vector3.Distance(
          this.clothSpheresContainer[idx1].position,
          this.clothSpheresContainer[idx0].position
        );
        const constraint10 = new DistanceConstraint(
          distance10,
          this.engineService.getScene() ?? {} as Scene
        );
        this.initDistanceConstraint(this.clothSpheresContainer[idx1].metadata.aggregate.body, this.clothSpheresContainer[idx0].metadata.aggregate.body, constraint10);
        this.clothSpheresContainer[idx1].metadata.linked.push(
          {
            index: idx0,
            distance: distance10,
            constraint: constraint10
          }
        );

        // console.log(`Debug: pair Distance ${i}: (${idx0}, ${idx1})=${distance01}, (${idx1}, ${idx0})=${distance10}`);

      }
    }
  };

  private updateClothSpheresJoint() {

    // total fireballs' mass is allocated to each unrigged sphere, and the cloth assumes the total mass, and then extends according to the total mass, by extending distance among pair of spheres
    const totalBallsMass = this.fireBallMass * this.balls.length;
    const prorataMass = this.clothSphereMass + totalBallsMass / this.totalNumUnriggedVertices;
    const k = prorataMass / this.clothSphereMass;
    const k4 = Math.pow(k, 1 / 4); // a quarter power looks okay.
    // console.log(`Debug: updateClothSpheresJoint k=`, k);

    // update constraint for all paired spheres
    this.clothSpheresContainer.forEach(s => {

      // update mass of aggregate body to reflect balls mass on cloth
      // s.metadata.aggregate.body.setMassProperties({ mass: (s.metadata.rigged) ? 0 : prorataMass });

      // https://doc.babylonjs.com/typedoc/classes/BABYLON.PhysicsBody#computemassproperties
      // const computedMassProperties: PhysicsMassProperties = s.metadata.aggregate.body.computeMassProperties();
      // computedMassProperties.mass = (s.metadata.rigged) ? 0 : prorataMass;
      // s.metadata.aggregate.body.setMassProperties(computedMassProperties);


      // update distance and constraint to simulate distance extension with total math of fireballs. a quarter power looks okay.
      s.metadata.linked.forEach((ele: { index: number, distance: number, constraint: DistanceConstraint }) => {

        // distance among rigged spheres is never changed, while it is changed among the others. so that the cloth gets extended with the total mass of fireballs.
        ele.distance = (s.metadata.rigged && this.clothSpheresContainer[ele.index].metadata.rigged) ? ele.distance : ele.distance * k4;

        ele.constraint.dispose(); // dispose old constraint
        ele.constraint = new DistanceConstraint(
          ele.distance,
          this.engineService.getScene() ?? {} as Scene
        );

        this.initDistanceConstraint(
          s.metadata.aggregate.body,
          this.clothSpheresContainer[ele.index].metadata.aggregate.body,
          ele.constraint
        );

      })
    });

  }

  private resetClothSpheresJoint() {

    // reset all cloth sphers to their original state, first
    this.clothSpheresContainer.forEach(s => {

      // recover orininal position of mesh
      s.position = s.metadata.initialPosition.clone();
      // recover original mass of aggregate body
      // s.metadata.aggregate.body.setMassProperties({ mass: (s.metadata.rigged) ? 0 : this.clothSphereMass });

    });

    // reset constraint, using linked infos, which are already set in the initClothSpheresJoint
    this.clothSpheresContainer.forEach(s => {

      s.metadata.linked.forEach((ele: { index: number, distance: number, constraint: DistanceConstraint }) => {

        ele.distance = Vector3.Distance(s.position, this.clothSpheresContainer[ele.index].position);

        ele.constraint.dispose(); // dispose old constraint
        ele.constraint = new DistanceConstraint(
          ele.distance,
          this.engineService.getScene() ?? {} as Scene
        );
        // reset constraint to original state
        this.initDistanceConstraint(
          s.metadata.aggregate.body,
          this.clothSpheresContainer[ele.index].metadata.aggregate.body,
          ele.constraint
        );

      })
    });
  }


  private flashEffect(): void {

    const canvas = this.engineService.getCanvas();
    if (!canvas) return;

    const flashDiv = document.createElement('div');
    flashDiv.style.position = 'absolute';
    flashDiv.style.width = `${canvas.width}px`;
    flashDiv.style.height = `${canvas.height}px`;
    // flashDiv.style.bottom = "6px";
    flashDiv.style.top = "0px";
    flashDiv.style.backgroundColor = 'rgba(255, 0, 0, 0.3)';
    flashDiv.style.zIndex = '10';
    canvas.parentElement?.appendChild(flashDiv);

    setTimeout(() => {
      flashDiv.style.transition = 'opacity 1.0s';
      flashDiv.style.opacity = '0';
      setTimeout(() => {
        flashDiv.parentElement?.removeChild(flashDiv);
      }, 500);
    }, 100);

  }

  public clickFireball(): void {
    // this.fireBallSubject.next(); // Emit the object with scene
    let firstTimeOnly = true;
    const fireballSubscription = this.fireBall().subscribe({
      next: (collisionEvent: IBasePhysicsCollisionEvent) => {
        if (firstTimeOnly) {
          // console.log(collisionEvent);
          this.updateClothSpheresJoint();
          firstTimeOnly = false;
        }
      },
      error: (err) => {
        console.error('Something went wrong:', err);
      },
      complete: () => {
        console.log('Observable completed');
        firstTimeOnly = true;
        fireballSubscription.unsubscribe(); // Unsubscribe to avoid memory leaks
      }

    });

  }

  private fireBall(): Observable<IBasePhysicsCollisionEvent> {

    const scene = this.engineService.getScene();
    if (!scene) {
      return {} as Observable<IBasePhysicsCollisionEvent>;
    }

    // UI effect
    this.flashEffect(); // trigger flash effect

    const fireButton = document.getElementById('fireBallButton');
    if (fireButton) {
      // console.log(`Debug: button`, fireButton);
      fireButton.textContent = "Ball Fired!";
      setTimeout(() => {
        fireButton.textContent = "Fire Ball";
      }, 1000);
    }

    const ball = this.ball.clone();
    ball.isVisible = true;

    // Interpolate between current position and target position for smoother movement
    // example: https://playground.babylonjs.com/#R1F8YU#95
    // ball.position = Vector3.Lerp(ball.getAbsolutePosition(), ball.position, -0.4);

    const ballAggregate = new PhysicsAggregate(
      ball,
      PhysicsShapeType.SPHERE,
      {
        mass: this.fireBallMass,
        restitution: 0.5,
        friction: 0.5
      },
      scene
    );

    ballAggregate.body.setLinearDamping(0.2);

    //example of collision event: https://playground.babylonjs.com/#Z8HTUN#307
    ballAggregate.body.setCollisionEndedCallbackEnabled(true);

    this.balls.push(ball);

    return new Observable<IBasePhysicsCollisionEvent>((subscriber) => {

      const collisionObservable = ballAggregate.body.getCollisionEndedObservable();

      // Subscribe to the collision ended observable
      const observer = collisionObservable.add((collisionEvent) => {
        subscriber.next(collisionEvent); // Emit the collision event
        // Complete the observable after the first collision event
        subscriber.complete();
      });

      // Handle unsubscription:  teardown logic.. return to be invoked when unsubscribed.
      return () => {
        collisionObservable.remove(observer);
      };
    });

  }

  public clickClearballs() {

    this.clearFireBalls();
    this.resetClothSpheresJoint();
  }

  private clearFireBalls(): void {
    // UI effect
    this.flashEffect(); // trigger flash effect
    const clearButton = document.getElementById('clearBallsButton');
    if (clearButton) {
      // console.log(`Debug: button`, clearButton);
      clearButton.textContent = "Balls Cleared!";
      setTimeout(() => {
        clearButton.textContent = "Clear Balls";
      }, 1000);
    }

    this.balls.forEach(b => {
      b.dispose();
    })
    this.balls.length = 0;

  }

  private updatePhysicsInfo(): void {

    // Update activeBodies and gravity based on current scene state
    this.numFiredBalls = this.balls.length;
    this.gravity = this.engineService.getScene()?.getPhysicsEngine()?.gravity;

    // find lowest position.y of cloth
    let lowest = this.clothLowestPosition.clone().y;

    this.clothSpheresContainer.forEach(s => {
      lowest = (lowest > (s.position.y)) ? s.position.y : lowest;
    })

    this.clothLowestPosition.y = Math.trunc(lowest * 100) / 100

  }

}

export default Cloth;
