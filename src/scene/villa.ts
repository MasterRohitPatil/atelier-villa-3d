import * as THREE from 'three';
import { FLOOR_HEIGHT, type CutawayLevel } from '../data/rooms';
import {
  createAccentChair,
  createBed,
  createBookshelf,
  createClockwiseDogLegStair,
  createCoffeeTable,
  createDiningSet,
  createDoorFrame,
  createEntryGate,
  createFloorLamp,
  createKitchenDryIsland,
  createKitchenWet,
  createMandirAltar,
  createMinimalBike,
  createMinimalCar,
  createPaintingFrame,
  createPlanterTree,
  createPoolLounger,
  createSofaL,
  createSofaStraight,
  createStorageRacks,
  createStudyDesk,
  createWardrobe,
  createWashroomFixtures,
} from './furniture';
import type { VillaMaterials } from './materials';

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  cast = true,
  receive = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

function addWallWithDoor(
  parent: THREE.Object3D,
  mats: VillaMaterials,
  opts: {
    axis: 'x' | 'z';
    fixedCoord: number;
    start: number;
    end: number;
    doorCenter: number;
    doorWidth?: number;
    doorHeight?: number;
    wallHeight?: number;
    baseY: number;
    thickness?: number;
    mat?: THREE.Material;
    openAngle?: number;
    isDouble?: boolean;
    isGlass?: boolean;
  },
): void {
  const {
    axis,
    fixedCoord,
    start,
    end,
    doorCenter,
    doorWidth = 1.0,
    doorHeight = 2.25,
    wallHeight = 2.98,
    baseY,
    thickness = 0.16,
    mat = mats.plaster,
    openAngle = 0.52,
    isDouble = false,
    isGlass = false,
  } = opts;

  const doorStart = doorCenter - doorWidth * 0.5;
  const doorEnd = doorCenter + doorWidth * 0.5;
  const leftLen = doorStart - start;
  const rightLen = end - doorEnd;
  const lintelH = Math.max(0.1, wallHeight - doorHeight);

  const placeSeg = (segStart: number, len: number, h: number, yOff: number) => {
    if (len <= 0.02) return;
    const mid = segStart + len * 0.5;
    if (axis === 'x') {
      addBox(parent, len, h, thickness, mat, mid, baseY + yOff + h * 0.5, fixedCoord);
    } else {
      addBox(parent, thickness, h, len, mat, fixedCoord, baseY + yOff + h * 0.5, mid);
    }
  };

  placeSeg(start, leftLen, wallHeight, 0);
  placeSeg(doorEnd, rightLen, wallHeight, 0);
  placeSeg(doorStart, doorWidth, lintelH, doorHeight);

  const door = createDoorFrame(mats, doorWidth, doorHeight, openAngle, isDouble, isGlass);
  if (axis === 'x') {
    door.position.set(doorCenter, baseY, fixedCoord);
  } else {
    door.position.set(fixedCoord, baseY, doorCenter);
    door.rotation.y = Math.PI / 2;
  }
  parent.add(door);
}

/**
 * 15.2m x 9.4m structural slab (X: -7.6..+7.6, Z: -2.6..+6.8)
 * with aligned South clockwise stairwell cutout at X: -2.4..+0.6, Z: +3.4..+6.65.
 */
function addSlabWithStairwell(
  parent: THREE.Object3D,
  topY: number,
  thickness: number,
  mat: THREE.Material,
): void {
  const cy = topY - thickness * 0.5;
  // North continuous slab (Z: -2.6..+3.4)
  addBox(parent, 15.2, thickness, 6.0, mat, 0, cy, 0.4);
  // South-West slab (X: -7.6..-2.4, Z: +3.4..+6.8)
  addBox(parent, 5.2, thickness, 3.4, mat, -5.0, cy, 5.1);
  // South-East slab (X: +0.6..+7.6, Z: +3.4..+6.8)
  addBox(parent, 7.0, thickness, 3.4, mat, 4.1, cy, 5.1);
  // South edge rim closing stairwell (X: -2.4..+0.6, Z: +6.65..+6.8)
  addBox(parent, 3.0, thickness, 0.15, mat, -0.9, cy, 6.725);
}

function addGlassWall(
  parent: THREE.Object3D,
  length: number,
  height: number,
  baseY: number,
  x: number,
  z: number,
  rotateY: number,
  mats: VillaMaterials,
  mullions = 4,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.rotation.y = rotateY;
  addBox(g, length, height, 0.04, mats.glass, 0, height * 0.5, 0, false, false);
  addBox(g, length, 0.06, 0.08, mats.charcoal, 0, 0.03, 0);
  addBox(g, length, 0.06, 0.08, mats.charcoal, 0, height - 0.03, 0);
  for (let i = 0; i <= mullions; i++) {
    const mx = -length * 0.5 + (length / mullions) * i;
    addBox(g, 0.05, height, 0.07, mats.charcoal, mx, height * 0.5, 0);
  }
  parent.add(g);
}

export interface VillaModel {
  root: THREE.Group;
  setCutaway: (level: CutawayLevel) => void;
  setNightFactor: (factor: number) => void;
  update: (elapsed: number) => void;
}

/**
 * North-Facing Vastu Shastra Compliant Residence (-Z = North, +Z = South, +X = East, -X = West)
 */
