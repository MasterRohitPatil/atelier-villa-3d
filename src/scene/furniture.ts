import * as THREE from 'three';
import type { VillaMaterials } from './materials';

function box(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  cast = true,
  receive = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

export function createPaintingFrame(
  mats: VillaMaterials,
  width = 1.3,
  height = 0.9,
  artMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  g.add(box(width, height, 0.045, mats.frameWood, 0, 0, 0));
  g.add(box(width - 0.1, height - 0.1, 0.02, mats.linen, 0, 0, 0.018));
  g.add(
    box(
      width - 0.2,
      height - 0.2,
      0.016,
      artMat ?? mats.artLiving,
      0,
      0,
      0.026,
    ),
  );
  return g;
}

export function createTableLamp(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(box(0.16, 0.03, 0.16, mats.brass, 0, 0.015, 0));
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.025, 0.24, 10),
    mats.brass,
  );
  stem.position.y = 0.14;
  g.add(stem);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.15, 0.18, 16),
    mats.lampGlow,
  );
  shade.position.y = 0.31;
  g.add(shade);
  return g;
}

export function createFloorLamp(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.03, 16),
    mats.charcoal,
  );
  base.position.y = 0.015;
  g.add(base);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1.58, 10),
    mats.brass,
  );
  pole.position.y = 0.8;
  g.add(pole);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 0.26, 16),
    mats.lampGlow,
  );
  shade.position.y = 1.62;
  g.add(shade);
  return g;
}

export function createBed(
  mats: VillaMaterials,
  width = 1.9,
  length = 2.15,
  blanketMat?: THREE.Material,
  includeNightstands = true,
): THREE.Group {
  const g = new THREE.Group();
  const blanket = blanketMat ?? mats.fabricSlate;

  // Woven area rug underneath bed
  g.add(box(width + 1.25, 0.015, length + 0.9, mats.rugMat, 0, 0.008, 0.2, false, true));

  // Walnut bed platform + recessed legs
  g.add(box(width + 0.14, 0.22, length + 0.08, mats.walnut, 0, 0.14, 0));
  // Upholstered tall winged headboard
  g.add(box(width + 0.36, 1.12, 0.12, mats.boucle, 0, 0.58, -length * 0.5 - 0.02));
  g.add(box(0.08, 1.12, 0.28, mats.boucle, -width * 0.5 - 0.14, 0.58, -length * 0.5 + 0.06));
  g.add(box(0.08, 1.12, 0.28, mats.boucle, width * 0.5 + 0.14, 0.58, -length * 0.5 + 0.06));

  // Plush mattress + folded duvet + accent throw runner
  g.add(box(width - 0.06, 0.24, length - 0.08, mats.linen, 0, 0.37, 0.02));
  g.add(box(width + 0.02, 0.08, length * 0.62, blanket, 0, 0.5, length * 0.15));
  g.add(box(width + 0.04, 0.03, 0.42, mats.cognacLeather, 0, 0.55, length * 0.32));

  // 4 layered sleeping + accent pillows
  for (const px of [-width * 0.24, width * 0.24]) {
    g.add(box(width * 0.38, 0.12, 0.38, mats.linen, px, 0.55, -length * 0.34));
    g.add(box(width * 0.28, 0.11, 0.24, blanket, px, 0.57, -length * 0.22));
  }

  if (includeNightstands) {
    for (const side of [-1, 1]) {
      const nx = side * (width * 0.5 + 0.46);
      const nz = -length * 0.5 + 0.24;
      g.add(box(0.5, 0.44, 0.44, mats.walnut, nx, 0.24, nz));
      g.add(box(0.46, 0.02, 0.4, mats.brass, nx, 0.47, nz));
      const lamp = createTableLamp(mats);
      lamp.position.set(nx, 0.48, nz);
      g.add(lamp);
    }
  }

  return g;
}

export function createWardrobe(
  mats: VillaMaterials,
  width = 2.4,
  height = 2.45,
  depth = 0.64,
): THREE.Group {
  const g = new THREE.Group();
  g.add(box(width, height, depth, mats.walnut, 0, height * 0.5, 0));
  const panels = Math.max(2, Math.round(width / 0.68));
  const panelW = (width - 0.08) / panels;
  for (let i = 0; i < panels; i++) {
    const px = -width * 0.5 + 0.04 + panelW * (i + 0.5);
    g.add(box(panelW - 0.03, height - 0.14, 0.02, mats.oakParquet, px, height * 0.5, depth * 0.5 + 0.01));
    g.add(box(0.02, 0.42, 0.03, mats.brass, px + panelW * 0.34, height * 0.48, depth * 0.5 + 0.03));
  }
  return g;
}

