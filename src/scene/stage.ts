import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  FLOOR_ELEVATION,
  TOUR_STOPS,
  type CutawayLevel,
  type ExploreMode,
  type FloorLevelId,
  type LightingPreset,
} from '../data/rooms';
import { createVillaMaterials } from './materials';
import { buildDreamVilla, type VillaModel } from './villa';

interface LightingConfig {
  sky: THREE.Color;
  sunPos: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  envIntensity: number;
  nightFactor: number;
}

const LIGHTING: Record<LightingPreset, LightingConfig> = {
  day: {
    sky: new THREE.Color('#EAE6DF'),
    sunPos: new THREE.Vector3(18, 26, 16),
    sunColor: new THREE.Color('#FFF8EC'),
    sunIntensity: 2.35,
    hemiSky: new THREE.Color('#F2F6FA'),
    hemiGround: new THREE.Color('#BEB5A5'),
    hemiIntensity: 0.9,
    envIntensity: 0.48,
    nightFactor: 0,
  },
  sunset: {
    sky: new THREE.Color('#DFC4B0'),
    sunPos: new THREE.Vector3(-22, 9.5, 14),
    sunColor: new THREE.Color('#FFAF70'),
    sunIntensity: 2.45,
    hemiSky: new THREE.Color('#F5CFAF'),
    hemiGround: new THREE.Color('#705D50'),
    hemiIntensity: 0.72,
    envIntensity: 0.36,
    nightFactor: 0.35,
  },
  night: {
    sky: new THREE.Color('#101722'),
    sunPos: new THREE.Vector3(-12, 22, -16),
    sunColor: new THREE.Color('#7B9CC9'),
    sunIntensity: 0.55,
    hemiSky: new THREE.Color('#203048'),
    hemiGround: new THREE.Color('#14181F'),
    hemiIntensity: 0.38,
    envIntensity: 0.14,
    nightFactor: 1.0,
  },
};

export interface WalkInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  turnLeft: boolean;
  turnRight: boolean;
}

export class VillaStage {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmrem: THREE.PMREMGenerator;
  private envTarget: THREE.WebGLRenderTarget;
  private materials = createVillaMaterials();
  private villa: VillaModel;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private currentSky = LIGHTING.day.sky.clone();
  private currentNightFactor = 0;

  private mode: ExploreMode = 'tour';
  private lighting: LightingPreset = 'day';
  private cutaway: CutawayLevel = 'all';
  private activeStopIndex = 0;

  // Camera transition targets (Tour & Dollhouse)
  private desiredCamPos = new THREE.Vector3();
  private desiredTarget = new THREE.Vector3();
  private isTransitioning = false;

