// src/ulde/assets/bjsgraps/components/bjs007/simpleball.ts

import {
  Component,
  OnInit,
  AfterViewInit,
  ElementRef,
  OnDestroy,
  Signal,
  signal,
  computed,
  ViewChild,
} from '@angular/core';

import {
  WebGPUEngine,
  Mesh,
  Camera,
  ArcRotateCamera,
  Tools,
  MeshBuilder,
  Scene, Vector3,
  HavokPlugin,
  PhysicsAggregate,
  PhysicsShapeType,
  StandardMaterial,
  ShadowGenerator,
  Color3,
  DistanceConstraint,
  VertexBuffer,
  TransformNode,
  Nullable,
  FloatArray,
  IndicesArray,
  HemisphericLight,
  Space
} from '@babylonjs/core';
import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import { Subscription } from 'rxjs';

import {
  EngineService,
  BjsService
} from '../../services';
import { isBrowser } from '@ulde/tools';

interface MeshMetadata {
  lesserCircleId: number | null, // lesser circle where the sphere blongs to
  linked: {
    index: number,
    distance: number,
    constaint: DistanceConstraint
  }[], // indices of clothSpheres elements, which are linked by havokPhysics constraint, and distances between itself and its linked ones for later use
  initialPosition: Vector3,
  aggregate: PhysicsAggregate // for PhysicsAggreagte of s
};

interface MassPoint {
  position: Vector3,
  velocity: Vector3, // m/s
  force: Vector3, // kilo * m / s2
  mass: number, // kilo,
  meshbody: Mesh,
  aggregate: PhysicsAggregate
};

interface DisplayInfo {
  centriFugal: Vector3,
  gravity: Vector3,
  gravityMinusCentriFugal: Vector3,
  massPoints_Initial: number,
  massPoints_Left: number,
};