export function createSofaL(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  // Textured woven rug beneath lounge
  g.add(box(3.4, 0.015, 2.8, mats.rugMat, -0.1, 0.008, 0.45, false, true));
  // Walnut plinth base
  g.add(box(2.78, 0.08, 0.94, mats.walnut, 0, 0.08, 0));
  g.add(box(0.94, 0.08, 1.92, mats.walnut, -0.92, 0.08, 0.49));
  // Plush seat cushions
  for (const sx of [-0.9, 0, 0.9]) {
    g.add(box(0.88, 0.24, 0.9, mats.boucle, sx, 0.24, 0.02));
  }
  g.add(box(0.88, 0.24, 0.98, mats.boucle, -0.9, 0.24, 0.96));
  // Backrest & arms
  g.add(box(2.78, 0.44, 0.22, mats.boucle, 0, 0.54, -0.36));
  g.add(box(0.2, 0.38, 0.94, mats.boucle, 1.29, 0.46, 0));
  g.add(box(0.2, 0.38, 1.92, mats.boucle, -1.29, 0.46, 0.49));
  // Accent throw pillows
  g.add(box(0.38, 0.32, 0.14, mats.cognacLeather, -0.88, 0.5, -0.16));
  g.add(box(0.38, 0.32, 0.14, mats.fabricSage, 0.88, 0.5, -0.16));
  return g;
}

export function createAccentChair(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(box(0.76, 0.08, 0.78, mats.walnut, 0, 0.2, 0));
  g.add(box(0.72, 0.18, 0.72, mats.cognacLeather, 0, 0.32, 0.02));
  const back = box(0.72, 0.46, 0.16, mats.cognacLeather, 0, 0.56, -0.28);
  back.rotation.x = -0.16;
  g.add(back);
  g.add(box(0.08, 0.26, 0.72, mats.walnut, -0.36, 0.42, 0));
  g.add(box(0.08, 0.26, 0.72, mats.walnut, 0.36, 0.42, 0));
  return g;
}

export function createSofaStraight(
  mats: VillaMaterials,
  width = 2.1,
  seatMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const mat = seatMat ?? mats.fabricSlate;
  g.add(box(width + 0.9, 0.015, 2.2, mats.rugMat, 0, 0.008, 0.45, false, true));
  g.add(box(width, 0.08, 0.88, mats.walnut, 0, 0.08, 0));
  g.add(box(width - 0.06, 0.26, 0.84, mat, 0, 0.25, 0.02));
  g.add(box(width, 0.44, 0.2, mat, 0, 0.54, -0.34));
  g.add(box(0.18, 0.34, 0.88, mat, -width * 0.5 + 0.09, 0.44, 0));
  g.add(box(0.18, 0.34, 0.88, mat, width * 0.5 - 0.09, 0.44, 0));
  g.add(box(0.36, 0.28, 0.14, mats.cognacLeather, -width * 0.32, 0.48, -0.14));
  g.add(box(0.36, 0.28, 0.14, mats.boucle, width * 0.32, 0.48, -0.14));
  return g;
}

export function createCoffeeTable(
  mats: VillaMaterials,
  w = 1.3,
  d = 0.78,
): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w, 0.05, d, mats.calacatta, 0, 0.36, 0));
  g.add(box(w - 0.14, 0.32, d - 0.14, mats.walnut, 0, 0.16, 0));
  // Ceramic vessel + architectural book stack on table
  g.add(box(0.32, 0.04, 0.24, mats.linen, -0.25, 0.405, 0.08));
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.18, 12),
    mats.ceramic,
  );
  vase.position.set(0.24, 0.47, -0.06);
  g.add(vase);
  return g;
}