export function buildDreamVilla(mats: VillaMaterials): VillaModel {
  const root = new THREE.Group();

  const siteGroup = new THREE.Group();
  const groundGroup = new THREE.Group();
  const floor1Group = new THREE.Group();
  const floor2Group = new THREE.Group();
  const rooftopGroup = new THREE.Group();

  root.add(siteGroup, groundGroup, floor1Group, floor2Group, rooftopGroup);

  const nightLights: { light: THREE.PointLight; maxIntensity: number }[] = [];
  function addNightLight(
    parent: THREE.Object3D,
    color: number,
    maxIntensity: number,
    distance: number,
    x: number,
    y: number,
    z: number,
  ): void {
    const pt = new THREE.PointLight(color, 0, distance, 1.5);
    pt.position.set(x, y, z);
    parent.add(pt);
    nightLights.push({ light: pt, maxIntensity });
  }

  // =========================================================
  // 1. SITE: NORTH ENTRY GATES, NW PARKING, NE RECESSED POOL
  // =========================================================
  addBox(siteGroup, 28, 0.4, 34, mats.concreteDark, 0, -1.0, 0, false, true);

  // Split lawn slabs around NW Driveway & NE Pool Cutout (ZERO overlap!)
  addBox(siteGroup, 18.0, 0.8, 5.2, mats.grass, 0, -0.42, 9.4, false, true); // South rear setback
  addBox(siteGroup, 1.4, 0.8, 9.4, mats.grass, -8.3, -0.42, 2.1, false, true); // West setback
  addBox(siteGroup, 1.4, 0.8, 9.4, mats.grass, 8.3, -0.42, 2.1, false, true); // East setback
  addBox(siteGroup, 3.2, 0.8, 9.4, mats.grass, 0.2, -0.42, -7.3, false, true); // North entry garden
  addBox(siteGroup, 7.2, 0.8, 1.6, mats.grass, 5.4, -0.42, -11.2, false, true); // NE north of pool
  addBox(siteGroup, 1.2, 0.8, 7.8, mats.grass, 8.4, -0.42, -6.5, false, true); // NE east of pool

  // Perimeter Boundary Walls + Charcoal Coping Caps
  addBox(siteGroup, 0.24, 1.75, 24.0, mats.concrete, -9.0, 0.875, 0);
  addBox(siteGroup, 0.3, 0.08, 24.0, mats.charcoal, -9.0, 1.79, 0);
  addBox(siteGroup, 0.24, 1.75, 24.0, mats.concrete, 9.0, 0.875, 0);
  addBox(siteGroup, 0.3, 0.08, 24.0, mats.charcoal, 9.0, 1.79, 0);
  addBox(siteGroup, 18.2, 1.75, 0.24, mats.concrete, 0, 0.875, 12.0); // South rear boundary
  addBox(siteGroup, 18.3, 0.08, 0.3, mats.charcoal, 0, 1.79, 12.0);

  // NORTH Street Frontage (Z = -12.0): NW Vehicle Gate, North Ped Gate, NE Privacy Screen Wall
  addBox(siteGroup, 0.8, 1.55, 0.24, mats.concrete, -8.6, 0.775, -12.0);
  addBox(siteGroup, 1.0, 1.55, 0.24, mats.concrete, -1.7, 0.775, -12.0);
  addBox(siteGroup, 7.8, 2.05, 0.24, mats.concrete, 5.1, 1.025, -12.0); // Private NE pool street screen
  addBox(siteGroup, 7.9, 0.08, 0.3, mats.charcoal, 5.1, 2.09, -12.0);
  // Teak privacy screen slats along NE front courtyard
  for (let i = 0; i < 16; i++) {
    addBox(siteGroup, 0.08, 0.4, 0.06, mats.teak, 1.6 + i * 0.45, 2.25, -12.0);
  }
  // Divider screen wall separating North pedestrian walk from NE pool garden
  addBox(siteGroup, 0.18, 1.65, 6.2, mats.concrete, 1.25, 0.825, -8.9);

  const carGate = createEntryGate(mats, 5.6, true);
  carGate.position.set(-5.1, 0, -12.0);
  siteGroup.add(carGate);

  const pedGate = createEntryGate(mats, 1.6, false);
  pedGate.position.set(-0.3, 0, -12.0);
  siteGroup.add(pedGate);

  // North Street Road Apron
  addBox(siteGroup, 19.2, 0.08, 2.4, mats.concreteDark, 0, -0.05, -13.2, false, true);

  // NW Paved Driveway & Covered Carport (1 Car + 2 Bikes)
  addBox(siteGroup, 7.4, 0.8, 9.4, mats.stoneTile, -5.1, -0.39, -7.3, false, true);
  addBox(siteGroup, 6.6, 0.2, 5.4, mats.concrete, -4.9, 2.98, -7.6);
  addBox(siteGroup, 6.4, 0.04, 5.2, mats.teak, -4.9, 2.86, -7.6);
  addBox(siteGroup, 0.18, 2.9, 0.18, mats.charcoal, -8.0, 1.45, -10.1);
  addBox(siteGroup, 0.18, 2.9, 0.18, mats.charcoal, -1.8, 1.45, -10.1);
  addBox(siteGroup, 0.18, 2.9, 0.18, mats.charcoal, -8.0, 1.45, -5.1);
  addBox(siteGroup, 0.18, 2.9, 0.18, mats.charcoal, -1.8, 1.45, -5.1);

  const car = createMinimalCar(mats);
  car.position.set(-3.5, 0.01, -7.6);
  siteGroup.add(car);

  const bike1 = createMinimalBike(mats);
  bike1.position.set(-6.0, 0.01, -7.5);
  siteGroup.add(bike1);

  const bike2 = createMinimalBike(mats);
  bike2.position.set(-7.0, 0.01, -7.7);
  bike2.rotation.y = 0.14;
  siteGroup.add(bike2);

  // North Entry Porch (X: -1.5..+0.9, Z: -4.6..-2.6) + Stepping Stones
  addBox(siteGroup, 2.5, 0.16, 2.1, mats.stoneTile, -0.3, 0.08, -3.65, false, true);
  addBox(siteGroup, 2.1, 0.08, 0.45, mats.stoneTile, -0.3, 0.04, -4.9, false, true);
  addBox(siteGroup, 2.6, 0.18, 2.2, mats.concrete, -0.3, 2.92, -3.7);
  addBox(siteGroup, 2.4, 0.04, 2.0, mats.teak, -0.3, 2.81, -3.7);
  addBox(siteGroup, 0.14, 2.75, 0.14, mats.charcoal, -1.42, 1.45, -4.65);
  addBox(siteGroup, 0.14, 2.75, 0.14, mats.charcoal, 0.82, 1.45, -4.65);

  for (let i = 0; i < 6; i++) {
    addBox(siteGroup, 1.35, 0.06, 0.72, mats.stoneTile, -0.3, 0.02, -5.8 - i * 1.05, false, true);
  }

  // NE Private Courtyard Sun Deck & Loungers (Z: -5.2..-2.6)
  addBox(siteGroup, 6.4, 0.12, 2.6, mats.teak, 4.6, 0.05, -3.9, false, true);
  const lounger1 = createPoolLounger(mats);
  lounger1.position.set(2.8, 0.11, -3.9);
  siteGroup.add(lounger1);
  const lounger2 = createPoolLounger(mats);
  lounger2.position.set(4.0, 0.11, -3.9);
  siteGroup.add(lounger2);
  addBox(siteGroup, 0.55, 0.38, 0.55, mats.travertine, 3.4, 0.3, -3.9);

  // TRUE RECESSED NE SWIMMING POOL (X: +1.8..+7.8, Z: -10.4..-5.2 = 6.0m x 5.2m)
  addBox(siteGroup, 6.76, 0.1, 0.38, mats.stoneTile, 4.8, 0.04, -5.01, false, true); // South coping
  addBox(siteGroup, 6.76, 0.1, 0.38, mats.stoneTile, 4.8, 0.04, -10.59, false, true); // North coping
  addBox(siteGroup, 0.38, 0.1, 5.2, mats.stoneTile, 1.61, 0.04, -7.8, false, true); // West coping
  addBox(siteGroup, 0.38, 0.1, 5.2, mats.stoneTile, 7.99, 0.04, -7.8, false, true); // East coping

  // Recessed tiled basin floor & 4 vertical tiled walls
  addBox(siteGroup, 6.0, 0.12, 5.2, mats.poolTile, 4.8, -0.78, -7.8, false, true);
  addBox(siteGroup, 6.0, 0.85, 0.1, mats.poolTile, 4.8, -0.35, -5.25, false, true);
  addBox(siteGroup, 6.0, 0.85, 0.1, mats.poolTile, 4.8, -0.35, -10.35, false, true);
  addBox(siteGroup, 0.1, 0.85, 5.2, mats.poolTile, 1.85, -0.35, -7.8, false, true);
  addBox(siteGroup, 0.1, 0.85, 5.2, mats.poolTile, 7.75, -0.35, -7.8, false, true);

  // 3 Submerged Entry Steps along South-West shallow edge
  addBox(siteGroup, 1.4, 0.22, 0.45, mats.poolTile, 2.7, -0.15, -5.5, false, true);
  addBox(siteGroup, 1.4, 0.44, 0.45, mats.poolTile, 2.7, -0.26, -5.95, false, true);
  addBox(siteGroup, 1.4, 0.66, 0.45, mats.poolTile, 2.7, -0.37, -6.4, false, true);

  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(5.92, 5.12), mats.water);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(4.8, 0.02, -7.8);
  poolWater.receiveShadow = true;
  siteGroup.add(poolWater);

  addNightLight(siteGroup, 0x3ecae8, 6.5, 11, 3.6, 0.35, -7.8);
  addNightLight(siteGroup, 0x3ecae8, 6.5, 11, 6.2, 0.35, -7.8);

  // Courtyard & Perimeter Landscape Trees
  for (const [tx, tz, h] of [
    [8.2, -11.1, 2.9],
    [8.2, -3.5, 2.3],
    [-8.1, 10.6, 2.8],
    [7.8, 10.4, 2.6],
    [0.8, -10.8, 2.1],
  ] as [number, number, number][]) {
    const t = createPlanterTree(mats, h);
    t.position.set(tx, 0, tz);
    siteGroup.add(t);
  }

  // =========================================================
  // 2. GROUND FLOOR (y = 0 .. 3.2) — Travertine Stone Flooring
  // =========================================================
  addBox(groundGroup, 15.2, 0.16, 9.4, mats.travertine, 0, -0.06, 2.1, false, true);

  // Exterior Ground Walls (height 3.0m)
  addBox(groundGroup, 0.24, 3.0, 9.4, mats.concrete, -7.48, 1.5, 2.1); // West wall
  addBox(groundGroup, 0.24, 3.0, 9.4, mats.concrete, 7.48, 1.5, 2.1); // East wall
  // South Rear Wall (Solid SW Living backing, stair wall, SE Kitchen/Pantry window)
  addBox(groundGroup, 10.2, 3.0, 0.22, mats.concrete, -2.4, 1.5, 6.7);
  addBox(groundGroup, 4.8, 1.3, 0.22, mats.concrete, 5.1, 0.65, 6.7);
  addBox(groundGroup, 4.8, 0.55, 0.22, mats.concrete, 5.1, 2.72, 6.7);
  addGlassWall(groundGroup, 4.6, 1.15, 1.3, 5.1, 6.7, 0, mats, 3);

  // North Front Wall (Z = -2.5): NW Bath wall, Framed Double Main Door (X = -0.3),
  // Full Glass opening to NE Pool Deck (X: +0.7..+3.8), Mandir North wall (X: +3.8..+7.48)
  addBox(groundGroup, 6.0, 3.0, 0.22, mats.concrete, -4.5, 1.5, -2.5);
  addWallWithDoor(groundGroup, mats, {
    axis: 'x',
    fixedCoord: -2.5,
    start: -1.5,
    end: 0.9,
    doorCenter: -0.3,
    doorWidth: 1.55,
    doorHeight: 2.4,
    wallHeight: 3.0,
    baseY: 0,
    thickness: 0.22,
    mat: mats.concrete,
    openAngle: -0.55,
    isDouble: true,
  });
  addGlassWall(groundGroup, 2.9, 2.98, 0.02, 2.35, -2.5, 0, mats, 2);
  addBox(groundGroup, 3.7, 3.0, 0.22, mats.concrete, 5.65, 1.5, -2.5);

  // Ground Interior Partitions
  // 1) NW Powder Washroom (X: -7.36..-4.6, Z: -2.4..+0.2)
  addBox(groundGroup, 2.8, 3.0, 0.16, mats.plaster, -6.0, 1.5, 0.2);
  addWallWithDoor(groundGroup, mats, {
    axis: 'z',
    fixedCoord: -4.6,
    start: -2.4,
    end: 0.2,
    doorCenter: -1.1,
    doorWidth: 0.85,
    baseY: 0,
    openAngle: 0.48,
  });

  // 2) NE Mandir Sanctuary (X: +3.8..+7.36, Z: -2.4..+0.6) — ZERO shared washrooms!
  addBox(groundGroup, 3.6, 3.0, 0.16, mats.plaster, 5.6, 1.5, 0.6);
  const mandirDoor = createDoorFrame(mats, 0.95, 2.25, -0.52, false, false);
  mandirDoor.position.set(3.8, 0, -1.8);
  mandirDoor.rotation.y = Math.PI / 2;
  groundGroup.add(mandirDoor);
  for (let i = 0; i < 8; i++) {
    addBox(groundGroup, 0.06, 2.9, 0.08, mats.teak, 3.8, 1.45, -1.1 + i * 0.22);
  }

  // 3) SE Closed Indian Cooking Kitchen (X: +2.8..+7.36, Z: +0.6..+4.6) with framed glass door
  addWallWithDoor(groundGroup, mats, {
    axis: 'z',
    fixedCoord: 2.8,
    start: 0.6,
    end: 4.6,
    doorCenter: 2.3,
    doorWidth: 1.4,
    doorHeight: 2.45,
    baseY: 0,
    openAngle: 0.38,
    isGlass: true,
  });

  // 4) SE Storage / Utility Pantry (X: +2.8..+7.36, Z: +4.6..+6.6)
  addWallWithDoor(groundGroup, mats, {
    axis: 'x',
    fixedCoord: 4.6,
    start: 2.8,
    end: 7.36,
    doorCenter: 4.1,
    doorWidth: 0.95,
    baseY: 0,
    openAngle: 0.5,
  });

  // Ground Interior Furniture & Finishes
  // NW Powder Washroom
  const groundBath = createWashroomFixtures(mats, false);
  groundBath.scale.set(0.84, 1, 0.96);
  groundBath.position.set(-6.0, 0.02, -1.1);
  groundGroup.add(groundBath);

  // SW Living Room (Marble & Fluted Walnut Media Feature Wall + Bouclé L-Sofa + Cognac Chair)
  addBox(groundGroup, 0.08, 2.9, 3.2, mats.calacatta, -7.32, 1.47, 3.4);
  for (let i = 0; i < 8; i++) {
    addBox(groundGroup, 0.05, 2.9, 0.06, mats.walnut, -7.28, 1.47, 0.6 + i * 0.14);
    addBox(groundGroup, 0.05, 2.9, 0.06, mats.walnut, -7.28, 1.47, 5.15 + i * 0.14);
  }
  addBox(groundGroup, 0.48, 0.45, 3.0, mats.walnut, -7.02, 0.24, 3.4);
  addBox(groundGroup, 0.06, 1.05, 1.9, mats.tvScreen, -7.25, 1.5, 3.4);

  const livingSofa = createSofaL(mats);
  livingSofa.position.set(-4.65, 0.02, 3.3);
  livingSofa.rotation.y = Math.PI / 2;
  groundGroup.add(livingSofa);

  const livingTable = createCoffeeTable(mats, 1.35, 0.8);
  livingTable.position.set(-5.3, 0.02, 3.3);
  groundGroup.add(livingTable);

  const accentChair = createAccentChair(mats);
  accentChair.position.set(-4.9, 0.02, 1.35);
  accentChair.rotation.y = 0.45;
  groundGroup.add(accentChair);

  const livingLamp = createFloorLamp(mats);
  livingLamp.position.set(-3.7, 0.02, 5.85);
  groundGroup.add(livingLamp);

  const livingArt = createPaintingFrame(mats, 1.55, 1.0, mats.artLiving);
  livingArt.position.set(-5.1, 1.65, 6.56);
  livingArt.rotation.y = Math.PI;
  groundGroup.add(livingArt);

  // Center Brahmasthan Dining Hall
  const diningSet = createDiningSet(mats);
  diningSet.position.set(-0.2, 0.02, 0.65);
  groundGroup.add(diningSet);

  // SE Dry Kitchen Island
  const dryIsland = createKitchenDryIsland(mats);
  dryIsland.position.set(1.75, 0.02, 3.25);
  groundGroup.add(dryIsland);

  // SE Closed Indian Cooking Kitchen
  const wetKitchen = createKitchenWet(mats);
  wetKitchen.position.set(5.1, 0.02, 2.55);
  groundGroup.add(wetKitchen);

  // SE Stocked Pantry
  const storageRacks = createStorageRacks(mats);
  storageRacks.position.set(5.1, 0.02, 5.65);
  groundGroup.add(storageRacks);

  // NE Mandir Altar (East wall -> worshipper faces EAST)
  const mandirAltar = createMandirAltar(mats);
  mandirAltar.position.set(6.3, 0.02, -0.95);
  groundGroup.add(mandirAltar);

  // South Clockwise Dog-Leg Staircase (G -> 1F) inside X: -2.4..+0.6, Z: +3.4..+6.65
  const stairG = createClockwiseDogLegStair(mats, FLOOR_HEIGHT);
  stairG.position.set(-0.9, 0.02, 5.05);
  groundGroup.add(stairG);

  addNightLight(groundGroup, 0xffd7a1, 4.8, 11, -4.6, 2.75, 3.4);
  addNightLight(groundGroup, 0xffe2b8, 4.0, 9, 0.0, 2.75, 0.6);
  addNightLight(groundGroup, 0xffe2b8, 3.8, 8, 5.1, 2.75, 2.6);
  addNightLight(groundGroup, 0xffa84c, 4.2, 6.5, 5.6, 2.3, -0.95);
  addNightLight(groundGroup, 0xd8ebff, 2.5, 5.5, -6.0, 2.6, -1.1);

  // =========================================================
  // 3. 1ST FLOOR (y = 3.2 .. 6.4) — Herringbone Oak Parquet
  //    SW Parents' Suite + NW Bath | East Children's + SE Bath
  // =========================================================
  const y1 = FLOOR_HEIGHT;
  addSlabWithStairwell(floor1Group, y1, 0.22, mats.concrete);
  addSlabWithStairwell(floor1Group, y1 + 0.02, 0.03, mats.oakParquet);

  // Exterior Envelope
  addBox(floor1Group, 0.24, 2.98, 9.4, mats.concrete, -7.48, y1 + 1.5, 2.1);
  addBox(floor1Group, 0.24, 2.98, 9.4, mats.concrete, 7.48, y1 + 1.5, 2.1);
  // North Pool-View Windows
  addBox(floor1Group, 14.72, 0.85, 0.22, mats.concrete, 0, y1 + 0.425, -2.5);
  addBox(floor1Group, 14.72, 0.48, 0.22, mats.concrete, 0, y1 + 2.74, -2.5);
  addGlassWall(floor1Group, 14.72, 1.64, y1 + 0.85, 0, -2.5, 0, mats, 6);
  // South Facade
  addBox(floor1Group, 14.72, 1.0, 0.22, mats.concrete, 0, y1 + 0.5, 6.7);
  addBox(floor1Group, 14.72, 0.52, 0.22, mats.concrete, 0, y1 + 2.72, 6.7);
  addGlassWall(floor1Group, 14.72, 1.44, y1 + 1.0, 0, 6.7, 0, mats, 6);

  // Landing Partition Walls with Framed Bedroom Doors
  addWallWithDoor(floor1Group, mats, {
    axis: 'z',
    fixedCoord: -2.4,
    start: -2.4,
    end: 6.6,
    doorCenter: 1.8,
    doorWidth: 1.0,
    baseY: y1,
    openAngle: -0.55,
  });
  addWallWithDoor(floor1Group, mats, {
    axis: 'z',
    fixedCoord: 1.4,
    start: -2.4,
    end: 6.6,
    doorCenter: 1.8,
    doorWidth: 1.0,
    baseY: y1,
    openAngle: 0.55,
  });
  addGlassWall(floor1Group, 2.9, 1.0, y1 + 0.02, -0.9, 3.35, 0, mats, 2);

  // Parents' NW En-Suite Washroom (X: -7.36..-4.6, Z: -2.4..+0.2)
  addBox(floor1Group, 0.16, 2.96, 2.6, mats.plaster, -4.6, y1 + 1.48, -1.1);
  addWallWithDoor(floor1Group, mats, {
    axis: 'x',
    fixedCoord: 0.2,
    start: -7.36,
    end: -4.6,
    doorCenter: -5.4,
    doorWidth: 0.85,
    baseY: y1,
    openAngle: -0.45,
  });
  const parentsBath = createWashroomFixtures(mats, false);
  parentsBath.position.set(-5.98, y1 + 0.02, -1.1);
  floor1Group.add(parentsBath);

  // Parents' Walk-In Closet (X: -4.6..-2.4, Z: -2.4..+0.2)
  const parentsCloset = createWardrobe(mats, 2.0, 2.45, 0.62);
  parentsCloset.position.set(-3.5, y1 + 0.02, -2.05);
  floor1Group.add(parentsCloset);

  // Parents' SW Bedroom: Headboard on SOUTH wall (Z = +6.55) -> head points SOUTH!
  addBox(floor1Group, 4.8, 2.8, 0.04, mats.wallpaperLinen, -4.9, y1 + 1.42, 6.56);
  const parentsBed = createBed(mats, 1.98, 2.15, mats.fabricSage, true);
  parentsBed.rotation.y = Math.PI;
  parentsBed.position.set(-4.9, y1 + 0.02, 5.3);
  floor1Group.add(parentsBed);
  // End-of-bed upholstered bench
  addBox(floor1Group, 1.5, 0.44, 0.46, mats.boucle, -4.9, y1 + 0.24, 3.85);
  const parentsArt = createPaintingFrame(mats, 1.35, 0.9, mats.artParents);
  parentsArt.rotation.y = Math.PI / 2;
  parentsArt.position.set(-7.32, y1 + 1.65, 3.6);
  floor1Group.add(parentsArt);

  // Children's SE En-Suite Washroom (X: +4.0..+7.36, Z: +4.2..+6.6)
  addBox(floor1Group, 0.16, 2.96, 2.4, mats.plaster, 4.0, y1 + 1.48, 5.4);
  addWallWithDoor(floor1Group, mats, {
    axis: 'x',
    fixedCoord: 4.2,
    start: 4.0,
    end: 7.36,
    doorCenter: 4.9,
    doorWidth: 0.85,
    baseY: y1,
    openAngle: -0.45,
  });
  const childBath = createWashroomFixtures(mats, false);
  childBath.position.set(5.7, y1 + 0.02, 5.4);
  childBath.rotation.y = Math.PI;
  floor1Group.add(childBath);

  // Children's East Bedroom: Headboard on EAST wall (X = +7.3) -> head points EAST!
  addBox(floor1Group, 0.04, 2.8, 5.2, mats.wallpaperSage, 7.32, y1 + 1.42, 1.0);
  const childBed = createBed(mats, 1.55, 2.1, mats.fabricSlate, true);
  childBed.rotation.y = -Math.PI / 2;
  childBed.position.set(6.05, y1 + 0.02, 0.85);
  floor1Group.add(childBed);

  const childDesk = createStudyDesk(mats);
  childDesk.scale.set(0.75, 1, 0.75);
  childDesk.position.set(3.0, y1 + 0.02, -1.25);
  floor1Group.add(childDesk);
  const childShelf = createBookshelf(mats, 1.7, 2.15);
  childShelf.position.set(2.5, y1 + 0.02, 6.32);
  floor1Group.add(childShelf);
  const childWardrobe = createWardrobe(mats, 2.2, 2.4, 0.62);
  childWardrobe.rotation.y = Math.PI;
  childWardrobe.position.set(2.6, y1 + 0.02, 6.25);
  floor1Group.add(childWardrobe);
  const childArt = createPaintingFrame(mats, 1.2, 0.85, mats.artChildren);
  childArt.rotation.y = -Math.PI / 2;
  childArt.position.set(7.28, y1 + 1.65, 2.95);
  floor1Group.add(childArt);

  // Aligned Clockwise Dog-Leg Staircase (1F -> 2F)
  const stair1 = createClockwiseDogLegStair(mats, FLOOR_HEIGHT);
  stair1.position.set(-0.9, y1 + 0.02, 5.05);
  floor1Group.add(stair1);

  addNightLight(floor1Group, 0xffd7a1, 4.2, 9.5, -4.9, y1 + 2.75, 4.2);
  addNightLight(floor1Group, 0xffd7a1, 4.2, 9.5, 4.5, y1 + 2.75, 1.0);

  // =========================================================
  // 4. 2ND FLOOR (y = 6.4 .. 9.6) — Herringbone Walnut Parquet
  //    SW Master + Pool-Facing Balcony | East Study/Gaming + SE Bath
  // =========================================================
  const y2 = FLOOR_HEIGHT * 2;
  addSlabWithStairwell(floor2Group, y2, 0.22, mats.concrete);
  addSlabWithStairwell(floor2Group, y2 + 0.02, 0.03, mats.walnutParquet);

  // Cantilevered Master Balcony facing NE Pool & Courtyard (X: -4.8..+1.4, Z: -4.8..-2.6)
  addBox(floor2Group, 6.2, 0.22, 2.25, mats.concrete, -1.7, y2 - 0.11, -3.7);
  addBox(floor2Group, 6.05, 0.04, 2.1, mats.teak, -1.7, y2 + 0.02, -3.7);
  addGlassWall(floor2Group, 6.15, 1.05, y2 + 0.02, -1.7, -4.78, 0, mats, 4);
  addGlassWall(floor2Group, 2.2, 1.05, y2 + 0.02, -4.75, -3.7, Math.PI / 2, mats, 1);
  addGlassWall(floor2Group, 2.2, 1.05, y2 + 0.02, 1.35, -3.7, Math.PI / 2, mats, 1);
  // Balcony cushions & olive planter
  addBox(floor2Group, 0.68, 0.44, 0.68, mats.teak, -3.2, y2 + 0.24, -3.7);
  addBox(floor2Group, 0.62, 0.1, 0.62, mats.boucle, -3.2, y2 + 0.5, -3.7);
  addBox(floor2Group, 0.68, 0.44, 0.68, mats.teak, -0.4, y2 + 0.24, -3.7);
  addBox(floor2Group, 0.62, 0.1, 0.62, mats.boucle, -0.4, y2 + 0.5, -3.7);
  addBox(floor2Group, 0.62, 0.38, 0.62, mats.calacatta, -1.8, y2 + 0.21, -3.75);
  const balcTree = createPlanterTree(mats, 1.65);
  balcTree.position.set(0.85, y2 + 0.02, -4.2);
  floor2Group.add(balcTree);

  // Exterior Envelope
  addBox(floor2Group, 0.24, 2.98, 9.4, mats.concrete, -7.48, y2 + 1.5, 2.1);
  addBox(floor2Group, 0.24, 2.98, 9.4, mats.concrete, 7.48, y2 + 1.5, 2.1);
  // North glazing (sliding onto Pool Balcony & illuminating Study!)
  addGlassWall(floor2Group, 14.72, 2.96, y2 + 0.02, 0, -2.5, 0, mats, 6);
  // South facade
  addBox(floor2Group, 14.72, 1.0, 0.22, mats.concrete, 0, y2 + 0.5, 6.7);
  addBox(floor2Group, 14.72, 0.52, 0.22, mats.concrete, 0, y2 + 2.72, 6.7);
  addGlassWall(floor2Group, 14.72, 1.44, y2 + 1.0, 0, 6.7, 0, mats, 6);

  // Landing Partition Walls with Framed Doors
  addWallWithDoor(floor2Group, mats, {
    axis: 'z',
    fixedCoord: -2.4,
    start: -2.4,
    end: 6.6,
    doorCenter: 1.8,
    doorWidth: 1.0,
    baseY: y2,
    openAngle: -0.55,
  });
  addWallWithDoor(floor2Group, mats, {
    axis: 'z',
    fixedCoord: 1.4,
    start: -2.4,
    end: 6.6,
    doorCenter: 1.8,
    doorWidth: 1.0,
    baseY: y2,
    openAngle: 0.55,
  });
  addGlassWall(floor2Group, 2.9, 1.0, y2 + 0.02, -0.9, 3.35, 0, mats, 2);

  // Master NW Spa En-Suite Washroom (with Soaking Tub) (X: -7.36..-4.6, Z: -2.4..+1.0)
  addBox(floor2Group, 2.8, 2.96, 0.16, mats.plaster, -6.0, y2 + 1.48, 1.0);
  addWallWithDoor(floor2Group, mats, {
    axis: 'z',
    fixedCoord: -4.6,
    start: -2.4,
    end: 1.0,
    doorCenter: -0.4,
    doorWidth: 0.85,
    baseY: y2,
    openAngle: 0.45,
  });
  const masterBath = createWashroomFixtures(mats, true);
  masterBath.position.set(-5.98, y2 + 0.02, -0.7);
  floor2Group.add(masterBath);

  // Master SW Suite: Charcoal Venetian Plaster Feature Wall on SOUTH wall (Z = +6.55)
  addBox(floor2Group, 4.8, 2.82, 0.05, mats.wallpaperVenetian, -4.8, y2 + 1.43, 6.56);
  const masterBed = createBed(mats, 2.08, 2.2, mats.fabricSlate, true);
  masterBed.rotation.y = Math.PI; // Head on SOUTH wall, facing NORTH out onto Pool Balcony!
  masterBed.position.set(-4.35, y2 + 0.02, 5.2);
  floor2Group.add(masterBed);
  const masterWardrobe = createWardrobe(mats, 2.8, 2.45, 0.64);
  masterWardrobe.rotation.y = Math.PI / 2;
  masterWardrobe.position.set(-7.0, y2 + 0.02, 3.6);
  floor2Group.add(masterWardrobe);
  const masterArt = createPaintingFrame(mats, 1.5, 1.0, mats.artMaster);
  masterArt.rotation.y = Math.PI / 2;
  masterArt.position.set(-7.32, y2 + 1.68, 5.4);
  floor2Group.add(masterArt);

  // East Study Office + Gaming Room + 2F SE Washroom
  const studyDesk = createStudyDesk(mats);
  studyDesk.position.set(4.5, y2 + 0.02, -1.0);
  floor2Group.add(studyDesk);
  const studyShelf = createBookshelf(mats, 2.1, 2.35);
  studyShelf.rotation.y = Math.PI / 2;
  studyShelf.position.set(1.65, y2 + 0.02, -0.5);
  floor2Group.add(studyShelf);

  // Gaming Zone (X: +1.4..+4.2, Z: +2.0..+6.5)
  const gamingSofa = createSofaStraight(mats, 2.2, mats.fabricSlate);
  gamingSofa.rotation.y = Math.PI / 2;
  gamingSofa.position.set(2.15, y2 + 0.02, 3.9);
  floor2Group.add(gamingSofa);
  const gamingTable = createCoffeeTable(mats, 0.85, 1.1);
  gamingTable.position.set(3.2, y2 + 0.02, 3.9);
  floor2Group.add(gamingTable);
  // Acoustic walnut slats & media screen on Bath West wall (X = +4.15)
  addBox(floor2Group, 0.42, 0.44, 2.1, mats.charcoal, 3.96, y2 + 0.24, 5.15);
  addBox(floor2Group, 0.06, 1.1, 1.85, mats.tvScreen, 4.12, y2 + 1.55, 5.15);
  for (let i = 0; i < 6; i++) {
    addBox(floor2Group, 0.04, 2.5, 0.08, mats.walnut, 4.15, y2 + 1.3, 4.2 + i * 0.16);
  }

  // 2F SE Washroom (stacked above 1F Children's Bath)
  addBox(floor2Group, 0.16, 2.96, 2.4, mats.plaster, 4.2, y2 + 1.48, 5.4);
  addWallWithDoor(floor2Group, mats, {
    axis: 'x',
    fixedCoord: 4.2,
    start: 4.2,
    end: 7.36,
    doorCenter: 5.0,
    doorWidth: 0.85,
    baseY: y2,
    openAngle: -0.45,
  });
  const studyBath = createWashroomFixtures(mats, false);
  studyBath.position.set(5.8, y2 + 0.02, 5.4);
  studyBath.rotation.y = Math.PI;
  floor2Group.add(studyBath);

  // Aligned Clockwise Dog-Leg Staircase (2F -> Rooftop)
  const stair2 = createClockwiseDogLegStair(mats, FLOOR_HEIGHT);
  stair2.position.set(-0.9, y2 + 0.02, 5.05);
  floor2Group.add(stair2);

  addNightLight(floor2Group, 0xffd7a1, 4.4, 10, -4.3, y2 + 2.75, 4.2);
  addNightLight(floor2Group, 0xbfd9ff, 3.8, 8.5, 4.2, y2 + 2.75, 1.2);

  // =========================================================
  // 5. ROOFTOP TERRACE (y = 9.6 .. 12.6) — ~1,420 sq.ft.
  // =========================================================
  const y3 = FLOOR_HEIGHT * 3;
  addSlabWithStairwell(rooftopGroup, y3, 0.24, mats.concrete);
  addSlabWithStairwell(rooftopGroup, y3 + 0.02, 0.03, mats.stoneTile);

  // South Stair Penthouse Bulkhead with Framed Glass Double Doors opening North
  addBox(rooftopGroup, 0.2, 2.7, 3.4, mats.concrete, -2.5, y3 + 1.35, 5.05);
  addBox(rooftopGroup, 0.2, 2.7, 3.4, mats.concrete, 0.7, y3 + 1.35, 5.05);
  addBox(rooftopGroup, 3.4, 2.7, 0.2, mats.concrete, -0.9, y3 + 1.35, 6.7);
  addWallWithDoor(rooftopGroup, mats, {
    axis: 'x',
    fixedCoord: 3.4,
    start: -2.4,
    end: 0.6,
    doorCenter: -0.9,
    doorWidth: 1.5,
    doorHeight: 2.35,
    wallHeight: 2.7,
    baseY: y3,
    thickness: 0.16,
    mat: mats.concrete,
    openAngle: -0.65,
    isDouble: true,
    isGlass: true,
  });
  addBox(rooftopGroup, 3.6, 0.2, 3.7, mats.concrete, -0.9, y3 + 2.78, 5.05);

  // Perimeter Frameless Glass Parapet
  addGlassWall(rooftopGroup, 15.1, 1.05, y3 + 0.02, 0, -2.56, 0, mats, 6);
  addGlassWall(rooftopGroup, 9.3, 1.05, y3 + 0.02, -7.55, 2.1, Math.PI / 2, mats, 4);
  addGlassWall(rooftopGroup, 9.3, 1.05, y3 + 0.02, 7.55, 2.1, Math.PI / 2, mats, 4);
  addGlassWall(rooftopGroup, 4.9, 1.05, y3 + 0.02, -5.05, 6.74, 0, mats, 2);
  addGlassWall(rooftopGroup, 6.7, 1.05, y3 + 0.02, 4.15, 6.74, 0, mats, 3);

  // Slatted Teak Pergola over Outdoor Firepit Lounge
  const pergH = 2.65;
  for (const px of [-6.8, -1.2]) {
    for (const pz of [-1.4, 2.8]) {
      addBox(rooftopGroup, 0.16, pergH, 0.16, mats.charcoal, px, y3 + pergH * 0.5, pz);
    }
  }
  addBox(rooftopGroup, 5.9, 0.14, 0.16, mats.charcoal, -4.0, y3 + pergH, -1.4);
  addBox(rooftopGroup, 5.9, 0.14, 0.16, mats.charcoal, -4.0, y3 + pergH, 2.8);
  for (let i = 0; i <= 11; i++) {
    const sx = -6.8 + i * 0.51;
    addBox(rooftopGroup, 0.08, 0.16, 4.5, mats.teak, sx, y3 + pergH + 0.08, 0.7);
  }

  const roofSofa = createSofaL(mats);
  roofSofa.position.set(-4.0, y3 + 0.02, 0.8);
  roofSofa.rotation.y = Math.PI / 2;
  rooftopGroup.add(roofSofa);

  // Travertine Firepit Table
  addBox(rooftopGroup, 1.35, 0.36, 0.9, mats.travertine, -4.4, y3 + 0.2, 0.8);
  addBox(rooftopGroup, 0.65, 0.06, 0.42, mats.fireGlow, -4.4, y3 + 0.4, 0.8);

  // Rooftop Sunset Bar Counter + 3 Bar Stools facing NE Pool & Sky
  addBox(rooftopGroup, 3.8, 0.98, 0.72, mats.walnut, 4.4, y3 + 0.5, -1.0);
  addBox(rooftopGroup, 3.9, 0.06, 0.84, mats.quartz, 4.4, y3 + 1.02, -1.0);
  for (const sx of [3.2, 4.4, 5.6]) {
    addBox(rooftopGroup, 0.38, 0.06, 0.38, mats.cognacLeather, sx, y3 + 0.7, -0.2);
    addBox(rooftopGroup, 0.07, 0.68, 0.07, mats.charcoal, sx, y3 + 0.35, -0.2);
  }

  const roofTree1 = createPlanterTree(mats, 1.9);
  roofTree1.position.set(6.4, y3 + 0.02, 1.2);
  rooftopGroup.add(roofTree1);
  const roofTree2 = createPlanterTree(mats, 1.8);
  roofTree2.position.set(6.4, y3 + 0.02, 5.4);
  rooftopGroup.add(roofTree2);

  addNightLight(rooftopGroup, 0xffb86c, 4.4, 10, -4.2, y3 + 2.2, 0.8);
  addNightLight(rooftopGroup, 0xffd7a1, 3.4, 8, 4.4, y3 + 2.2, -0.8);

  function setCutaway(level: CutawayLevel): void {
    rooftopGroup.visible = level === 'all' || level === 'roof';
    floor2Group.visible = level === 'all' || level === 'roof' || level === 'floor2';
    floor1Group.visible = level !== 'ground';
    groundGroup.visible = true;
  }

  function setNightFactor(factor: number): void {
    for (const item of nightLights) {
      item.light.intensity = item.maxIntensity * factor;
    }
    mats.windowGlowMat.emissiveIntensity = factor * 0.78;
    mats.lampGlow.emissiveIntensity = 0.45 + factor * 0.95;
    mats.fireGlow.emissiveIntensity = 0.6 + factor * 1.4;
  }

  function update(elapsed: number): void {
    mats.waterTex.offset.x = (elapsed * 0.025) % 1;
    mats.waterTex.offset.y = (elapsed * 0.015) % 1;
  }

  return {
    root,
    setCutaway,
    setNightFactor,
    update,
  };
}