@Component({
  selector: 'app-simpleball',
  imports: [],
  templateUrl: './simpleball.html',
  styleUrl: './simpleball.scss'
})
export class Simpleball
  implements OnInit, AfterViewInit, OnDestroy {

  static readonly graphId: string = 'bjs007';
  static readonly title = `${Simpleball.graphId}: Simple Ball`;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('massPoints', { static: true })
  public massPoints!: ElementRef<HTMLElement>;

  private havokPlugin!: HavokPlugin;
  private camera!: ArcRotateCamera;
  private light!: HemisphericLight;

  private initialBallDiamter = 2.0;
  private ballDiamter = 6
  private ground: Mesh = {} as Mesh;
  private groundAggregate!: PhysicsAggregate;

  private simpleball!: Mesh;
  private simpleballAggregate!: PhysicsAggregate;
  private simpleballPositionKind: Nullable<FloatArray> = [];
  public simpleballVerticesVec3: Vector3[] = [];
  NumVerticesOfSimpleball = computed<number>(() =>
    this.simpleballVerticesVec3.length
  );
  private simpleIndices: Nullable<IndicesArray> = [];

  private softbody: MassPoint[] = [];

  private elapsedTime = 0; // milliseconds
  private shadowGenerator!: ShadowGenerator;

  private CoT!: TransformNode;

  private simpleballs: Mesh[] = []; // Array to track fire balls
  public gravity: Vector3 = Vector3.Zero();
  private havokPhysicsSubscription: Subscription | null = null;
  private auxClickSubscription: Subscription | null = null;

  public numMassPoints: Signal<number> = signal(0);

  public displayInfo!: DisplayInfo;

  // public numMassPoints: number = 0;

  constructor(
    private engineService: EngineService,
    private bjsService: BjsService,
  ) { }

  ngOnInit() { }

  async ngAfterViewInit() {
    // Initialize BabylonJS engine only if the platform is the browser
    if (isBrowser()) {

      this.initializeEngineAndScene();

    };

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
      error: (er) => console.error(
        `Error ${Simpleball.title} subscribeToHavokPhysics()`,
        er
      ),
      complete: () => this.finalizeSceneSetup()
    });

  }

  private setupPhysics(
    hk: HavokPhysicsWithBindings
  ): void {
    this.havokPlugin = new HavokPlugin(true, hk);
    // Enable physics in the scene with gravity
    const assumedFramesPerSecond = 1; // normal = 1, slower > 1
    const identityGravity = new Vector3(1, 1, 1);
    this.gravity = identityGravity.multiplyByFloats(
      0.0 / assumedFramesPerSecond,
      -0 / assumedFramesPerSecond,
      0.0 / assumedFramesPerSecond
    );
    this.engineService.getScene()?.enablePhysics(this.gravity, this.havokPlugin);
    // this.scene.enablePhysics(this.gravity, this.havokPlugin);

  }

  private finalizeSceneSetup(): void {
    const scene = this.engineService.getScene();
    if (!scene) return;

    this.createScene();

    const startTime = new Date().getTime();

    let counter = 0;
    // this.scene.registerAfterRender(() => {
    scene.onBeforeRenderObservable.add((eventData, eventState) => {

      // const currentTime = new Date().getTime();
      // this.elapsedTime = currentTime - startTime;
      // const freq = (this.elapsedTime % 10000) * 2.0 * Math.PI / 10000;

      // this.ballDiamter = this.initialBallDiamter + 0.5 * Math.cos(freq);

      // let newPositions: number[] = [];
      // this.simpleballVerticesVec3.forEach((v: Vector3) => {
      //   const x = 0.8 * v.x * Math.abs(1 - Math.cos(freq) / 2);
      //   const y = 1.2 * v.y * Math.abs(1 - Math.cos(freq) / 2);
      //   const z = v.z * Math.abs(1 - Math.cos(freq) / 2);
      //   newPositions.push(x, y, z);
      // });

      // const newPositions = (this.simpleballPositionKind === null) ? [] : this.simpleballPositionKind.map(v => v) as number[];

      const newPositions: number[] = [];

      let coreMass = this.softbody.length * 0.1;

      this.softbody.forEach((masspoint: MassPoint, idx: number) => {
        if (masspoint.mass == 0) {
          return;
        }

        const position = masspoint.meshbody.position.clone();

        const r = new Vector3(position.x, 0, position.z);

        // debug
        if (false) {

          if (position.length() < 0.5) {
            coreMass += masspoint.mass;
            masspoint.aggregate.dispose();
            masspoint.meshbody.dispose();
            masspoint.mass = 0;
            return;
          }


          const yAxis = new Vector3(0, 1, 0);
          const normal = masspoint.meshbody.position.clone().normalize();
          const tangent = yAxis.cross(normal).normalize();
          const bitangent = normal.cross(tangent).normalize();

          const phi = Math.atan2(position.z, position.x)
          const theta = Math.acos(position.y / position.length());

          const degree = 169.786;
          const omega = Tools.ToRadians(degree);
          // const velocityV = Math.sqrt(r.length() * omega);
          const velocityV = r.length() * omega;

          const velocity = tangent.multiplyByFloats(velocityV, velocityV, velocityV);
          // apply velocity toward tangent
          masspoint.aggregate.body.setLinearVelocity(velocity);

          // apply counpound force of gravity + centrifugal force + centripetal force
          const k = masspoint.mass * omega * omega;
          const centriFugal = r.multiplyByFloats(k, k, k);


          // gravity

          const c = (9.8 / 3.55) * coreMass * masspoint.mass / Math.pow(0.01 + position.length(), 3);
          const gravity = normal.multiplyByFloats(-c, -c, -c);
          // const force = gravity.add(centriFugal)
          const force = gravity;

          // masspoint.aggregate.body.applyForce(force, Vector3.Zero());
          masspoint.aggregate.body.applyForce(force, position);



          // const a = -Math.sqrt(9.8) * Math.abs(Math.sin(theta));
          // const gravityCentripetal = r.multiplyByFloats(a, a, a);

          // const b = -Math.sqrt(9.8) * Math.cos(Math.PI/2 + theta);
          // const gravityVertical = yAxis.multiplyByFloats(b, b, b);

          // let compound = centriFugal.add(gravityCentripetal);
          // masspoint.aggregate.body.applyForce(compound, new Vector3(0, position.y, 0))

          // masspoint.aggregate.body.applyForce(gravityVertical, new Vector3(position.x, 0, position.z));}

          // Debug
          if (counter % 100000 === 0 && false) {

            console.log(`Debug: counter=${counter.toExponential()}, \n${masspoint.meshbody.name} of ${this.softbody.length}, R=${position.length().toFixed(3)}, (theta, phi)=(${(theta * 360 / (2 * Math.PI)).toFixed(3)}, ${(phi * 360 / (2 * Math.PI)).toFixed(3)}),
                    position=(${(position.x).toFixed(6)}, ${(position.y.toFixed(6))}, ${(position.z.toFixed(6))}),
                    tangent=(${(tangent.x).toFixed(6)}, ${(tangent.y.toFixed(6))}, ${(tangent.z.toFixed(6))}),
                    bitangent=(${(bitangent.x).toFixed(6)}, ${(bitangent.y.toFixed(6))}, ${(bitangent.z.toFixed(6))}),
                    normal-bitangent angle)=${(Math.acos(normal.dot(bitangent)) * 360 / (2 * Math.PI)).toFixed(6)},
                    normal.dot(bitangent)=${(normal.dot(bitangent)).toFixed(6)}`);
          }
        }

      });

      counter++;


      this.displayPhysicsInfo(this.displayInfo);

    });

    this.engineService.startRenderLoop();
  }


  ngOnDestroy(): void {

    if (this.havokPhysicsSubscription) {
      this.havokPhysicsSubscription.unsubscribe();
    }

    if (this.auxClickSubscription) {
      this.auxClickSubscription.unsubscribe();
    }

    // those are specific to this
    // remove onAfterRenderObservable callbacks
    this.engineService.getScene()?.onBeforeRenderObservable.observers.forEach(o => o.remove()); // does this work?

    // engine, scene, canvas etc.
    this.engineService.dispose();

    console.log(`Debug ${Simpleball.title} ngOnDestroy Completed`);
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

    // This creates a light, aiming 0,1,0 - to the sky (non-mesh)
    var light = new HemisphericLight("light", new Vector3(0, 1, 0), scene);
    // Default intensity is 1. Let's dim the light a small amount
    light.intensity = 0.7;

    this.camera = new ArcRotateCamera(
      "ArcRotateCamera",
      Tools.ToRadians(0),
      Tools.ToRadians(85),
      35,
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

    // Ground setting
    const size = 20;
    const debugGenerateGround = false;
    if (debugGenerateGround) {
      this.ground = MeshBuilder.CreateGround(
        "ground",
        {
          width: size,
          height: size,
          subdivisions: 1,
          updatable: true
        },
        scene
      );
      this.ground.position = new Vector3(0, 0, 0);
      const groundMaterial = new StandardMaterial(
        "groundMat",
        scene
      );
      // groundMaterial.diffuseColor = new Color3(0.2, 0.1, 0.3);
      groundMaterial.diffuseColor = Color3.Magenta().add(Color3.Yellow());
      groundMaterial.backFaceCulling = false;
      this.ground.material = groundMaterial;
      this.ground.receiveShadows = true;
      this.ground.isVisible = true; // debug

      this.groundAggregate = new PhysicsAggregate(
        this.ground,
        PhysicsShapeType.BOX,
        {
          mass: 0.0,
          friction: 0.5,
          restitution: 0.5
        },
        scene
      );
      this.groundAggregate.body.setCollisionCallbackEnabled(true);

    }

    // Shodow
    // this.shadowGenerator = new ShadowGenerator(1024, light);
    // this.shadowGenerator.setDarkness(0.6);

    // Center of transfoem node
    this.CoT = new TransformNode("root", scene);

    this.simpleball = MeshBuilder.CreateSphere(
      "sphere",
      {
        diameter: this.ballDiamter,
        segments: 24,
        updatable: true
      },
      scene
    );
    // this.simpleball.parent = this.CoT;

    // Move the sphere upward at 4 units
    // this.simpleball.position.y = 4;

    const material = new StandardMaterial("softballMat", scene);
    material.diffuseColor = Color3.White();

    // const base = new Texture("assets/textures/Oblong_Printed_Fabric_2k_16b_6lRSF1V/textures/Oblong_Printed_Fabric_baseColor.png");
    // material.diffuseTexture = base;
    // const mask = new Texture("assets/textures/Oblong_Printed_Fabric_2k_16b_6lRSF1V/textures/Oblong_Printed_Fabric_Mask.png");
    // material.opacityTexture = mask;
    // const normal = new Texture("assets/textures/Oblong_Printed_Fabric_2k_16b_6lRSF1V/textures/Oblong_Printed_Fabric_Normal.png");
    // material.bumpTexture = normal;


    material.wireframe = true;
    // console.log(`Debug: sphere options:`, this.simpleball.checkCollisions);

    // material.emissiveColor = new Color3(0.12, 0.62, 0.71);
    this.simpleball.material = material;
    this.simpleball.isPickable = false;
    this.simpleball.isVisible = true;
    this.simpleball.receiveShadows = true;
    this.simpleball.parent = this.CoT;
    // this.shadowGenerator.addShadowCaster(this.simpleball);
    this.simpleball.computeWorldMatrix();
    // Create a sphere shape and the associated body. Size will be determined automatically.
    // const sphereAggregate = new PhysicsAggregate(this.simpleball, PhysicsShapeType.SPHERE, { mass: 1, restitution: 0.75 }, this.scene);

    const absolutePosition = this.simpleball.getAbsolutePosition();
    this.simpleballPositionKind = this.simpleball.getVerticesData(VertexBuffer.PositionKind);
    const simpleballVerticesVec3Rounded: Vector3[] = [];

    // each value to be rouded for redunduncy eliminatiom
    this.simpleballPositionKind?.forEach((_, idx, original) => {
      if (idx % 3 === 0) {
        const v = (Vector3.FromArray(original, idx));
        simpleballVerticesVec3Rounded.push(new Vector3(
          Math.trunc(v.x * 100000) / 100000,
          Math.trunc(v.y * 100000) / 100000,
          Math.trunc(v.z * 100000) / 100000));

      }
    });


    // Finally create redundancy-free vertices of sphere

    this.simpleballVerticesVec3 = simpleballVerticesVec3Rounded.map((value, idx, original) =>
      original.findIndex((v) =>
        v.equals(value))).filter((v, idx) =>
          v === idx)
      .map(v => simpleballVerticesVec3Rounded[v]);


    // Create softbody with mass points

    const massPointOffset = new Vector3(0, this.ballDiamter * 0.0 / 2, 0);

    const pointMaterial = new StandardMaterial("mat", scene);
    pointMaterial.diffuseColor = Color3.Red();
    this.CoT.setAbsolutePosition(massPointOffset);

    let coreMass = this.softbody.length * 100;
    this.simpleballVerticesVec3.forEach((v, idx) => {

      const meshbody = MeshBuilder.CreateSphere(
        `point-${idx}`,
        {
          diameter: 0.03
        },
        scene
      );
      // meshbody.parent = this.CoT;
      meshbody.material = pointMaterial;
      meshbody.position = v.clone();
      // meshbody.setAbsolutePosition(massPointOffset);
      const mass = 0.1;
      const aggregate = new PhysicsAggregate(
        meshbody,
        PhysicsShapeType.SPHERE,
        {
          mass: mass,
          restitution: 0.5,
          friction: 0.5
        }
      );
      // aggregate.body.setAngularVelocity(v);

      // set initial velocity
      const position = v.clone();
      const r = new Vector3(position.x, 0, position.z);
      const yAxis = new Vector3(0, 1, 0);
      const normal = position.clone().normalize();
      const tangent = yAxis.cross(normal).normalize();
      const bitangent = normal.cross(tangent).normalize();

      const phi = Math.atan2(position.z, position.x)
      const theta = Math.acos(position.y / position.length());
      const degree = 5;  // initial
      const omega = Tools.ToRadians(degree);
      // const velocityV = Math.sqrt(r.length() * omega);
      const velocityV = r.length() * omega;

      const velocity = tangent.multiplyByFloats(
        velocityV,
        velocityV,
        velocityV
      );
      // apply velocity toward tangent
      aggregate.body.setLinearVelocity(velocity);

      const k = mass * omega * omega;
      const centriFugal = r.multiplyByFloats(k, k, k);
      // gravity

      const c = (9.8) * coreMass * mass / Math.pow(0.01 + position.length(), 3);
      const gravity = normal.multiplyByFloats(-c, -c, -c);
      // const force = gravity.add(centriFugal)
      const force = gravity;

      aggregate.body.applyForce(force, Vector3.Zero());

      const masspoint: MassPoint = {
        position: meshbody.position,//v.clone(),
        velocity: velocity,
        force: force,
        mass: mass,
        meshbody: meshbody,
        aggregate: aggregate
      }
      this.softbody.push(masspoint);

    });


    // initial velocity for each masspoint


    this.displayPhysicsInfo(this.displayInfo);

    // this.simpleball.dispose();
    // World axis
    // this.bjs.worldAxis(this.scene, (size / 2) * 3 / 4, 0.05);

    const world = this.bjsService.Axes(
      (size / 2) * 3 / 4,
      "Arial",
      36,
      Space.WORLD,
      this.engineService.getScene() ?? {} as Scene
    );

  }

  private displayPhysicsInfo(displayinfo: DisplayInfo): void {

    // Update number of masspoints, exluding ones which absorbed into core mass
    this.massPoints.nativeElement.innerText = this.softbody.filter((masspoint: MassPoint) =>
      masspoint.mass !== 0
    ).length.toString();
    ;

  }


}

export default Simpleball;