  // First-person Walk state
  private walkFloor: FloorLevelId = 'ground';
  private walkPos = new THREE.Vector3(-0.5, 1.62, -10.4);
  private walkTargetY = 1.62;
  private walkYaw = Math.PI;
  private walkPitch = -0.05;
  private tempDir = new THREE.Vector3();
  private isDraggingLook = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  public walkInput: WalkInputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    turnLeft: false,
    turnRight: false,
  };

  private rafId = 0;
  private lastFrame = performance.now();
  private startTime = performance.now();
  private isDisposed = false;

  private onResizeBound: () => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.scene = new THREE.Scene();
    this.scene.background = this.currentSky;
    this.scene.fog = new THREE.Fog(this.currentSky, 26, 68);

    this.camera = new THREE.PerspectiveCamera(
      44,
      window.innerWidth / window.innerHeight,
      0.1,
      140,
    );

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 48.0;
    this.controls.addEventListener('start', () => {
      // Release automatic camera lerp as soon as the user grabs the orbit view
      this.isTransitioning = false;
    });

    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTarget = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envTarget.texture;
    this.scene.environmentIntensity = LIGHTING.day.envIntensity;

    this.hemiLight = new THREE.HemisphereLight(
      LIGHTING.day.hemiSky,
      LIGHTING.day.hemiGround,
      LIGHTING.day.hemiIntensity,
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(
      LIGHTING.day.sunColor,
      LIGHTING.day.sunIntensity,
    );
    this.sunLight.position.copy(LIGHTING.day.sunPos);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 70;
    const d = 17;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.villa = buildDreamVilla(this.materials);
    this.scene.add(this.villa.root);

    this.onResizeBound = this.handleResize.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);

    window.addEventListener('resize', this.onResizeBound);
    this.canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);

    this.goToTourStop(0, true);
    this.animate();
  }

  private portraitScale(): number {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    return aspect < 1 ? Math.min(2.15, 1.08 / Math.max(0.46, aspect)) : 1;
  }

  public setExploreMode(nextMode: ExploreMode): void {
    this.mode = nextMode;

    if (nextMode === 'tour' || nextMode === 'plan2d') {
      this.controls.enabled = nextMode === 'tour';
      this.goToTourStop(this.activeStopIndex, false);
      return;
    }

    if (nextMode === 'walk') {
      this.controls.enabled = false;
      this.isTransitioning = false;
      this.villa.setCutaway('all');
      const stop = TOUR_STOPS[this.activeStopIndex];
      this.walkFloor = stop.walkFloor;
      this.walkTargetY = FLOOR_ELEVATION[this.walkFloor] + 1.62;
      this.walkPos.set(stop.walkSpawn.x, this.walkTargetY, stop.walkSpawn.z);
      this.walkYaw = stop.walkSpawn.yaw;
      this.walkPitch = -0.04;
      return;
    }

    // Dollhouse mode
    this.controls.enabled = true;
    this.setDollhouseCutaway(this.cutaway);
    this.resetDollhouseView();
  }

  public goToTourStop(index: number, immediate = false): void {
    const clamped = Math.max(0, Math.min(TOUR_STOPS.length - 1, index));
    this.activeStopIndex = clamped;
    const stop = TOUR_STOPS[clamped];

    this.cutaway = stop.cutaway;
    this.villa.setCutaway(stop.cutaway);

    const scale = this.portraitScale();
    const target = new THREE.Vector3(...stop.target);
    const cam = new THREE.Vector3(...stop.camPos);

    if (scale > 1) {
      const offset = cam.clone().sub(target).multiplyScalar(scale * 0.88);
      cam.copy(target).add(offset);
    }

    this.desiredTarget.copy(target);
    this.desiredCamPos.copy(cam);

    if (immediate) {
      this.camera.position.copy(this.desiredCamPos);
      this.controls.target.copy(this.desiredTarget);
      this.controls.update();
      this.isTransitioning = false;
    } else {
      this.isTransitioning = true;
    }
  }

  public setDollhouseCutaway(level: CutawayLevel): void {
    this.cutaway = level;
    if (this.mode === 'dollhouse') {
      this.villa.setCutaway(level);
    }
  }

  public resetDollhouseView(): void {
    const scale = this.portraitScale();
    const yBase =
      this.cutaway === 'ground'
        ? 1.2
        : this.cutaway === 'floor1'
          ? 3.8
          : this.cutaway === 'floor2'
            ? 6.4
            : 4.0;
    this.desiredTarget.set(0, yBase, 0.2);
    this.desiredCamPos.set(
      17.5 * scale * 0.88,
      (yBase + 11.5) * (scale > 1 ? 1.15 : 1),
      19.5 * scale * 0.88,
    );
    this.isTransitioning = true;
  }

  public setWalkFloor(floor: FloorLevelId): void {
    this.walkFloor = floor;
    this.walkTargetY = FLOOR_ELEVATION[floor] + 1.62;
  }

  public setLighting(preset: LightingPreset): void {
    this.lighting = preset;
  }

  private handlePointerDown(e: PointerEvent): void {
    if (this.mode !== 'walk') return;
    this.isDraggingLook = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.mode !== 'walk' || !this.isDraggingLook) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    this.walkYaw -= dx * 0.0045;
    this.walkPitch = THREE.MathUtils.clamp(
      this.walkPitch - dy * 0.0038,
      -1.05,
      1.05,
    );
  }

  private handlePointerUp(): void {
    this.isDraggingLook = false;
  }

  private handleResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h, false);
  }

  private updateWalkMovement(dt: number): void {
    const turnSpeed = 1.85;
    if (this.walkInput.turnLeft) this.walkYaw += turnSpeed * dt;
    if (this.walkInput.turnRight) this.walkYaw -= turnSpeed * dt;

    const speed = 4.5 * dt;
    const forwardX = -Math.sin(this.walkYaw);
    const forwardZ = -Math.cos(this.walkYaw);
    const rightX = Math.cos(this.walkYaw);
    const rightZ = -Math.sin(this.walkYaw);

    let moveX = 0;
    let moveZ = 0;

    if (this.walkInput.forward) {
      moveX += forwardX;
      moveZ += forwardZ;
    }
    if (this.walkInput.backward) {
      moveX -= forwardX;
      moveZ -= forwardZ;
    }
    if (this.walkInput.right) {
      moveX += rightX;
      moveZ += rightZ;
    }
    if (this.walkInput.left) {
      moveX -= rightX;
      moveZ -= rightZ;
    }

    const len = Math.hypot(moveX, moveZ);
    if (len > 0.0001) {
      this.walkPos.x = THREE.MathUtils.clamp(
        this.walkPos.x + (moveX / len) * speed,
        -8.6,
        8.6,
      );
      this.walkPos.z = THREE.MathUtils.clamp(
        this.walkPos.z + (moveZ / len) * speed,
        -13.4,
        11.4,
      );
    }

    this.walkPos.y = THREE.MathUtils.lerp(this.walkPos.y, this.walkTargetY, 0.14);
    this.camera.position.copy(this.walkPos);

    const lookDist = 4;
    const lookTarget = new THREE.Vector3(
      this.walkPos.x - Math.sin(this.walkYaw) * Math.cos(this.walkPitch) * lookDist,
      this.walkPos.y + Math.sin(this.walkPitch) * lookDist,
      this.walkPos.z - Math.cos(this.walkYaw) * Math.cos(this.walkPitch) * lookDist,
    );
    this.camera.lookAt(lookTarget);
  }

  private animate = (): void => {
    if (this.isDisposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    const elapsed = (now - this.startTime) * 0.001;

    this.villa.update(elapsed);

    // Smooth lighting & atmosphere interpolation
    const cfg = LIGHTING[this.lighting];
    this.currentSky.lerp(cfg.sky, 0.07);
    (this.scene.background as THREE.Color).copy(this.currentSky);
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.copy(this.currentSky);
    }
    this.sunLight.position.lerp(cfg.sunPos, 0.07);
    this.sunLight.color.lerp(cfg.sunColor, 0.07);
    this.sunLight.intensity = THREE.MathUtils.lerp(
      this.sunLight.intensity,
      cfg.sunIntensity,
      0.07,
    );
    this.hemiLight.color.lerp(cfg.hemiSky, 0.07);
    this.hemiLight.groundColor.lerp(cfg.hemiGround, 0.07);
    this.hemiLight.intensity = THREE.MathUtils.lerp(
      this.hemiLight.intensity,
      cfg.hemiIntensity,
      0.07,
    );
    this.scene.environmentIntensity = THREE.MathUtils.lerp(
      this.scene.environmentIntensity,
      cfg.envIntensity,
      0.07,
    );
    this.currentNightFactor = THREE.MathUtils.lerp(
      this.currentNightFactor,
      cfg.nightFactor,
      0.07,
    );
    this.villa.setNightFactor(this.currentNightFactor);

    if (this.mode === 'walk') {
      this.updateWalkMovement(dt);
    } else {
      if (this.isTransitioning) {
        this.camera.position.lerp(this.desiredCamPos, 0.085);
        this.controls.target.lerp(this.desiredTarget, 0.085);
        if (
          this.camera.position.distanceTo(this.desiredCamPos) < 0.05 &&
          this.controls.target.distanceTo(this.desiredTarget) < 0.05
        ) {
          this.isTransitioning = false;
        }
      }
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
  };

  public getNorthCompassDeg(): number {
    this.camera.getWorldDirection(this.tempDir);
    const heading = Math.atan2(this.tempDir.x, -this.tempDir.z);
    return (-heading * 180) / Math.PI;
  }

  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResizeBound);
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.controls.dispose();
    this.envTarget.dispose();
    this.pmrem.dispose();
    this.materials.dispose();
    this.renderer.dispose();
  }
}