export function createDiningSet(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  // Walnut architectural dining table + stone centerpiece
  g.add(box(2.25, 0.07, 1.05, mats.walnut, 0, 0.75, 0));
  g.add(box(0.1, 0.72, 0.82, mats.charcoal, -0.82, 0.36, 0));
  g.add(box(0.1, 0.72, 0.82, mats.charcoal, 0.82, 0.36, 0));
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.08, 0.1, 16),
    mats.ceramic,
  );
  bowl.position.set(0, 0.84, 0);
  g.add(bowl);

  // Linear suspended brass chandelier above dining table
  g.add(box(1.5, 0.04, 0.06, mats.brass, 0, 2.35, 0));
  g.add(box(0.02, 0.62, 0.02, mats.charcoal, -0.45, 2.66, 0));
  g.add(box(0.02, 0.62, 0.02, mats.charcoal, 0.45, 2.66, 0));
  for (const lx of [-0.55, 0, 0.55]) {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), mats.lampGlow);
    globe.position.set(lx, 2.28, 0);
    g.add(globe);
  }

  for (const xOff of [-0.7, 0, 0.7]) {
    for (const side of [-1, 1]) {
      const chair = new THREE.Group();
      chair.add(box(0.44, 0.06, 0.44, mats.boucle, 0, 0.45, 0));
      chair.add(box(0.44, 0.4, 0.06, mats.walnut, 0, 0.66, side * 0.2));
      chair.add(box(0.38, 0.42, 0.38, mats.charcoal, 0, 0.21, 0));
      chair.position.set(xOff, 0, side * 0.72);
      g.add(chair);
    }
  }
  return g;
}

export function createKitchenDryIsland(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  // Waterfall Calacatta quartz island
  g.add(box(0.95, 0.9, 2.6, mats.walnut, 0, 0.45, 0));
  g.add(box(1.02, 0.06, 2.68, mats.quartz, 0, 0.93, 0));
  g.add(box(1.02, 0.9, 0.06, mats.quartz, 0, 0.45, -1.31));
  g.add(box(1.02, 0.9, 0.06, mats.quartz, 0, 0.45, 1.31));
  // Espresso unit on counter
  g.add(box(0.32, 0.32, 0.36, mats.charcoal, 0.1, 1.12, -0.7));

  // 3 bar stools on West side
  for (const zOff of [-0.78, 0, 0.78]) {
    g.add(box(0.38, 0.06, 0.38, mats.cognacLeather, -0.76, 0.66, zOff));
    g.add(box(0.36, 0.14, 0.05, mats.cognacLeather, -0.93, 0.74, zOff));
    g.add(box(0.06, 0.64, 0.06, mats.charcoal, -0.76, 0.32, zOff));
  }
  return g;
}

/**
 * Vastu South-East Indian Cooking Kitchen:
 * - Gas hob + Chimney hood on EAST wall (+X) so cook faces EAST.
 * - Water sink + gooseneck chrome tap separated onto NORTH counter (-Z).
 */
export function createKitchenWet(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  // East wall cooking counter run (cook faces East!)
  g.add(box(0.75, 0.88, 3.6, mats.plaster, 1.75, 0.44, 0));
  g.add(box(0.79, 0.06, 3.64, mats.granite, 1.75, 0.9, 0));
  // North wall prep & sink counter run (Water separated from Fire)
  g.add(box(3.4, 0.88, 0.75, mats.plaster, 0.4, 0.44, -1.55));
  g.add(box(3.44, 0.06, 0.79, mats.granite, 0.4, 0.9, -1.55));

  // 4-Burner Glass Gas Hob + Stainless Chimney Hood on EAST counter
  g.add(box(0.52, 0.04, 0.88, mats.charcoal, 1.72, 0.95, 0.15));
  for (const bz of [-0.15, 0.45]) {
    for (const bx of [1.62, 1.82]) {
      const burner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12),
        mats.brass,
      );
      burner.position.set(bx, 0.98, bz);
      g.add(burner);
    }
  }
  g.add(box(0.62, 0.22, 0.96, mats.chrome, 1.72, 2.12, 0.15));
  g.add(box(0.28, 0.78, 0.3, mats.chrome, 1.84, 2.6, 0.15));

  // Undermount Sink Basin + Gooseneck Faucet on NORTH counter
  g.add(box(0.74, 0.04, 0.48, mats.chrome, 0.1, 0.94, -1.55));
  g.add(box(0.04, 0.26, 0.04, mats.chrome, 0.1, 1.08, -1.74));
  g.add(box(0.04, 0.04, 0.16, mats.chrome, 0.1, 1.2, -1.67));

  // Upper walnut cabinetry along North & East
  g.add(box(2.2, 0.72, 0.38, mats.walnut, 0.1, 2.18, -1.74));
  g.add(box(0.38, 0.72, 1.2, mats.walnut, 1.94, 2.18, 1.25));

  // Tall Stainless Double-Door Refrigerator on South side
  g.add(box(0.92, 2.02, 0.8, mats.chrome, -1.25, 1.01, 1.35));
  g.add(box(0.04, 0.8, 0.04, mats.charcoal, -0.78, 1.15, 1.25));
  g.add(box(0.04, 0.8, 0.04, mats.charcoal, -0.78, 1.15, 1.45));
  return g;
}

