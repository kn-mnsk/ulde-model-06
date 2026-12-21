// src/ulde/assets/bjsgraps/components/bjs009/rotatingdisc.ts

import {
  Component,
  OnInit,
  AfterViewInit,
  Inject, PLATFORM_ID,
  ViewChild,
  ElementRef,
  OnDestroy
} from '@angular/core';

import { Subscription } from 'rxjs';

import {
  Color4,
  ArcRotateCamera,
  Camera,
  HemisphericLight,
  MeshBuilder,
  Tools,
  Vector3,
  HavokPlugin,
  PhysicsAggregate,
  PhysicsShapeType,
  Mesh,
  Nullable,
  LinesMesh,
  Color3,
  AxesViewer,
  Space,
  Quaternion
} from '@babylonjs/core';
import { HavokPhysicsWithBindings } from "@babylonjs/havok";

import {
  EngineService,
  BjsService
} from '../../services';
import { isBrowser } from '@ulde/tools';


interface SphereMetadata {
  mass: number, // lesser circle where the sphere blongs to
  radius: number, // sphere's radius
  coreMassPosition: Vector3,
  omega: number,
  distance: Vector3, // distance vector from coreMass to this sphere
  aggregate: PhysicsAggregate // for PhysicsAggreagte of s
};
interface OrbitOptions {
  points: Vector3[],
  colors: Color4[]
}

interface DisplayInfo {
  coreMass: number,
  sphereMass: number | undefined,
  numOrbitPoints: number,
  initialPosition: Vector3,
  spherePosition: Vector3,
  velocity: Vector3,
  centriFugal: Vector3,
  gravity: Vector3,
  combinedForce: Vector3,
};

