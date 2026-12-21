// src/ulde/assets/bjsgraps/components/bjs006/softball.ts

import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  OnDestroy,
} from '@angular/core';

import {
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
  DistanceConstraint,
  VertexBuffer,
  VertexData,
  TransformNode,
  Nullable,
  FloatArray,
  IndicesArray,
  LinesMesh,
  PhysicsEventType,
  PhysicsAggregateParameters,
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
  linked:
  {
    index: number,
    distance: number,
    constaint: DistanceConstraint
  }[], // indices of clothSpheres elements, which are linked by havokPhysics constraint, and distances between itself and its linked ones for later use
  initialPosition: Vector3,
  aggregate: PhysicsAggregate // for PhysicsAggreagte of s
};

@Component({
  selector: 'app-softball',
  imports: [],
  templateUrl: './softball.html',
  styleUrl: './softball.scss'
})
export class Softball
  implements OnInit, AfterViewInit, OnDestroy {

  static readonly graphId: string = 'bjs001';
  static readonly title = `${Softball.graphId}: Soft Ball`;

  @ViewChild('rendererCanvas', { static: true })
  public rendererCanvas!: ElementRef<HTMLCanvasElement>;

  private camera!: ArcRotateCamera;
  private light!: DirectionalLight;
  private havokPhysicsSubscription!: Subscription;
  private havokPlugin!: HavokPlugin;

  private ground: Nullable<Mesh> = null;
  private groundAggregate: Nullable<PhysicsAggregate> = null;

  private softball: Nullable<Mesh> = null;
  private softballAggregate: Nullable<PhysicsAggregate> = null;

  public softballPosition: Vector3 = new Vector3(0, 6, 0);
  private softballPositionKind: Nullable<FloatArray> = [];
  private softballIndices: Nullable<IndicesArray> = [];
  private softballSpheresContainer: Mesh[] = [];

  private shadowGenerator!: ShadowGenerator;

  private CoT!: TransformNode;

  private softballs: Mesh[] = []; // Array to track fire balls
  private facetBarypoints: Mesh[] = [];
  private facetNormalLines: [Vector3, Vector3][] = [];
  private lineSystem: Nullable<LinesMesh> = null;;

  public gravity: Vector3 = new Vector3(0, -9.8, 0); // default
  private elapsedTime = 0; // milliseconds
  // private assumedFramesPerSecond = 60;
  private continueUpdateConstraint = true;

  private softballSphereMass: number = 0.001;

  private auxClickSubscription!: Subscription;

  constructor(
    private engineService: EngineService,
    private bjsService: BjsService,
    // private ngZone: NgZone
  ) {

  }

  ngOnInit() { }

  async ngAfterViewInit() {
    // Initialize BabylonJS engine only if the platform is the browser
    if (isBrowser()) {

      this.initializeEngineAndScene();

    }
  }

  private async initializeEngineAndScene(): Promise<void> {

    // await this.engineService.init(this.rendererCanvas.nativeElement, 1080, 720, WebGPUEngine);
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
        `Error ${Softball.title} subscribeToHavokPhysics()`,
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
    this.gravity = identityGravity.multiplyByFloats(0.0 / assumedFramesPerSecond, -9.8 / assumedFramesPerSecond, 0.0 / assumedFramesPerSecond);
    this.engineService.getScene()?.enablePhysics(
      this.gravity,
      this.havokPlugin
    );
    // this.scene.enablePhysics(this.gravity, this.havokPlugin);
  }

  private finalizeSceneSetup(): void {
    const scene = this.engineService.getScene();
    if (!scene) return;

    // initial rendering of scene
    this.createScene();

    let frameCounter = 0;
    const numFrames = 20;

    let repetitions = 0;
    const maxRepetitions = 30;

    // callback event to update softball mesh positions
    const startTime = new Date().getTime();

    scene.onBeforeRenderObservable.add((eventData, eventState) => {

      const currentTime = new Date().getTime();
      this.elapsedTime = currentTime - startTime;
      const freq = Math.sin((this.elapsedTime % 1000) * 2.0 * Math.PI / 1000);

      // this.havokPlugin.setGravity(this.gravity.multiplyByFloats(freq, freq, freq));

      // allign softball vertex data to spheres vertex data
      if (this.softballSpheresContainer.length !== 0 && this.softball !== null && this.ground !== null) {

        const numOfContainer = this.softballSpheresContainer.length;
        // console.log(`Debug: allign softball vertex...`);

        // collect position data of each sphere
        const positions: number[] = this.softballSpheresContainer.flatMap((s: Mesh) => [s.position.x, s.position.y, s.position.z]);

        // test move softball
        // s.metadata.aggregate.body.setLinearVelocity(
        //   new Vector3(
        //     0.2 * (freq + 0.2),
        //     0, //(freq-0.2),
        //     -0.2 * (freq - 0.2)
        //   )
        // );

        // update softball vertice data with collected position data
        this.softball.setVerticesData(
          VertexBuffer.PositionKind,
          positions,
          true
        );
        const normals: number[] = [];
        VertexData.ComputeNormals(
          positions,
          this.softball.getIndices(),
          normals
        );
        this.softball.setVerticesData(
          VertexBuffer.NormalKind,
          normals,
          true
        );
        this.softball.refreshBoundingInfo();

        // update world matrix
        this.softball.computeWorldMatrix();
        this.ground.computeWorldMatrix();

        this.updatePhysicsInfo();

        // update physics constraint
        if (this.continueUpdateConstraint) {
          frameCounter++;
          if (frameCounter % numFrames === 0) { // Update every numFrames frames
            repetitions++;
            this.updateSoftballSpheresConstraint();
            if (repetitions >= maxRepetitions) {
              this.continueUpdateConstraint = false;
              frameCounter = 0;
              repetitions = 0;
              console.log(`Debug: this.updateSoftballSpheresConstraint() is finished after repetitions of`, maxRepetitions);

            }
          }
        }

      }

    })

    //callback event  to detect softball to collide with ground, and when collided, dispose all spheres to end behavior of all spheres pyhsics
    const debugOnCollideObservable = true;
    if (debugOnCollideObservable) {
      this.havokPlugin.onCollisionObservable.add((ev, state) => {
        if (this.softballSpheresContainer.length !== 0) {
          if (ev.collidedAgainst.transformNode.name == "ground" && ev.type == PhysicsEventType.COLLISION_CONTINUED) {
            // console.log(`Debug: Collided with `, ev.collidedAgainst.transformNode.name, ev.type);
            const stopCollapse = false;
            if (stopCollapse) {
              this.softballSpheresContainer.forEach(s => {
                s.dispose();
              });
              this.softballSpheresContainer.length = 0;
              this.collideEffect();
            }

            const bounce = false;
            if (bounce) {
              try {
                this.softballSpheresContainer.forEach(s => {
                  s.metadata.aggregate.body.setLinearVelocity(
                    new Vector3(0, 2.0, 0)
                  );
                  // s.metadata.aggregate.body.applyImpulse(new Vector3(0, 0.0001, 0), new Vector3(0, 6, 0));
                });
              }
              catch (error) {
                console.error("Failed to this.onCollisionObservable", error);

              }
            }

            //this.updateSoftballSpheresConstraint();

          }
        }
      })
    }

    // start rendering loop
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

    // remove registered callback functions
    this.havokPlugin.onCollisionObservable.observers.forEach(o => o.remove());

    // remove registered callback functions
    this.engineService.getScene()?.onAfterPhysicsObservable.observers.forEach(o => o.remove());


    if (this.softball) {
      this.softball.dispose();
    }
    if (this.softballAggregate) {
      this.softballAggregate.dispose();
    }
    if (this.ground) {
      this.ground.dispose();
    }
    if (this.groundAggregate) {
      this.groundAggregate.dispose();
    }

    this.clearSoftball();

    if (this.softballSpheresContainer) {
      this.softballSpheresContainer.forEach(s => {
        s.dispose();
      })
      this.softballSpheresContainer.length = 0;
    }

    // engine, scene, canvas etc.
    this.engineService.dispose();

    console.log(`Debug ${Softball.title} ngOnDestroy Completed`);
  }


  private createScene() {

    const scene = this.engineService.getScene();
    const canvas = this.engineService.getCanvas();
    if (
      scene === null ||
      canvas === null
    ) return;

    // Light seeting: This creates a light, aiming 0,1,0 - to the sky (non-mesh)
    const lightDirection = new Vector3(0, -1, 0)
    this.light = new DirectionalLight(
      "sun",
      lightDirection,
      scene
    );
    // this.light = new HemisphericLight("sun", new Vector3(-1, -1, -1), this.scene);
    this.light.position = new Vector3(0, 0, 0);
    this.light.autoCalcShadowZBounds = true;
    this.light.autoUpdateExtends = true;

    const light2Direction = new Vector3(0, 1, 0)
    const light2 = new DirectionalLight(
      "sun",
      light2Direction,
      scene
    );
    // this.light = new HemisphericLight("sun", new Vector3(-1, -1, -1), this.scene);
    light2.position = new Vector3(0, 0, 0);
    light2.autoCalcShadowZBounds = true;
    light2.autoUpdateExtends = true;

    // camera setting
    this.camera = new ArcRotateCamera(
      "ArcRotateCamera",
      Tools.ToRadians(60),
      Tools.ToRadians(80),
      30,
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

    // Ground setting
    const groundSize = 10;
    this.ground = MeshBuilder.CreateGround(
      "ground",
      {
        width: groundSize,
        height: groundSize,
        subdivisions: 1,
        updatable: true
      },
      scene
    );
    this.ground.position = new Vector3(0, 0, 0);
    const groundMat = new StandardMaterial(
      "groundMat",
      scene
    );
    groundMat.diffuseColor = new Color3(0.5, 0.3, 0.2);
    groundMat.backFaceCulling = false;
    this.ground.material = groundMat;
    this.ground.receiveShadows = true;
    this.ground.isVisible = true; // debug

    this.groundAggregate = new PhysicsAggregate(
      this.ground,
      PhysicsShapeType.BOX,
      {
        mass: 0.0,
        friction: 0.5,
        restitution: 1.0
      },
      scene
    );
    this.groundAggregate.body.setCollisionCallbackEnabled(true);



    // Shodow
    this.shadowGenerator = new ShadowGenerator(
      1024,
      this.light
    );
    this.shadowGenerator.setDarkness(0.6);

    // Center of transfoem node
    this.CoT = new TransformNode(
      "root",
      scene
    );

    // Axes

    const world = this.bjsService.Axes(
      (groundSize / 2) * 1.0,
      "Arial",
      36,
      Space.WORLD,
      scene
    );

  }


  public clickClearSoftballs() {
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

    this.clearSoftball();

  }


  private clearSoftball(): void {

    this.continueUpdateConstraint = false;

    this.softballSpheresContainer.forEach(s => {
      s.dispose();
    })
    this.softballSpheresContainer.length = 0;

    this.facetBarypoints.forEach(s => {
      s.dispose();
    })
    this.facetBarypoints.length = 0;

    this.facetNormalLines.length = 0;

    if (this.lineSystem) {
      this.lineSystem.dispose();
    }


    if (this.softball !== null) {
      this.softball.dispose();
      console.log(`Debug: this.softball wa disposed()`);
    }

    if (this.softballAggregate) {
      this.softballAggregate.dispose();
    }

  }


  private fireSoftball() {

    const scene = this.engineService.getScene();
    if (!scene) return;


    this.continueUpdateConstraint = true;

    const segments = 32;
    const diameter = 6;

    const optionsSoftballMesh = {
      segments: segments, diameter: diameter, updatable: true
    }

    this.softball = MeshBuilder.CreateSphere("softball", optionsSoftballMesh, scene);
    const material = new StandardMaterial(
      "softballMat",
      scene
    );
    const base = new Texture(
      "ulde/assets/textures/Oblong_Printed_Fabric_2k_16b_6lRSF1V/textures/Oblong_Printed_Fabric_baseColor.png"
    );
    material.diffuseTexture = base;
    const mask = new Texture(
      "ulde/assets/textures/Oblong_Printed_Fabric_2k_16b_6lRSF1V/textures/Oblong_Printed_Fabric_Mask.png"
    );
    material.opacityTexture = mask;
    const normal = new Texture(
      "ulde/assets/textures/Oblong_Printed_Fabric_2k_16b_6lRSF1V/textures/Oblong_Printed_Fabric_Normal.png"
    );
    material.bumpTexture = normal;

    // material.diffuseColor = new Color3(0.7, 0.7, 0.7);
    // material.backFaceCulling = true;
    material.wireframe = false;
    // console.log(`Debug: sphere options:`, this.softball.checkCollisions);

    // material.emissiveColor = new Color3(0.12, 0.62, 0.71);
    this.softball.material = material;
    this.softball.isPickable = false;
    this.softball.isVisible = true;
    this.softball.receiveShadows = true;
    this.softball.parent = this.CoT;
    this.shadowGenerator.addShadowCaster(this.softball);
    this.softball.computeWorldMatrix();

    // softball aggregate
    const debugCreateAggregate = false;
    if (debugCreateAggregate) {
      const optionsSoftballAggregate: PhysicsAggregateParameters = {
        mass: 0.1,
        restitution: 0.5,
        friction: 0.5,
      };
      this.softballAggregate = new PhysicsAggregate(
        this.softball,
        PhysicsShapeType.SPHERE,
        optionsSoftballAggregate,
        scene
      );
      this.softballAggregate.body.setCollisionCallbackEnabled(true);

      // this.softballAggregate.transformNode = this.softball;
    }

    // softball vertices and indices

    // this.softballPositionKind includes redundunt values due to floating erros, so that rounding makes them unique value, accordingly unique vertex vectors respectively. Finally we get spheresOfSoftball to implement physics constraints

    this.softballPositionKind = this.softball.getVerticesData(VertexBuffer.PositionKind);
    const verticesVec3Rounded: Vector3[] = [];
    this.softballPositionKind?.forEach((_, idx, original) => {
      if (idx % 3 === 0) {
        const v = Vector3.FromArray(original, idx);
        verticesVec3Rounded.push(new Vector3(
          Math.trunc(v.x * 100000) / 100000,
          Math.trunc(v.y * 100000) / 100000,
          Math.trunc(v.z * 100000) / 100000));
      }
    });

    const numOfVertices = verticesVec3Rounded.length;
    const numOfLesserCircles = segments + 3;
    const interval = numOfVertices / numOfLesserCircles;

    // debug
    if (false) {
      const uniqueIndices = verticesVec3Rounded.map((value, idx, original) => original.findIndex((v) => v.equals(value))
      ).filter((v, idx) => v === idx);
      const spheresOfSoftBall = uniqueIndices.map((v) => verticesVec3Rounded[v]);
      console.log(`Debug: Softball spheres witout redundancy=`, spheresOfSoftBall);
    }
    // console.log(`Debug: segments=${segments}, NumOf Vertices=${numOfVertices}, num of uniques=${uniqueIndices.length},interval=${interval}`);
    // console.log(`Debug: Vertices=`, verticesVec3Rounded;


    this.softballIndices = this.softball.getIndices();

    //  debug softball facets
    const debugDisplayFacets = false;
    if (debugDisplayFacets) {
      this.softball?.updateFacetData();
      const facetPositions = this.softball.getFacetLocalPositions();
      const facetNormals = this.softball.getFacetLocalNormals();
      console.log(`Debug: Facets Num:`, facetPositions?.length);

      facetPositions?.forEach((p, idx) => {

        // list of normal line
        const position = p.add(this.softballPosition);
        const line: [Vector3, Vector3] = [position, position.add(facetNormals[idx])];
        this.facetNormalLines.push(line);

        // sphere at facet position
        const facet = MeshBuilder.CreateSphere(`facets`, { diameter: 0.1 }, scene);
        const mat = new StandardMaterial("facets", scene);
        mat.diffuseColor = new Color3(1, 0, 0);
        facet.material = mat;
        facet.position = position;
        this.facetBarypoints.push(facet);

      })

      console.log(`Debug: facets normals:`, this.facetNormalLines);

      this.facetNormalLines.forEach(l => {
        console.log(`Debug: facet normal length`, (l[1].subtract(l[0])).normalize().length().toPrecision(7));

      });

      this.lineSystem = MeshBuilder.CreateLineSystem(
        "ls",
        {
          lines: this.facetNormalLines
        },
        scene
      );
      this.lineSystem.color = Color3.Red();

    }


    // generate spheres per softball vertex for simulating physics behaviors

    // clear softballSpheresContainer
    this.softballSpheresContainer.forEach(s => s.dispose());
    this.softballSpheresContainer.length = 0;

    // original sphere for later cloning
    const originalSphere = MeshBuilder.CreateSphere(
      `s`,
      {
        diameter: 0.01
      },
      scene
    );

    const poleSphere = MeshBuilder.CreateSphere(
      `s`,
      {
        diameter: 0.01
      },
      scene
    );
    originalSphere.parent = this.CoT;
    poleSphere.parent = this.CoT;

    // we use verticesVec3Rounded to update softball mesh vertices for the correct rendering
    let lesserCircleId = 0; // initial value
    verticesVec3Rounded.forEach((v, i) => {

      if (i % interval === 0) {
        lesserCircleId = i / interval;
      }

      const s = ((lesserCircleId == 0) || (lesserCircleId == numOfLesserCircles - 1)) ? poleSphere.clone(`pole-${i}`) : originalSphere.clone(`s-${i}`);

      s.parent = this.softball;
      // s.isVisible = false;
      s.isVisible = true; // for debug

      // position for spheres and softball
      s.position = v.add(this.softballPosition); // add offset

      const sphereMat = new StandardMaterial("sphereMat", scene);

      sphereMat.diffuseColor = new Color3(i / numOfVertices, 0, 1.0);

      s.material = sphereMat;

      const aggregate = new PhysicsAggregate(
        s,
        PhysicsShapeType.SPHERE,
        {
          mass: 0.01,
          restitution: 0.2,
          friction: 0.1
        },
        scene
      );
      // aggregate.body.setLinearDamping(1.0);


      const metadata: MeshMetadata = {
        lesserCircleId: lesserCircleId,
        linked: [], // indices of clothSpheres elements, which are linked by havokPhysics constraint, and distances between itself and its linked ones for later use
        initialPosition: s.position.clone(),//s.getAbsolutePosition()
        aggregate: aggregate
      };

      (s.metadata as MeshMetadata) = metadata;

      this.softballSpheresContainer.push(s);

    })

    // delete original objects as it is not necessary any more.
    originalSphere.dispose();
    poleSphere.dispose();

    // set distance constrains among spheres of softball
    for (let i = 0; i < numOfVertices; i += interval) {
      const lesserCircleId = i / interval;
      for (let j = 0; j < interval; j++) {

        const idx0 = i + j;
        const idx1 = i + (j + 1) % interval;
        const idx2 = (i + interval) + j;
        if (idx2 > (numOfVertices - 1)) { break; };

        // console.log(`Debug: set constraint idx0=${idx0}, idx1=${idx1}, idx2=${idx2},`)
        // keep top spheres together
        const fixedDistance = Math.PI * diameter / (2 * (segments + 2)) * 0.9;
        if (lesserCircleId == 0) {
          const distance = 0;
          const constraint = new DistanceConstraint(
            distance,
            this.engineService.getScene() ?? {} as Scene
          );
          this.havokPlugin.initConstraint(
            constraint,
            this.softballSpheresContainer[lesserCircleId].metadata.aggregate.body,
            this.softballSpheresContainer[idx1].metadata.aggregate.body);

          this.softballSpheresContainer[lesserCircleId].metadata.linked.push({
            lesserCircleId: lesserCircleId,
            index: idx1,
            distance: distance,
            constraint: constraint
          });

        }
        // keep bottom spheres together
        if (lesserCircleId == (numOfLesserCircles - 1)) {
          const distance = 0;
          const constraint = new DistanceConstraint(distance, this.engineService.getScene() ?? {} as Scene);
          this.havokPlugin.initConstraint(
            constraint,
            this.softballSpheresContainer[lesserCircleId * interval + 1].metadata.aggregate.body,
            this.softballSpheresContainer[idx1].metadata.aggregate.body
          );

          this.softballSpheresContainer[lesserCircleId * interval + 1].metadata.linked.push({
            lesserCircleId: lesserCircleId,
            index: idx1,
            distance: distance,
            constraint: constraint
          });

        }


        // implement horizontal constraints
        const distanceH = Vector3.Distance(
          this.softballSpheresContainer[idx0].position,
          this.softballSpheresContainer[idx1].position
        );
        const constraintH = new DistanceConstraint(
          distanceH, this.engineService.getScene() ?? {} as Scene
        );
        this.havokPlugin.initConstraint(
          constraintH,
          this.softballSpheresContainer[idx0].metadata.aggregate.body,
          this.softballSpheresContainer[idx1].metadata.aggregate.body
        );

        this.softballSpheresContainer[idx0].metadata.linked.push({
          index: idx1,
          distance: distanceH,
          constraint: constraintH
        });

        // implement vertical constraints
        const distanceV = Vector3.Distance(
          this.softballSpheresContainer[idx0].position,
          this.softballSpheresContainer[idx2].position
        );
        const constraintV = new DistanceConstraint(
          distanceV,
          this.engineService.getScene() ?? {} as Scene
        );
        this.havokPlugin.initConstraint(
          constraintV,
          this.softballSpheresContainer[idx0].metadata.aggregate.body,
          this.softballSpheresContainer[idx2].metadata.aggregate.body
        );

        this.softballSpheresContainer[idx0].metadata.linked.push({
          index: idx2,
          distance: distanceV,
          constraint: constraintV
        });
      }
    }
  };


  // https://doc.babylonjs.com/typedoc/classes/BABYLON.PhysicsBody#computemassproperties
  private updateSoftballSpheresConstraint() {

    const scene = this.engineService.getScene();
    if (scene === null) return;

    // update constraint for all spheres
    try {
      this.softballSpheresContainer.forEach((s, idx) => {
        // console.log(`Debug: constraints`);
        // console.log(`Debug: sphere=`, idx, s.name);
        s.computeWorldMatrix();
        s.metadata.linked.forEach((ele: { index: number, distance: number, constraint: DistanceConstraint }) => {

          this.softballSpheresContainer[ele.index].computeWorldMatrix();

          ele.distance = Vector3.Distance(
            s.position, //s.getAbsolutePosition(), //
            this.softballSpheresContainer[ele.index].position, //this.softballSpheresContainer[ele.index].getAbsolutePivotPoint(), //
          );

          // console.log(`Debug: constraints:`,   this.havokPlugin.getBodiesUsingConstraint(ele.constraint).length);

          // dispose old constraint
          this.havokPlugin.disposeConstraint(ele.constraint);
          ele.constraint.dispose();

          ele.constraint = new DistanceConstraint(
            ele.distance,
            scene
          );
          // this.havokPlugin.addConstraint(s.metadata.aggregate.body, this.softballSpheresContainer[ele.index].metadata.aggregate.body, ele.constraint);
          this.havokPlugin.initConstraint(
            ele.constraint,
            s.metadata.aggregate.body,
            this.softballSpheresContainer[ele.index].metadata.aggregate.body
          );

        });

        s.physicsBody?.setLinearDamping(1);

      });

    } catch (error) {
      console.error("Failed to this.havokPlugin.initConstraint", error);

    }

  }


  public clickFireSoftball(): void {
    // let firstTimeOnly = true;
    // const fireballSubscription = this.fireSoftball().subscribe({
    //   next: (collisionEvent: IBasePhysicsCollisionEvent) => {
    //     if (firstTimeOnly) {
    //       // console.log(collisionEvent);
    //       this.updateSoftballSpheresJoint();
    //       firstTimeOnly = false;
    //     }
    //   },
    //   error: (err) => {
    //     console.error('Something went wrong:', err);
    //   },
    //   complete: () => {
    //     console.log('Observable completed');
    //     firstTimeOnly = true;
    //     fireballSubscription.unsubscribe(); // Unsubscribe to avoid memory leaks
    //   }

    // });

    if (this.softball) {
      this.clearSoftball();
    }

    // UI effect
    this.flashEffect(); // trigger flash effect

    const fireButton = document.getElementById('fireSoftballButton');
    if (fireButton) {
      // console.log(`Debug: button`, fireButton);
      fireButton.textContent = "Ball Fired!";
      setTimeout(() => {
        fireButton.textContent = "Fire Ball";
      }, 1000);
    }

    this.fireSoftball();

  }


  private flashEffect(): void {

    const canvas = this.engineService.getCanvas();
    if (canvas === null) return;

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


  private collideEffect(): void {

    const canvas = this.engineService.getCanvas();
    if (canvas === null) return;

    const collideDiv = document.createElement('div');
    collideDiv.style.position = 'absolute';
    // collideDiv.id= "collideDiv"
    collideDiv.style.width = `${canvas.width}px`;
    collideDiv.style.height = `${canvas.height}px`;
    collideDiv.style.bottom = "6px";
    collideDiv.style.top = "0px";
    collideDiv.style.backgroundColor = 'rgba(255, 0, 0, 0.3)';
    collideDiv.style.zIndex = '10';

    // Create the <p> element for message
    const msg = document.createElement("p");
    msg.style.textAlign = "center";
    msg.style.display = "block";
    msg.style.fontSize = "20px";
    msg.style.color = "blue";
    msg.style.transition = "background-color 0.3s";
    msg.textContent = "Softball landed Ground!";

    // Append <p> element to collideDiv
    collideDiv.appendChild(msg);
    // and Append collideDiv to canvas
    canvas.parentElement?.appendChild(collideDiv);

    setTimeout(() => {
      collideDiv.style.transition = 'opacity 1.0s';
      // collideDiv.getBoundingClientRect();
      collideDiv.style.opacity = '0';
      setTimeout(() => {
        collideDiv.parentElement?.removeChild(collideDiv);
      }, 300);
    }, 500);

  }

  private updatePhysicsInfo(): void {
    // To be coded
  }

}

export default Softball;