export function createStorageRacks(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const zOff of [-0.65, 0.65]) {
    const rack = new THREE.Group();
    rack.add(box(3.4, 2.15, 0.05, mats.charcoal, 0, 1.075, -0.22));
    for (const sy of [0.25, 0.82, 1.38, 1.94]) {
      rack.add(box(3.38, 0.04, 0.46, mats.teak, 0, sy, 0));
      // Organized storage canisters & pantry crates
      for (let cx = -1.3; cx <= 1.3; cx += 0.65) {
        rack.add(box(0.28, 0.24, 0.28, mats.ceramic, cx, sy + 0.14, 0));
      }
    }
    rack.position.set(0, 0, zOff);
    g.add(rack);
  }
  return g;
}

/**
 * Vastu North-East Mandir:
 * Altar sits on EAST wall (+X) so worshipper faces EAST.
 */
export function createMandirAltar(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  // Warm Jaisalmer sandstone backlit panel on EAST wall
  g.add(box(0.08, 2.45, 2.0, mats.sandstone, 0.9, 1.25, 0));
  // Subtle halo arch ring
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.04, 12, 28, Math.PI),
    mats.brass,
  );
  arch.rotation.y = Math.PI / 2;
  arch.position.set(0.84, 1.62, 0);
  g.add(arch);

  // Stepped teak altar base
  g.add(box(0.92, 0.34, 2.1, mats.teak, 0.45, 0.17, 0));
  g.add(box(0.56, 0.22, 1.35, mats.teak, 0.62, 0.45, 0));

  // Sandstone pedestal + brass kalash & twin glowing diyas
  g.add(box(0.28, 0.42, 0.36, mats.sandstone, 0.64, 0.77, 0));
  for (const dz of [-0.42, 0.42]) {
    const diya = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), mats.brassGlow);
    diya.position.set(0.62, 0.66, dz);
    g.add(diya);
  }
  // Hanging brass temple bell
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 12), mats.brass);
  bell.position.set(0.22, 2.05, 0);
  g.add(bell);
  g.add(box(0.015, 0.75, 0.015, mats.brass, 0.22, 2.5, 0));
  return g;
}

export function createStudyDesk(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  // Walnut L-desk
  g.add(box(2.4, 0.06, 0.78, mats.walnut, 0, 0.75, 0));
  g.add(box(0.78, 0.06, 1.45, mats.walnut, 0.81, 0.75, 0.76));
  g.add(box(0.06, 0.72, 0.7, mats.charcoal, -1.12, 0.36, 0));
  g.add(box(0.7, 0.72, 0.06, mats.charcoal, 0.81, 0.36, 1.44));

  // Desk mat + keyboard + dual glowing IDE monitors + PC tower
  g.add(box(0.95, 0.01, 0.4, mats.charcoal, 0, 0.785, 0.08));
  g.add(box(0.38, 0.02, 0.14, mats.ceramic, -0.05, 0.798, 0.1));
  g.add(box(0.84, 0.44, 0.04, mats.charcoal, -0.22, 1.08, -0.2));
  g.add(box(0.8, 0.4, 0.01, mats.codeScreen, -0.22, 1.08, -0.175));
  g.add(box(0.42, 0.62, 0.04, mats.charcoal, 0.5, 1.14, -0.18));
  g.add(box(0.38, 0.58, 0.01, mats.codeScreen, 0.5, 1.14, -0.155));
  g.add(box(0.24, 0.48, 0.46, mats.charcoal, 0.85, 1.02, 0.75));

  // Ergonomic task chair
  g.add(box(0.52, 0.06, 0.5, mats.fabricSlate, -0.08, 0.46, 0.65));
  g.add(box(0.46, 0.54, 0.06, mats.fabricSlate, -0.08, 0.76, 0.88));
  g.add(box(0.1, 0.43, 0.1, mats.charcoal, -0.08, 0.215, 0.65));
  return g;
}