@Component({
  selector: 'app-rotatingdisc',
  imports: [],
  templateUrl: './rotatingdisc.html',
  styleUrl: './rotatingdisc.scss'
})
export class Rotatingdisc
  implements OnInit, AfterViewInit, OnDestroy {

  static readonly graphId: string = 'bjs008';
  static readonly title = `${Rotatingdisc.graphId}: Rotating Disc`;

  @ViewChild('rendererCanvas', { static: true })
  rendererCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('physicsInfoText', { static: true })
  physicsInfoText!: ElementRef<HTMLElement>;

  private havokPlugin!: HavokPlugin;
  private camera!: ArcRotateCamera;
  private light!: HemisphericLight;

  private havokPhysicsSubscription!: Subscription;

  private sceneGravity: Vector3 = new Vector3(0, 0, 0);

  private coreMass: number = 0;
  private centerOfCoremass: Vector3 = Vector3.Zero();


  // private sphere: Mesh = {} as Mesh;
  private sphere: Nullable<Mesh> = null;
  private sphereInitialPosition: Vector3 = Vector3.Zero();
  private sphereMass: number = 0;
  private sphereRadius: number = 0;
  private omega: number = 0;
  // private sphereAggregate: PhysicsAggregate = {} as PhysicsAggregate;
  private sphereAggregate: Nullable<PhysicsAggregate> = null;
  private GC: number = 0;

  private orbit: Nullable<LinesMesh> = null;
  private prevOrbit: Nullable<Mesh> = null;
  // private orbitOptions: OrbitOptions = {} as OrbitOptions;
  private orbitOptions: any = {} as any;
  private maxOfOrbitpoints: number = 0;
  private orbitPointIndex: number = 0;
  private orbitPoints: Vector3[] = [];
  private orbitColors: Color4[] = [];
  private orbitColor: Color4 = {} as Color4;
  private radiusColor: Color4 = {} as Color4;
  private launchDirection: Vector3 = Vector3.Zero();
  private alpha: number = 0; // angle(degree) from bitangent at beta
  private beta: number = 0; // angle(degree) from normal around bitangent

  private centriFugal = Vector3.Zero();

  private disc: Nullable<Mesh> = null;
  private discAggregate: Nullable<PhysicsAggregate> = null;
  private discSize: number = 0;
  private discRotationAmount: number = 0;
  private discRotationDelta: number = 0;
  // private gravity = Vector3.Zero();
  // private force = Vector3.Zero();
  private toggleSuspendResumeUpdate: boolean = false;
  private toggleSuspendResumePhysics: boolean = false;
  public displayInfo: DisplayInfo = {} as DisplayInfo;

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
    this.subscribeToHavokPhysics();

  }

  private subscribeToHavokPhysics(): void {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      error: (er) => console.error(
        `Error ${Rotatingdisc.title} subscribeToHavokPhysics()`,
        er),
      complete: () => this.finalizeSceneSetup()
    });

  }

  private finalizeSceneSetup(): void {
    const scene = this.engineService.getScene();
    if (!scene) return;

    // initial rendering of scene
    this.createScene();
    this.engineService.startRenderLoop();

  }

  private setupPhysics(hk: HavokPhysicsWithBindings): void {
    this.havokPlugin = new HavokPlugin(true, hk);
    // Enable physics in the scene with gravity
    // this.scene.enablePhysics(new Vector3(0, -9.8, 0), havokPlugin);
    this.engineService.getScene()?.enablePhysics(
      this.sceneGravity,
      this.havokPlugin
    ); // gravity-free space

    // console.log('HavokPhysics initialized:', hk);
    // Enable physics in the scene with gravity
    // this.scene.enablePhysics(new Vector3(0, -9.8, 0), havokPlugin);
    this.engineService.getScene()?.enablePhysics(
      this.sceneGravity,
      this.havokPlugin
    ); // gravity-free space

    // console.log('HavokPhysics initialized:', hk);
  }

  ngOnDestroy(): void {

    if (this.havokPhysicsSubscription) {
      this.havokPhysicsSubscription.unsubscribe();
    }

    this.clearPhysicsData();

    // those are specific to this
    // remove onAfterRenderObservable callbacks
    // this.engineService.getScene()?.onBeforeRenderObservable.observers.forEach(o => o.remove()); // does this work?
    this.engineService.getScene()?.onBeforeRenderObservable.clear(); // does this work?

    // engine, scene, canvas etc.
    this.engineService.dispose();

    console.log(`Debug ${Rotatingdisc.title} ngOnDestroy Completed`);

  }

  private createScene() {

    const scene = this.engineService.getScene();
    const canvas = this.engineService.getCanvas();
    if (!scene || !canvas) return;

    // This creates a light, aiming 0,1,0 - to the sky (non-mesh)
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
      Tools.ToRadians(85),
      250,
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


    this.initPhysicsData();

    // World axis
    // this.bjs.worldAxis(this.scene, (this.discSize / 2) * 1.2, 0.05);
    const world = this.bjsService.Axes(
      (this.discSize / 2) * 1.2,
      "Arial",
      36,
      Space.WORLD, scene
    );

  }

  public clickStartButton() {

    const engine = this.engineService.getEngine();
    const scene = this.engineService.getScene();
    if (!engine || !scene) return;

    this.clearPhysicsData();
    this.initPhysicsData();

    this.flashEffect(); // trigger flash effect
    const startButton = document.getElementById('startButton');
    if (startButton) {
      // console.log(`Debug: button`, clearButton);
      startButton.textContent = "started!";
      setTimeout(() => {
        startButton.textContent = "Start";
      }, 1000);
    }


    // Havok Engine Enabled
    scene.physicsEnabled = true;
    let counter = 0;

    scene.onBeforeRenderObservable.add((eventData, eventState) => {

      if (this.toggleSuspendResumePhysics) { return; }


      // disc rotation
      if (this.disc !== null && this.discAggregate !== null) {
        //https://playground.babylonjs.com/#L49EJ7#72
        //https://playground.babylonjs.com/#JGP1I7
        //https://playground.babylonjs.com/#E9R16H#1
        const rotation = Quaternion.RotationAxis(
          new Vector3(0, 1, 0),
          this.discRotationAmount
        );
        this.discAggregate.transformNode.rotationQuaternion = rotation;

        this.discAggregate.transformNode.position.x += Math.cos(this.discRotationAmount) * 0.02;
        // this.discAggregate.transformNode.position.y = 0;
        this.discAggregate.transformNode.position.z += Math.sin(this.discRotationAmount) * 0.02;
        // this.discAggregate.body.setTargetTransform
        // this.discRotationAmount += Tools.ToRadians(this.discRotationDelta);
        this.discRotationAmount += engine.getDeltaTime() / 300;

      }



      if (!this.toggleSuspendResumeUpdate) {
        // console.log(`DEbug: onBeforeRenderObservable2`)
        this.updatePhysicsData();

      } else {

        const sphereMetadata = this.sphere?.metadata as SphereMetadata;

        // render orbit
        const newPosition = this.sphere?.getAbsolutePosition().clone();
        this.orbitOptions.points[this.orbitPointIndex] = newPosition;
        this.orbitOptions.colors[this.orbitPointIndex] = this.orbitColor; // orbit with red color
        this.orbitOptions.instance = this.orbit;

        this.orbit = MeshBuilder.CreateLines(
          "ls",
          this.orbitOptions
        );
        this.orbitPointIndex++;

        // update display info
        this.displayInfo.numOrbitPoints = this.orbitPointIndex;
        this.displayInfo.spherePosition = newPosition as Vector3; // not null
        this.displayInfo.velocity = sphereMetadata.aggregate.body.getLinearVelocity();
        this.displayInfo.centriFugal = Vector3.Zero();
        this.displayInfo.gravity = Vector3.Zero();
        this.displayInfo.combinedForce = Vector3.Zero();

      }

      if (counter % 30 === 0) {

        this.displayPhysicsInfo(this.displayInfo);
      }
      counter++;

    });
  }

  public clickToggleUpdateButton() {
    this.toggleSuspendResumeUpdate = !this.toggleSuspendResumeUpdate;
  }


  public clickTogglePhysicsButton() {

    const scene = this.engineService.getScene();
    if (!scene) return;

    this.toggleSuspendResumePhysics = !this.toggleSuspendResumePhysics;

    if (this.toggleSuspendResumePhysics) {
      scene.physicsEnabled = false; // suspend
    } else {
      scene.physicsEnabled = true; // resume

    }
  }


  public clickClearButton() {
    // UI effect
    this.flashEffect(); // trigger flash effect
    const clearButton = document.getElementById('clearButton');
    if (clearButton) {
      // console.log(`Debug: button`, clearButton);
      clearButton.textContent = "cleared";
      setTimeout(() => {
        clearButton.textContent = "Clear";
      }, 1000);
    }

    this.clearPhysicsData();

    this.initPhysicsData();

  }


  private initPhysicsData() {

    const scene = this.engineService.getScene();
    if (!scene) return;

    // set initial parameters
    this.toggleSuspendResumeUpdate = false;
    this.toggleSuspendResumePhysics = false;


    this.GC = 10;
    this.sphereMass = 1;
    this.sphereRadius = 0.3;
    // this.sphereInitialPosition = new Vector3(0, this.sphereRadius, 5);
    this.sphereInitialPosition = new Vector3(0, this.sphereRadius, 10);

    this.coreMass = 20;
    this.centerOfCoremass = new Vector3(0, 0, 0); // absolute position

    this.maxOfOrbitpoints = 50000; // define size of orbit due to linemesh updatable option
    this.orbitPointIndex = 0;
    this.orbitColor = Color4.FromColor3(Color3.Red());
    this.radiusColor = Color4.FromColor3(Color3.Blue());

    const degree = 16 // initial
    this.omega = Tools.ToRadians(degree);

    this.discSize = 60;
    const options = {
      height: 2, diameter: this.discSize
    };
    this.disc = MeshBuilder.CreateCylinder(
      'disc',
      options,
      scene
    );
    this.disc.position = new Vector3(0, -1, 0);
    const discLocalAxesView = new AxesViewer(scene, 3.0);
    discLocalAxesView.xAxis.parent = this.disc;
    discLocalAxesView.yAxis.parent = this.disc;
    discLocalAxesView.zAxis.parent = this.disc;

    // this.disc.rotate()
    //https://www.euclideanspace.com/maths/geometry/affine/aroundPoint/index.htm

    this.discAggregate = new PhysicsAggregate(
      this.disc,
      PhysicsShapeType.CYLINDER,
      {
        mass: 0,
        restitution: 0.5,
        friction: 1
      }
    );
    // this.discAggregate.body.setMotionType(PhysicsMotionType.DYNAMIC);
    // this.discAggregate.body.setPrestepType(PhysicsPrestepType.ACTION);



    this.discRotationAmount = 0; // radian
    this.discRotationDelta = 3; // degree

    // sphere
    // https://doc.babylonjs.com/typedoc/classes/BABYLON.Debug.AxesViewer

    this.sphere = MeshBuilder.CreateSphere(
      "sphere",
      {
        diameter: this.sphereRadius * 2,
        segments: 32
      },
      scene
    );
    this.sphere.position = this.sphereInitialPosition.clone();
    const locaAxes = new AxesViewer(
      scene,
      this.sphereRadius * 1.2
    );

    locaAxes.xAxis.parent = this.sphere;
    locaAxes.yAxis.parent = this.sphere;
    locaAxes.zAxis.parent = this.sphere;

    this.sphereAggregate = new PhysicsAggregate(
      this.sphere,
      PhysicsShapeType.SPHERE,
      {
        mass: this.sphereMass,
        restitution: 0.75,
        friction: 1
      },
      scene
    );
    // this.sphereAggregate.body.setMotionType(PhysicsMotionType.DYNAMIC);
    // this.sphereAggregate.body.setPrestepType(PhysicsPrestepType.ACTION);


    const distance = this.sphere.position.subtract(this.centerOfCoremass);
    const velocity = new Vector3(0, 0, 0);
    const centriFugal = new Vector3(0, 0, 0);
    const gravity = new Vector3(0, 0, 0);
    // const force = gravity.add(centriFugal)
    const force = gravity.add(this.centriFugal)

    // orbit
    this.orbitPoints = new Array(this.maxOfOrbitpoints).fill(this.centerOfCoremass.clone()); // connet center to sphere
    this.orbitColors = new Array(this.maxOfOrbitpoints).fill(this.radiusColor); // blue-red radius line bet. center and sphere
    this.orbitPoints[this.orbitPointIndex] = this.sphere.getAbsolutePosition().clone();

    this.orbitOptions = {
      points: this.orbitPoints,
      colors: this.orbitColors,
      updatable: true
    }

    this.orbit = MeshBuilder.CreateLines(
      "ls",
      this.orbitOptions,
      scene
    );
    this.orbitPointIndex++;

    this.displayInfo = {
      coreMass: this.coreMass,
      sphereMass: this.sphereMass,
      numOrbitPoints: this.orbitPointIndex,
      initialPosition: this.sphereInitialPosition.clone(),
      spherePosition: this.sphere.position.clone(), //this.sphere.getAbsolutePosition(),
      velocity: velocity,
      centriFugal: centriFugal,
      gravity: gravity,
      combinedForce: force,

    }

    // this.sphere.metadata =  {} as SphereMetadata;
    this.sphere.metadata = {
      mass: this.sphereMass,
      radius: this.sphereRadius,
      coreMassPosition: this.centerOfCoremass,
      omega: this.omega,
      distance: distance,
      aggregate: this.sphereAggregate
    } as SphereMetadata;


    // console.log(`Debug: sphereMetadata at init`, this.sphere.metadata);

    this.displayPhysicsInfo(this.displayInfo);

  }


  private updatePhysicsData() {

    if (
      this.sphere == null ||
      this.sphereAggregate == null ||
      this.disc == null ||
      this.discAggregate == null
    ) {
      return;
    }


    // current metadata of the sphere
    const sphereMetadata = this.sphere.metadata as SphereMetadata;
    // console.log(`Debug: sphereMetadata at update`, this.sphere.metadata);

    // const currentPosition = this.sphere.position.clone();
    const currentPosition = this.sphere.getAbsolutePosition().clone();

    const up = new Vector3(0, 1.0, 0).normalize();
    const normal = currentPosition.clone().normalize();
    const tangent = normal.cross(up).normalize();
    const bitangent = tangent.cross(normal).normalize();

    this.alpha = 90;
    this.beta = 0;
    const _x = Math.sin(Tools.ToRadians(this.alpha)) * Math.cos(Tools.ToRadians(this.beta));
    const _y = Math.cos(Tools.ToRadians(this.alpha));
    const _z = Math.sin(Tools.ToRadians(this.alpha)) * Math.sin(Tools.ToRadians(this.beta));
    const e1 = tangent.multiplyByFloats(_x, _x, _x);
    const e2 = bitangent.multiplyByFloats(_y, _y, _y);
    const e3 = normal.multiplyByFloats(_z, _z, _z);
    this.launchDirection = ((e1.add(e2)).add(e3)).normalize();

    const distance = currentPosition.subtract(sphereMetadata.coreMassPosition)  // const velocityV = Math.sqrt(r.length() * omega);
    const velocityV = distance.length() * this.omega;

    // const velocity = tangent.multiplyByFloats(velocityV, velocityV, velocityV);
    let velocity = this.launchDirection.multiplyByFloats(velocityV, velocityV, velocityV);

    //  disc velocity
    const discVelocityV = -Tools.ToRadians(this.discRotationDelta) * this.sphere.position.length();

    const discVelocity = bitangent.multiplyByFloats(discVelocityV, 0, discVelocityV);
    // console.log(`Debug: disc velocity`, discVelocity);

    velocity = velocity.add(discVelocity)

    // apply velocity toward tangent
    this.sphereAggregate.body.setLinearVelocity(velocity);

    const k = sphereMetadata.mass * sphereMetadata.omega * sphereMetadata.omega;
    const centriFugal = distance.multiplyByFloats(k, k, k);

    // gravity
    const c = (this.GC) * this.coreMass * sphereMetadata.mass / Math.pow(0.1 + currentPosition.length(), 3);
    let gravity = normal.multiplyByFloats(-c, -c, -c);
    // add fluctuation

    const force = gravity.add(centriFugal)
    // const force = centriFugal;

    sphereMetadata.aggregate.body.applyForce(force, this.centerOfCoremass);

    // new metadata of the sphere
    this.sphere.metadata = {
      mass: this.sphereMass,
      radius: this.sphereRadius,
      coreMassPosition: this.centerOfCoremass,
      omega: this.omega,
      distance: distance,
      aggregate: this.sphereAggregate
    } as SphereMetadata;


    // render orbit
    const newPosition = this.sphere.getAbsolutePosition().clone();
    this.orbitOptions.points[this.orbitPointIndex] = newPosition;
    this.orbitOptions.colors[this.orbitPointIndex] = this.orbitColor; // orbit with red color
    this.orbitOptions.instance = this.orbit;

    this.orbit = MeshBuilder.CreateLines("ls", this.orbitOptions);
    this.orbitPointIndex++;

    // update display info
    this.displayInfo.numOrbitPoints = this.orbitPointIndex;
    this.displayInfo.spherePosition = newPosition;
    this.displayInfo.velocity = sphereMetadata.aggregate.body.getLinearVelocity();
    this.displayInfo.centriFugal = centriFugal;
    this.displayInfo.gravity = gravity;
    this.displayInfo.combinedForce = force;



  }

  private displayPhysicsInfo(displayinfo: DisplayInfo): void {

    // Update number of masspoints, exluding ones which absorbed into core mass
    this.physicsInfoText.nativeElement.innerText = `Core Mass: ${displayinfo.coreMass.toFixed(5)}
    Sphere Mass: ${displayinfo.sphereMass?.toFixed(5)}
    Orbit Points Number: ${displayinfo.numOrbitPoints.toFixed(0)}
    Sphere Iitial Position: (${displayinfo.initialPosition.x.toFixed(5)}, ${displayinfo.initialPosition.y.toFixed(5)}, ${displayinfo.initialPosition.z.toFixed(5)})
    Sphere Position: (${displayinfo.spherePosition.x.toFixed(5)}, ${displayinfo.spherePosition.y.toFixed(5)}, ${displayinfo.spherePosition.z.toFixed(5)})
    Sphere Velocity: (${displayinfo.velocity.x.toFixed(5)}, ${displayinfo.velocity.y.toFixed(5)}, ${displayinfo.velocity.z.toFixed(5)})
    centriFugal: (${displayinfo.centriFugal.x.toFixed(5)}, ${displayinfo.centriFugal.y.toFixed(5)}, ${displayinfo.centriFugal.z.toFixed(5)})
    gravity: (${displayinfo.gravity.x.toFixed(5)}, ${displayinfo.gravity.y.toFixed(5)}, ${displayinfo.gravity.z.toFixed(5)})
    combinedForce: (${displayinfo.combinedForce.x.toFixed(5)}, ${displayinfo.combinedForce.y.toFixed(5)}, ${displayinfo.combinedForce.z.toFixed(5)})
    `

  }


  private clearPhysicsData() {

    if (this.sphere == null || this.sphereAggregate == null) { return; }


    const scene = this.engineService.getScene();
    if (!scene) return;

    this.toggleSuspendResumeUpdate = false;
    this.toggleSuspendResumePhysics = false;
    scene.physicsEnabled = false;
    // remove observalbels because any might exist
    scene.onBeforeRenderObservable.clear();

    if (this.disc) {
      this.disc.dispose();
    }
    if (this.discAggregate) {
      this.discAggregate.dispose();
    }

    if (this.sphere) {
      this.sphere.dispose();
    }
    if (this.sphereAggregate) {
      this.sphereAggregate.dispose();
    }

    this.orbitPoints.length = 0;
    this.orbitColors.length = 0;

    if (this.orbit) {
      this.orbit.dispose();
    }


    this.displayInfo = {
      coreMass: this.coreMass,
      sphereMass: this.sphereMass,
      numOrbitPoints: this.orbitPointIndex,
      spherePosition: this.sphereInitialPosition,
      velocity: Vector3.Zero(),
      centriFugal: Vector3.Zero(),
      gravity: Vector3.Zero(),
      combinedForce: Vector3.Zero(),
    } as DisplayInfo;


    this.physicsInfoText.nativeElement.innerText = '';
    // this.displayPhysicsInfo(this.displayInfo);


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

}

export default Rotatingdisc;
