// src/ulde/assets/bjsgraps/components/bjs010/spheresurface.ts

import {
  Component,
  OnInit,
  AfterViewInit,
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
  Texture,
  Tools,
  Vector3,
  HavokPlugin,
  PhysicsAggregate,
  Mesh,
  Nullable,
  LinesMesh,
  Color3,
  StandardMaterial,
  Space,
  WebGPUEngine
} from '@babylonjs/core';
import { Material } from '@babylonjs/core/Materials/material';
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
  selector: 'app-spheresurface',
  imports: [],
  templateUrl: './spheresurface.html',
  styleUrl: './spheresurface.scss'
})
export class Spheresurface
  implements OnInit, AfterViewInit, OnDestroy {

  static readonly graphId: string = 'bjs010';
  static readonly title = `${Spheresurface.graphId}: Sphere Surface`;

  @ViewChild('rendererCanvas', { static: true })
  rendererCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('physicsInfoText', { static: true })
  physicsInfoText!: ElementRef<HTMLElement>;

  private havokPlugin!: HavokPlugin;
  private camera!: ArcRotateCamera;
  private light!: HemisphericLight;

  private havokPhysicsSubscription!: Subscription;

  private sceneGravity: Vector3 = new Vector3(0, 0, 0);

  // private sphere: Mesh = {} as Mesh;
  private sphere: Nullable<Mesh> = null;
  private sphereInitialPosition: Vector3 = Vector3.Zero();
  private sphereMass: number = 0;
  private sphereRadius: number = 0;
  private omega: number = 0;
  // private sphereAggregate: PhysicsAggregate = {} as PhysicsAggregate;
  private sphereAggregate: Nullable<PhysicsAggregate> = null;
  private GC: number = 0;

  private ball: Nullable<Mesh> = null;
  private ballRadius: number = 0;
  private ballInitPosition: Vector3 = Vector3.Zero();

  private orbitPatternId: number = 0;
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
  private param1: number = 0;
  private pointsIngreatCircle: number = 0; // number of points in the sphere great circle
  private theta: number = 0; // angle(radians)
  private phi: number = 0; // angle(radians)
  private delta: number = 0; // angle(radians)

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
  public displayInfo!: DisplayInfo;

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
      720,
      WebGPUEngine
    );
    this.subscribeToHavokPhysics();

  }

  private subscribeToHavokPhysics(): void {

    this.havokPhysicsSubscription = this.engineService.getHavokPhysicsObserbable().subscribe({
      next: hk => this.setupPhysics(hk),
      error: (er) => console.error(
        `Error ${Spheresurface.title} subscribeToHavokPhysics()`,
        er
      ),
      complete: () => this.finalizeSceneSetup()
    });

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
  }

  private finalizeSceneSetup(): void {
    const scene = this.engineService.getScene();
    if (!scene) return;

    // initial rendering of scene
    this.createScene();

    this.engineService.startRenderLoop();

  }

  ngOnDestroy(): void {

    if (this.havokPhysicsSubscription) {
      this.havokPhysicsSubscription.unsubscribe();
    }

    // this.clearPhysicsData();

    // those are specific to this
    // remove onAfterRenderObservable callbacks
    // this.engineService.getScene()?.onBeforeRenderObservable.observers.forEach(o => o.remove()); // does this work?
    this.engineService.getScene()?.onBeforeRenderObservable.clear(); // does this work?

    // engine, scene, canvas etc.
    this.engineService.dispose();

    console.log(`Debug ${Spheresurface.title} ngOnDestroy Completed`);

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
      Tools.ToRadians(80),
      7,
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
    const groundSize = 3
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
    groundMat.backFaceCulling = false;
    groundMat.diffuseColor = new Color3(0, 1, 1);
    groundMat.transparencyMode = Material.MATERIAL_ALPHATESTANDBLEND;
    groundMat.alpha = 0.3;
    ground.material = groundMat;

    // Sphere
    this.sphereRadius = 1.0;
    this.sphere = MeshBuilder.CreateSphere(
      "sphere",
      {
        diameter: 2 * this.sphereRadius,
        segments: 16
      },
      scene
    );
    const sphereMat = new StandardMaterial(
      "sphereMat",
      scene
    );
    const spheretexture = new Texture("ulde/assets/textures/mappa.jpg");
    spheretexture.vScale = -1; // flip the texture vertically
    spheretexture.uScale = -1; // flip the texture horizontally
    sphereMat.diffuseTexture = spheretexture;
    // sphereMat.diffuseColor = new Color3(0.498, 1.00, 0.831); // aqua marine
    // sphereMat.specularColor = new Color3(0.498, 1.00, 0.831);
    sphereMat.emissiveColor = new Color3(0.498, 1.00, 0.831);
    sphereMat.ambientColor = new Color3(0.498, 1.00, 0.831);
    sphereMat.alpha = 1.0;
    sphereMat.wireframe = false;
    this.sphere.material = sphereMat;

    // this.sphere.position.y = 0;

    this.init();

    // World axis
    // this.bjs.worldAxis(this.scene, (size / 2) * 1.0, 0.05);
    const world = this.bjsService.Axes(
      (groundSize / 2) * 1.0,
      "Arial",
      26,
      Space.WORLD,
      scene
    );

  }

  public clickStartButton() {

    const scene = this.engineService.getScene();
    if (!scene) return;

    // this.clearPhysicsData();
    //   this.initPhysicsData();

    this.flashEffect(); // trigger flash effect
    const startButton = document.getElementById('startButton');
    if (startButton) {
      // console.log(`Debug: button`, clearButton);
      startButton.textContent = "started!";
      setTimeout(() => {
        startButton.textContent = "Start";
      }, 1000);
    }

    scene.onBeforeRenderObservable.add((eventData, eventState) => {

      if (!this.toggleSuspendResumeUpdate) {
        // console.log(`DEbug: onBeforeRenderObservable2`)
        this.update()
      }

    })

  }

  public clickTogglePhysicsButton() {

  }


  public clickClearButton() {

    // this.clearPhysicsData();
    // this.initPhysicsData();


    const clearButton = document.getElementById('clearButton');
    if (clearButton) {
      // console.log(`Debug: button`, clearButton);
      clearButton.textContent = "cleared!";
      setTimeout(() => {
        clearButton.textContent = "Clear";
      }, 1000);
    }

    if (this.orbit) {
      this.orbit.dispose();
      this.orbit = null;
    }
    if (this.ball) {
      this.ball.dispose();
      this.ball = null;
    }

    this.init();

  }

  private init() {

    const scene = this.engineService.getScene();
    if (!scene) return;

    // set initial parameters
    this.toggleSuspendResumeUpdate = false;
    this.toggleSuspendResumePhysics = false;
    this.orbitPatternId = 5; // 0: great circle, 1: loxodrome, 2: spiral, 3: spiral, 4: loxodrome, 5: loxodrome

    this.pointsIngreatCircle = 7200;
    this.delta = 2 * Math.PI / this.pointsIngreatCircle;

    // remove Observable because any might exist
    scene.onBeforeRenderObservable.clear();

    // this.orbitPoints.length = 0;
    // this.orbitColors.length = 0;
    this.param1 = 0;
    this.theta = 0;
    this.phi = 0;
    if (this.orbitPatternId == 4) {
      // this.theta = this.delta;
      this.phi = Math.log(Math.abs(1 / Math.tan(this.delta) - 1 / Math.sin(this.delta)))
    }
    // initial setup of ball
    this.ballRadius = 0.03;
    this.ball = MeshBuilder.CreateSphere("ball", { diameter: 2.0 * this.ballRadius, segments: 16 }, scene);
    const ballMat = new StandardMaterial("ballMat", scene);
    ballMat.diffuseColor = new Color3(1, 0, 0); // orange
    this.ball.material = ballMat;
    this.ballInitPosition = this.sphericalToCartesian(this.sphereRadius, this.theta, this.phi).scale(1 + this.ballRadius); // add the offset from sphere surface
    this.ball.position = this.ballInitPosition.clone();

    // this.ball.setPhysicsState(PhysicsShapeType.Sphere, { mass: 0.1, restitution: 0.5 }, this.havokPlugin);

    // orbit
    this.orbitPointIndex = 0;
    this.orbitPoints.length = 0;
    this.orbitColors.length = 0;
    this.orbitColor = new Color4(1.0, 1.0, 0.0, 1.0); // yellow
    this.radiusColor = new Color4(0.0, 0.0, 1.0, 0.5); // blue
    this.maxOfOrbitpoints = 100000
    this.orbitPoints = new Array(this.maxOfOrbitpoints).fill(this.ballInitPosition.clone()); // connet center to sphere
    this.orbitColors = new Array(this.maxOfOrbitpoints).fill(this.radiusColor); // blue-red radius line bet. center and sphere
    this.orbitPoints[this.orbitPointIndex] = this.sphericalToCartesian(this.sphereRadius, this.theta, this.phi);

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

    const newAngle = this.calcNewAngles(this.orbitPatternId);
    this.theta = newAngle.newTheta;
    this.phi = newAngle.newPhi;

    this.orbitPointIndex++;

  }

  private update() {

    if (this.ball !== null) {

      const newPos = this.sphericalToCartesian(
        this.sphereRadius,
        this.theta,
        this.phi
      );
      this.ball.position = newPos.scale(1 + this.ballRadius); // add the offset from sphere surface
      // render orbit
      const newOrbitPosition = newPos;
      this.orbitOptions.points[this.orbitPointIndex] = newOrbitPosition;
      this.orbitOptions.colors[this.orbitPointIndex] = this.orbitColor; // orbit with red color
      this.orbitOptions.instance = this.orbit;

      this.orbit = MeshBuilder.CreateLines("ls", this.orbitOptions);


      // console.log(`Debug: ball position`, this.orbitPointIndex, this.ball.position, newPos, this.theta, this.phi);
      const newAngle = this.calcNewAngles(this.orbitPatternId);
      // if (newAngle.newTheta == this.theta && newAngle.newPhi == this.phi) {
      //   return;
      // }
      this.theta = newAngle.newTheta;
      this.phi = newAngle.newPhi;

      this.orbitPointIndex++;
    }

  }


  public clickToggleUpdateButton() {
    this.toggleSuspendResumeUpdate = !this.toggleSuspendResumeUpdate;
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


  private sphericalToCartesian(
    radius: number,
    theta: number,
    phi: number
  ): Vector3 {
    const x = radius * Math.sin(theta) * Math.cos(phi);
    const y = radius * Math.cos(theta);
    const z = radius * Math.sin(theta) * Math.sin(phi);
    // const y = radius * Math.sin(theta) * Math.sin(phi);
    // const z = radius * Math.cos(theta);

    return new Vector3(x, y, z);
  }

  private cartesianToSpherical(
    position: Vector3
  ): { radius: number, theta: number, phi: number } {
    const radius = position.length();
    const theta = Math.acos(position.y / radius);
    const phi = Math.atan2(position.z, position.x);
    return { radius, theta, phi };
  }

  private calcNewAngles(
    patternid: number
  ): { newTheta: number, newPhi: number } {
    let newTheta = this.theta;
    let newPhi = this.phi;
    switch (patternid) {
      case 0: {

        newTheta = this.theta + this.delta;
        if (this.theta > 2 * Math.PI) {

          newTheta = 0;
          newPhi = this.phi + this.delta * 20;
        }
        break;
      }
      case 1: {
        newTheta = this.theta + this.delta;
        newPhi = this.phi + this.delta * this.delta;
        break;

      }
      case 2: {
        newTheta = this.theta + this.delta;
        newPhi = this.phi + (1 / 2) * this.delta;
        break;
      }
      case 3: {
        newTheta = this.theta + this.delta;
        newPhi = this.phi + (1 / 11) * this.delta;
        break;
      }
      case 4: { // loxodrome on p205 problem 5. in the book "introduction to vector and tensor analysis"
        newTheta = this.theta + this.delta;

        newPhi = Math.log(Math.abs(1 / Math.tan(newTheta) - 1 / Math.sin(newTheta)));
        break;
      } case 5: { // loxodrome(rhumb line)
        // https://www.atractor.pt/mat/loxodromica/saber_parametrizacao1-_en.html
        // https://www.siranah.de/html/sail020m.htm
        // https://encyclopediaofmath.org/wiki/Loxodrome
        // https://planetmath.org/Loxodrome
        // render roxodeom connecting between to give points

        // const alpha = Math.PI * 58 / 180; // any value
        const thetaAtStart = Math.PI * (90 - 36) / 180; // Japan Tokyo lat. 36,00'00" N
        const thetaAtEnd = Math.PI * (90 - 51.5) / 180; // UK Greenwich lat. 51,28'38" N
        const phiAtStart = Math.PI * (140 - 180) / 180; // Japan Tokyo lon. 140,00'00' east
        const phiAtEnd = Math.PI * (0 - 180) / 180; // UK Greenwich lon. 0, 00'00"

        if (thetaAtStart < thetaAtEnd) { // downward from start to end in terms of theta
          newTheta = (this.theta + this.delta) % (Math.PI); // keep it in the range of 0 to pi, due to the periodicity of the loxodrome
          if (newTheta < thetaAtStart || newTheta > thetaAtEnd) {
            newTheta = thetaAtStart;
          }
        } else {// opward from start to end in terms of theta
          newTheta = (this.theta - this.delta) % (Math.PI);
          if (newTheta > thetaAtStart || newTheta < thetaAtEnd) {
            newTheta = thetaAtStart;
          }
        }


        // based on the predefined alpha
        // newPhi = phiAtStart + Math.tan(alpha) * (Math.log((1 / Math.tan(newTheta / 2))) - Math.log((1 / Math.tan(thetaAtStart / 2))));

        // based on the given two points
        // calculate tangent aplha to path through two given points
        const tangentAlpha = (phiAtEnd - phiAtStart) / (Math.log((1 / Math.tan(thetaAtEnd / 2))) - Math.log((1 / Math.tan(thetaAtStart / 2))));
        newPhi = phiAtStart + tangentAlpha * (Math.log((1 / Math.tan(newTheta / 2))) - Math.log((1 / Math.tan(thetaAtStart / 2))));

        break;
      }

    }

    return { newTheta, newPhi };
  }

}

export default Spheresurface;