export function createBookshelf(
  mats: VillaMaterials,
  width = 2.0,
  height = 2.3,
): THREE.Group {
  const g = new THREE.Group();
  g.add(box(width, height, 0.38, mats.walnut, 0, height * 0.5, 0));
  const bookMats = [mats.linen, mats.fabricSage, mats.cognacLeather, mats.fabricSlate];
  for (let i = 1; i <= 4; i++) {
    const sy = (height / 5) * i;
    g.add(box(width - 0.1, 0.04, 0.34, mats.walnut, 0, sy - 0.14, 0.03));
    for (let bx = -width * 0.4; bx <= width * 0.36; bx += 0.18) {
      g.add(box(0.08, 0.24, 0.22, bookMats[Math.abs(Math.round(bx * 10 + i)) % 4], bx, sy, 0.05));
    }
  }
  return g;
}

export function createMinimalCar(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(box(1.92, 0.56, 4.35, mats.carBody, 0, 0.46, 0));
  g.add(box(1.66, 0.5, 2.25, mats.carBody, 0, 0.96, 0.15));
  g.add(box(1.58, 0.36, 1.85, mats.charcoal, 0, 0.96, 0.15));
  // Subtle headlight bars
  g.add(box(0.36, 0.09, 0.06, mats.lampGlow, -0.66, 0.52, -2.17));
  g.add(box(0.36, 0.09, 0.06, mats.lampGlow, 0.66, 0.52, -2.17));
  for (const wx of [-0.88, 0.88]) {
    for (const wz of [-1.3, 1.3]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16),
        mats.charcoal,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.32, wz);
      wheel.castShadow = true;
      g.add(wheel);
    }
  }
  return g;
}

export function createMinimalBike(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  for (const wz of [-0.62, 0.62]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.14, 14),
      mats.charcoal,
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.3, wz);
    wheel.castShadow = true;
    g.add(wheel);
  }
  g.add(box(0.24, 0.36, 1.28, mats.charcoal, 0, 0.56, 0));
  g.add(box(0.28, 0.24, 0.55, mats.bikeAccent, 0, 0.82, -0.15));
  g.add(box(0.62, 0.05, 0.06, mats.charcoal, 0, 0.96, -0.48));
  return g;
}

export function createPoolLounger(mats: VillaMaterials): THREE.Group {
  const g = new THREE.Group();
  g.add(box(0.76, 0.16, 1.98, mats.teak, 0, 0.18, 0));
  g.add(box(0.68, 0.09, 1.25, mats.boucle, 0, 0.3, -0.3));
  const backrest = box(0.68, 0.09, 0.66, mats.boucle, 0, 0.44, 0.62);
  backrest.rotation.x = -0.45;
  g.add(backrest);
  return g;
}

export function createPlanterTree(
  mats: VillaMaterials,
  height = 2.3,
): THREE.Group {
  const g = new THREE.Group();
  g.add(box(0.75, 0.48, 0.75, mats.concreteDark, 0, 0.24, 0));
  g.add(box(0.12, height * 0.55, 0.12, mats.frameWood, 0, 0.48 + height * 0.27, 0));
  const canopy = new THREE.Mesh(
    new THREE.DodecahedronGeometry(height * 0.34, 1),
    mats.foliage,
  );
  canopy.position.set(0, 0.48 + height * 0.66, 0);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  g.add(canopy);
  return g;
}

export function createDoorFrame(
  mats: VillaMaterials,
  width = 1.0,
  height = 2.25,
  openAngle = 0.52,
  isDouble = false,
  isGlass = false,
): THREE.Group {
  const g = new THREE.Group();
  const jambW = 0.07;
  const frameD = 0.21;

  g.add(box(jambW, height, frameD, mats.charcoal, -width * 0.5 + jambW * 0.5, height * 0.5, 0));
  g.add(box(jambW, height, frameD, mats.charcoal, width * 0.5 - jambW * 0.5, height * 0.5, 0));
  g.add(box(width, jambW, frameD, mats.charcoal, 0, height - jambW * 0.5, 0));
  g.add(box(width, 0.02, frameD + 0.02, mats.charcoal, 0, 0.01, 0, false, true));

  const innerW = width - jambW * 2;
  const leafH = height - jambW - 0.02;
  const leafMat = isGlass ? mats.glass : mats.walnut;

  if (isDouble) {
    const halfW = innerW * 0.5 - 0.01;
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-innerW * 0.5, 0.02, 0);
    leftPivot.rotation.y = openAngle;
    leftPivot.add(box(halfW, leafH, 0.045, leafMat, halfW * 0.5, leafH * 0.5, 0));
    leftPivot.add(box(0.035, 0.3, 0.08, mats.brass, halfW - 0.08, 1.04, 0));
    g.add(leftPivot);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(innerW * 0.5, 0.02, 0);
    rightPivot.rotation.y = -openAngle * 0.65;
    rightPivot.add(box(halfW, leafH, 0.045, leafMat, -halfW * 0.5, leafH * 0.5, 0));
    rightPivot.add(box(0.035, 0.3, 0.08, mats.brass, -halfW + 0.08, 1.04, 0));
    g.add(rightPivot);
  } else {
    const pivot = new THREE.Group();
    pivot.position.set(-innerW * 0.5, 0.02, 0);
    pivot.rotation.y = openAngle;
    pivot.add(box(innerW, leafH, 0.045, leafMat, innerW * 0.5, leafH * 0.5, 0));
    if (isGlass) {
      pivot.add(box(innerW, 0.06, 0.055, mats.charcoal, innerW * 0.5, leafH - 0.03, 0));
      pivot.add(box(innerW, 0.06, 0.055, mats.charcoal, innerW * 0.5, 0.03, 0));
    }
    pivot.add(box(0.035, 0.16, 0.09, mats.brass, innerW - 0.1, 1.02, 0));
    g.add(pivot);
  }

  return g;
}

export function createWashroomFixtures(
  mats: VillaMaterials,
  includeTub = false,
): THREE.Group {
  const g = new THREE.Group();
  g.add(box(2.5, 0.03, 2.3, mats.bathTile, 0, 0.015, 0, false, true));

  // Walk-in glass rain shower enclosure
  g.add(box(0.95, 0.05, 1.05, mats.stoneTile, -0.72, 0.045, -0.58));
  g.add(box(0.04, 2.15, 1.05, mats.glass, -0.24, 1.09, -0.58, false, false));
  g.add(box(0.04, 1.9, 0.04, mats.chrome, -1.16, 1.0, -0.58));
  g.add(box(0.22, 0.03, 0.22, mats.chrome, -0.95, 2.02, -0.58));

  // N-S aligned ceramic toilet
  g.add(box(0.42, 0.42, 0.55, mats.ceramic, 0.35, 0.22, -0.72));
  g.add(box(0.42, 0.38, 0.2, mats.ceramic, 0.35, 0.62, -0.9));

  // Floating walnut vanity + marble top + ceramic basin + backlit LED mirror
  g.add(box(0.54, 0.36, 1.25, mats.walnut, 0.92, 0.62, 0.35));
  g.add(box(0.56, 0.04, 1.28, mats.calacatta, 0.92, 0.82, 0.35));
  g.add(box(0.4, 0.1, 0.54, mats.ceramic, 0.9, 0.88, 0.35));
  g.add(box(0.04, 0.95, 1.02, mats.lampGlow, 1.2, 1.5, 0.35));
  g.add(box(0.03, 0.88, 0.95, mats.mirror, 1.18, 1.5, 0.35));

  if (includeTub) {
    g.add(box(0.84, 0.52, 1.58, mats.ceramic, -0.76, 0.28, 0.45));
    g.add(box(0.68, 0.1, 1.4, mats.bathTile, -0.76, 0.5, 0.45));
  }

  return g;
}

/**
 * TRUE CLOCKWISE Vastu Dog-Leg Staircase (viewed from above):
 * Lower flight climbs SOUTH (+Z) on the EAST half (x = +0.72),
 * turns RIGHT (West) across the South mid-landing (z = +0.50..+1.45),
 * and upper flight climbs NORTH (-Z) on the WEST half (x = -0.72).
 */
export function createClockwiseDogLegStair(
  mats: VillaMaterials,
  totalRise = 3.2,
): THREE.Group {
  const g = new THREE.Group();
  const halfRise = totalRise * 0.5;
  const stepsPerFlight = 7;
  const stepRise = halfRise / stepsPerFlight;
  const flightLen = 1.9;
  const treadDepth = flightLen / stepsPerFlight;

  // 1. Lower flight on EAST side (+0.74), climbing SOUTH (-1.45 -> +0.45)
  for (let i = 0; i < stepsPerFlight; i++) {
    const sy = stepRise * (i + 1) - 0.03;
    const sz = -1.45 + treadDepth * (i + 0.5);
    g.add(box(1.18, 0.06, treadDepth + 0.04, mats.teak, 0.74, sy, sz));
  }

  // 2. South mid-landing (y = halfRise, z: +0.45..+1.50)
  g.add(box(2.74, 0.14, 1.04, mats.concrete, 0, halfRise - 0.05, 0.98));
  g.add(box(2.7, 0.03, 1.0, mats.teak, 0, halfRise + 0.03, 0.98));

  // 3. Upper flight on WEST side (-0.74), climbing NORTH (+0.45 -> -1.45)
  for (let i = 0; i < stepsPerFlight; i++) {
    const sy = halfRise + stepRise * (i + 1) - 0.03;
    const sz = 0.45 - treadDepth * (i + 0.5);
    g.add(box(1.18, 0.06, treadDepth + 0.04, mats.teak, -0.74, sy, sz));
  }

  // Center handrails + newel post
  const slopeAngle = Math.atan2(halfRise, flightLen);
  const railLen = Math.hypot(flightLen, halfRise);
  const railLower = box(0.05, 0.05, railLen, mats.charcoal, 0.12, halfRise * 0.5 + 0.85, -0.5);
  railLower.rotation.x = -slopeAngle;
  g.add(railLower);

  const railUpper = box(0.05, 0.05, railLen, mats.charcoal, -0.12, halfRise * 1.5 + 0.85, -0.5);
  railUpper.rotation.x = slopeAngle;
  g.add(railUpper);

  g.add(box(0.06, totalRise + 0.85, 0.06, mats.charcoal, 0, (totalRise + 0.85) * 0.5, 0.5));
  return g;
}

export function createEntryGate(
  mats: VillaMaterials,
  openingWidth: number,
  isSliding = false,
): THREE.Group {
  const g = new THREE.Group();
  const pillarH = 2.1;

  for (const side of [-1, 1]) {
    const px = side * (openingWidth * 0.5 + 0.22);
    g.add(box(0.44, pillarH, 0.44, mats.concrete, px, pillarH * 0.5, 0));
    g.add(box(0.5, 0.08, 0.5, mats.charcoal, px, pillarH + 0.04, 0));
    g.add(box(0.26, 0.14, 0.26, mats.windowGlowMat, px, pillarH + 0.15, 0));
  }

  const leaf = new THREE.Group();
  const leafW = isSliding ? openingWidth * 0.96 : openingWidth - 0.1;
  leaf.add(box(leafW, 0.08, 0.06, mats.charcoal, 0, 1.58, 0));
  leaf.add(box(leafW, 0.08, 0.06, mats.charcoal, 0, 0.16, 0));
  const slatCount = Math.max(6, Math.round(leafW / 0.24));
  for (let i = 0; i < slatCount; i++) {
    const sx = -leafW * 0.5 + (leafW / (slatCount - 1)) * i;
    leaf.add(box(0.07, 1.38, 0.04, mats.teak, sx, 0.87, 0));
  }

  if (isSliding) {
    leaf.position.set(-openingWidth * 0.36, 0, -0.09);
  } else {
    const pivot = new THREE.Group();
    pivot.position.set(-openingWidth * 0.5 + 0.04, 0, 0);
    pivot.rotation.y = 0.58;
    leaf.position.set(leafW * 0.5, 0, 0);
    pivot.add(leaf);
    g.add(pivot);
    return g;
  }

  g.add(leaf);
  return g;
}
