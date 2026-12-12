import * as THREE from 'three';

export interface VillaMaterials {
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  plaster: THREE.MeshStandardMaterial;
  teak: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  oakParquet: THREE.MeshStandardMaterial;
  walnutParquet: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  calacatta: THREE.MeshStandardMaterial;
  charcoal: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  grass: THREE.MeshStandardMaterial;
  stoneTile: THREE.MeshStandardMaterial;
  granite: THREE.MeshStandardMaterial;
  quartz: THREE.MeshStandardMaterial;
  poolTile: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  boucle: THREE.MeshStandardMaterial;
  cognacLeather: THREE.MeshStandardMaterial;
  fabricLight: THREE.MeshStandardMaterial;
  fabricSlate: THREE.MeshStandardMaterial;
  fabricSage: THREE.MeshStandardMaterial;
  linen: THREE.MeshStandardMaterial;
  rugMat: THREE.MeshStandardMaterial;
  wallpaperLinen: THREE.MeshStandardMaterial;
  wallpaperSage: THREE.MeshStandardMaterial;
  wallpaperVenetian: THREE.MeshStandardMaterial;
  artLiving: THREE.MeshStandardMaterial;
  artParents: THREE.MeshStandardMaterial;
  artChildren: THREE.MeshStandardMaterial;
  artMaster: THREE.MeshStandardMaterial;
  codeScreen: THREE.MeshStandardMaterial;
  tvScreen: THREE.MeshStandardMaterial;
  frameWood: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  brassGlow: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  fireGlow: THREE.MeshStandardMaterial;
  sandstone: THREE.MeshStandardMaterial;
  carBody: THREE.MeshStandardMaterial;
  bikeAccent: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  windowGlowMat: THREE.MeshStandardMaterial;
  ceramic: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  mirror: THREE.MeshStandardMaterial;
  bathTile: THREE.MeshStandardMaterial;
  waterTex: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvasTex(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

function makeSeededRand(seedInit: number): () => number {
  let s = seedInit >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createParquetTex(
  plankA: string,
  plankB: string,
  plankC: string,
  grout: string,
  repeat: number,
): THREE.CanvasTexture {
  return makeCanvasTex(
    512,
    (ctx, s) => {
      const rand = makeSeededRand(77);
      ctx.fillStyle = plankA;
      ctx.fillRect(0, 0, s, s);
      const cols = 8;
      const rows = 16;
      const cw = s / cols;
      const rh = s / rows;
      const palette = [plankA, plankB, plankC];
      for (let r = 0; r < rows; r++) {
        const shift = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
          ctx.fillRect(c * cw + shift, r * rh, cw - 1.5, rh - 1.5);
          ctx.fillStyle = grout;
          ctx.fillRect(c * cw + shift, r * rh + rh - 1.5, cw, 1.5);
          ctx.fillRect(c * cw + shift + cw - 1.5, r * rh, 1.5, rh);
        }
      }
      ctx.strokeStyle = grout;
      ctx.globalAlpha = 0.08;
      for (let i = 0; i < 240; i++) {
        const y = rand() * s;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
    },
    repeat,
    repeat,
  );
}

function createMarbleTex(
  base: string,
  vein: string,
  veinSoft: string,
  repeat = 1,
): THREE.CanvasTexture {
  return makeCanvasTex(
    512,
    (ctx, s) => {
      const rand = makeSeededRand(19);
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = i % 3 === 0 ? vein : veinSoft;
        ctx.globalAlpha = i % 3 === 0 ? 0.24 : 0.14;
        ctx.lineWidth = i % 3 === 0 ? 2.2 : 4.5;
        ctx.beginPath();
        let x = rand() * s;
        let y = 0;
        ctx.moveTo(x, y);
        while (y < s) {
          y += 28;
          x += (rand() - 0.45) * 44;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    repeat,
    repeat,
  );
}

function createWallpaperTex(
  kind: 'linen' | 'sage' | 'venetian',
): THREE.CanvasTexture {
  return makeCanvasTex(512, (ctx, s) => {
    const rand = makeSeededRand(kind === 'linen' ? 11 : kind === 'sage' ? 22 : 33);
    if (kind === 'linen') {
      ctx.fillStyle = '#E6DFD2';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#C9BEAC';
      ctx.lineWidth = 1;
      for (let i = 0; i < 512; i += 6) {
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
      }
      // Subtle warm botanical stem motif
      ctx.strokeStyle = '#9C8F78';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2;
      for (const bx of [128, 384]) {
        ctx.beginPath();
        ctx.moveTo(bx, s);
        ctx.quadraticCurveTo(bx + 26, s * 0.5, bx - 12, 40);
        ctx.stroke();
        for (let ly = 80; ly < s - 40; ly += 64) {
          ctx.beginPath();
          ctx.ellipse(bx + 18, ly, 16, 7, -0.45, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (kind === 'sage') {
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, '#DCE4DA');
      grad.addColorStop(0.55, '#B6C5B2');
      grad.addColorStop(1, '#C5A982');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#8FA48D';
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.68);
      ctx.quadraticCurveTo(s * 0.35, s * 0.48, s * 0.68, s * 0.64);
      ctx.quadraticCurveTo(s * 0.85, s * 0.72, s, s * 0.58);
      ctx.lineTo(s, s);
      ctx.lineTo(0, s);
      ctx.closePath();
      ctx.fill();
    } else {
      // Charcoal Venetian plaster with vertical brass inlays
      ctx.fillStyle = '#363A40';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = rand() > 0.5 ? '#484D54' : '#292C31';
        ctx.globalAlpha = 0.12;
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 10 + rand() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = '#B99252';
      for (const bx of [64, 192, 320, 448]) {
        ctx.fillRect(bx, 0, 3, s);
      }
    }
  });
}

function createGalleryArtTex(
  style: 'terracotta' | 'botanical' | 'geometric' | 'indigo',
): THREE.CanvasTexture {
  return makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#F3EFE6';
    ctx.fillRect(0, 0, s, s);
    if (style === 'terracotta') {
      ctx.fillStyle = '#A84E32';
      ctx.beginPath();
      ctx.arc(s * 0.52, s * 0.46, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1F2328';
      ctx.fillRect(36, s * 0.66, s - 72, 18);
      ctx.strokeStyle = '#C99A5B';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, s - 48, s - 48);
    } else if (style === 'botanical') {
      ctx.fillStyle = '#D9DFD3';
      ctx.fillRect(22, 22, s - 44, s - 44);
      ctx.strokeStyle = '#3E5641';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(s * 0.48, s - 28);
      ctx.quadraticCurveTo(s * 0.56, s * 0.5, s * 0.44, 48);
      ctx.stroke();
      ctx.fillStyle = '#536D55';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(s * 0.5 + (i % 2 ? 26 : -24), 70 + i * 26, 22, 9, i % 2 ? -0.5 : 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'geometric') {
      ctx.fillStyle = '#E8DFCF';
      ctx.fillRect(20, 20, s - 40, s - 40);
      ctx.fillStyle = '#2B4C65';
      ctx.fillRect(38, 42, 82, 110);
      ctx.fillStyle = '#C58B3B';
      ctx.beginPath();
      ctx.arc(165, 138, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B84A32';
      ctx.fillRect(72, 168, 128, 22);
    } else {
      // Indigo + gold mountain ink-wash for Master Suite
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, '#E8E2D6');
      g.addColorStop(1, '#C5CCD4');
      ctx.fillStyle = g;
      ctx.fillRect(18, 18, s - 36, s - 36);
      ctx.fillStyle = '#23364D';
      ctx.beginPath();
      ctx.moveTo(18, s - 40);
      ctx.lineTo(95, 92);
      ctx.lineTo(155, 146);
      ctx.lineTo(210, 78);
      ctx.lineTo(s - 18, s - 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#C99A48';
      ctx.beginPath();
      ctx.arc(72, 68, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createCodeScreenTex(): THREE.CanvasTexture {
  return makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#121821';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#1C2430';
    ctx.fillRect(0, 0, 44, s);
    const colors = ['#78B8FF', '#8EE29E', '#F0B673', '#D498F5', '#8DA2B8'];
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const indent = (i % 4) * 14;
      ctx.fillRect(58 + indent, 18 + i * 14, 48 + ((i * 37) % 110), 6);
    }
  });
}

export function createVillaMaterials(): VillaMaterials {
  const rand = makeSeededRand(42);
  const concreteTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#DFDAD0';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#B8B2A7';
      ctx.globalAlpha = 0.16;
      for (let y = 0; y < s; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
    },
    4,
    2,
  );

  const concreteDarkTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#575856';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#3B3C3A';
      ctx.globalAlpha = 0.18;
      for (let y = 0; y < s; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
    },
    4,
    2,
  );

  const teakTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#B48454';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#7E5430';
      for (let i = 0; i < 150; i++) {
        ctx.globalAlpha = 0.08 + rand() * 0.12;
        const y = rand() * s;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y + (rand() - 0.5) * 6);
        ctx.stroke();
      }
    },
    3,
    3,
  );

  const walnutTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#6A472F';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#422918';
      for (let i = 0; i < 150; i++) {
        ctx.globalAlpha = 0.12 + rand() * 0.14;
        const y = rand() * s;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y + (rand() - 0.5) * 5);
        ctx.stroke();
      }
    },
    3,
    3,
  );

  const oakParquetTex = createParquetTex('#CCA67A', '#BE976B', '#D5B289', '#8E6B47', 4);
  const walnutParquetTex = createParquetTex('#7E583B', '#6D4A30', '#8A6447', '#442B1A', 4);
  const travertineTex = createMarbleTex('#E6DED0', '#CFC2AE', '#D9CEBD', 4);
  const calacattaTex = createMarbleTex('#F3F0EA', '#B4AAA0', '#D9D3C9', 2);

  const grassTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#627D4F';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = rand() > 0.5 ? '#4A633A' : '#738E5D';
        ctx.globalAlpha = 0.18;
        ctx.fillRect(rand() * s, rand() * s, 2, 3);
      }
    },
    6,
    6,
  );

  const stoneTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#CFCAC0';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#A8A297';
      ctx.globalAlpha = 0.2;
      for (let i = 0; i < s; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
    },
    6,
    6,
  );

  const waterTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#2B93AD';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 80; i++) {
        ctx.strokeStyle = '#8FE3F0';
        ctx.globalAlpha = 0.2;
        ctx.lineWidth = 2;
        const y = rand() * s;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(
          s * 0.33,
          y + (rand() - 0.5) * 14,
          s * 0.66,
          y + (rand() - 0.5) * 14,
          s,
          y,
        );
        ctx.stroke();
      }
    },
    3,
    2,
  );

  const rugTex = makeCanvasTex(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#DDD4C5';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#B8AD9B';
      ctx.globalAlpha = 0.35;
      for (let y = 0; y < s; y += 8) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      ctx.strokeStyle = '#8E7B64';
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, s - 28, s - 28);
    },
    1,
    1,
  );

  const wpLinenTex = createWallpaperTex('linen');
  const wpSageTex = createWallpaperTex('sage');
  const wpVenetianTex = createWallpaperTex('venetian');
  const artLivingTex = createGalleryArtTex('terracotta');
  const artParentsTex = createGalleryArtTex('botanical');
  const artChildrenTex = createGalleryArtTex('geometric');
  const artMasterTex = createGalleryArtTex('indigo');
  const codeTex = createCodeScreenTex();

  const textures = [
    concreteTex,
    concreteDarkTex,
    teakTex,
    walnutTex,
    oakParquetTex,
    walnutParquetTex,
    travertineTex,
    calacattaTex,
    grassTex,
    stoneTex,
    waterTex,
    rugTex,
    wpLinenTex,
    wpSageTex,
    wpVenetianTex,
    artLivingTex,
    artParentsTex,
    artChildrenTex,
    artMasterTex,
    codeTex,
  ];

  const concrete = new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.86, metalness: 0.04 });
  const concreteDark = new THREE.MeshStandardMaterial({ map: concreteDarkTex, roughness: 0.82, metalness: 0.06 });
  const plaster = new THREE.MeshStandardMaterial({ color: '#F3EFE7', roughness: 0.9, metalness: 0.01 });
  const teak = new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.6, metalness: 0.03 });
  const walnut = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.52, metalness: 0.04 });
  const oakParquet = new THREE.MeshStandardMaterial({ map: oakParquetTex, roughness: 0.55, metalness: 0.04 });
  const walnutParquet = new THREE.MeshStandardMaterial({ map: walnutParquetTex, roughness: 0.5, metalness: 0.05 });
  const travertine = new THREE.MeshStandardMaterial({ map: travertineTex, roughness: 0.42, metalness: 0.04 });
  const calacatta = new THREE.MeshStandardMaterial({ map: calacattaTex, roughness: 0.25, metalness: 0.06 });
  const charcoal = new THREE.MeshStandardMaterial({ color: '#26282C', roughness: 0.45, metalness: 0.48 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#BBD5E2',
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.05,
    reflectivity: 0.85,
    depthWrite: false,
  });
  const grass = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 });
  const stoneTile = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.8, metalness: 0.02 });
  const granite = new THREE.MeshStandardMaterial({ color: '#2B2E31', roughness: 0.3, metalness: 0.14 });
  const quartz = new THREE.MeshStandardMaterial({ map: calacattaTex, roughness: 0.22, metalness: 0.06 });
  const poolTile = new THREE.MeshStandardMaterial({ color: '#185A6B', roughness: 0.36, metalness: 0.08 });
  const water = new THREE.MeshPhysicalMaterial({
    map: waterTex,
    color: '#39A1B8',
    transparent: true,
    opacity: 0.78,
    roughness: 0.08,
    metalness: 0.06,
    reflectivity: 0.92,
  });
  const boucle = new THREE.MeshStandardMaterial({ color: '#ECE6DA', roughness: 0.96 });
  const cognacLeather = new THREE.MeshStandardMaterial({ color: '#9C5932', roughness: 0.48, metalness: 0.05 });
  const fabricLight = new THREE.MeshStandardMaterial({ color: '#DFD9CE', roughness: 0.9 });
  const fabricSlate = new THREE.MeshStandardMaterial({ color: '#45505B', roughness: 0.86 });
  const fabricSage = new THREE.MeshStandardMaterial({ color: '#6E8275', roughness: 0.88 });
  const linen = new THREE.MeshStandardMaterial({ color: '#F7F4EE', roughness: 0.92 });
  const rugMat = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 });
  const wallpaperLinen = new THREE.MeshStandardMaterial({ map: wpLinenTex, roughness: 0.9 });
  const wallpaperSage = new THREE.MeshStandardMaterial({ map: wpSageTex, roughness: 0.9 });
  const wallpaperVenetian = new THREE.MeshStandardMaterial({ map: wpVenetianTex, roughness: 0.65, metalness: 0.12 });
  const artLiving = new THREE.MeshStandardMaterial({ map: artLivingTex, roughness: 0.88 });
  const artParents = new THREE.MeshStandardMaterial({ map: artParentsTex, roughness: 0.88 });
  const artChildren = new THREE.MeshStandardMaterial({ map: artChildrenTex, roughness: 0.88 });
  const artMaster = new THREE.MeshStandardMaterial({ map: artMasterTex, roughness: 0.88 });
  const codeScreen = new THREE.MeshStandardMaterial({
    map: codeTex,
    emissive: '#87B5E8',
    emissiveMap: codeTex,
    emissiveIntensity: 0.65,
    roughness: 0.25,
  });
  const tvScreen = new THREE.MeshStandardMaterial({
    color: '#191D24',
    emissive: '#334C6B',
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.2,
  });
  const frameWood = new THREE.MeshStandardMaterial({ color: '#3B2A1D', roughness: 0.48 });
  const brass = new THREE.MeshStandardMaterial({ color: '#C69D53', roughness: 0.28, metalness: 0.82 });
  const brassGlow = new THREE.MeshStandardMaterial({
    color: '#E5AA44',
    emissive: '#DE7F1C',
    emissiveIntensity: 1.25,
    roughness: 0.25,
    metalness: 0.7,
  });
  const lampGlow = new THREE.MeshStandardMaterial({
    color: '#FFF4DE',
    emissive: '#FFC574',
    emissiveIntensity: 0.75,
    roughness: 0.5,
  });
  const fireGlow = new THREE.MeshStandardMaterial({
    color: '#FF9240',
    emissive: '#FF5E14',
    emissiveIntensity: 1.4,
    roughness: 0.6,
  });
  const sandstone = new THREE.MeshStandardMaterial({
    color: '#DABF96',
    emissive: '#8A5824',
    emissiveIntensity: 0.2,
    roughness: 0.84,
  });
  const carBody = new THREE.MeshStandardMaterial({ color: '#7D8790', roughness: 0.28, metalness: 0.72 });
  const bikeAccent = new THREE.MeshStandardMaterial({ color: '#B23E29', roughness: 0.32, metalness: 0.55 });
  const foliage = new THREE.MeshStandardMaterial({ color: '#4B6B40', roughness: 0.88 });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: '#FFF2D6',
    emissive: '#FFB966',
    emissiveIntensity: 0.0,
    roughness: 0.3,
  });
  const ceramic = new THREE.MeshStandardMaterial({ color: '#F7F8FA', roughness: 0.2, metalness: 0.04 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#C8D0D8', roughness: 0.18, metalness: 0.88 });
  const mirror = new THREE.MeshStandardMaterial({ color: '#B7C9D6', roughness: 0.06, metalness: 0.92 });
  const bathTile = new THREE.MeshStandardMaterial({ color: '#D7E2E4', roughness: 0.52, metalness: 0.04 });

  const materials = [
    concrete,
    concreteDark,
    plaster,
    teak,
    walnut,
    oakParquet,
    walnutParquet,
    travertine,
    calacatta,
    charcoal,
    glass,
    grass,
    stoneTile,
    granite,
    quartz,
    poolTile,
    water,
    boucle,
    cognacLeather,
    fabricLight,
    fabricSlate,
    fabricSage,
    linen,
    rugMat,
    wallpaperLinen,
    wallpaperSage,
    wallpaperVenetian,
    artLiving,
    artParents,
    artChildren,
    artMaster,
    codeScreen,
    tvScreen,
    frameWood,
    brass,
    brassGlow,
    lampGlow,
    fireGlow,
    sandstone,
    carBody,
    bikeAccent,
    foliage,
    windowGlowMat,
    ceramic,
    chrome,
    mirror,
    bathTile,
  ];

  function dispose(): void {
    for (const t of textures) t.dispose();
    for (const m of materials) m.dispose();
  }

  return {
    concrete,
    concreteDark,
    plaster,
    teak,
    walnut,
    oakParquet,
    walnutParquet,
    travertine,
    calacatta,
    charcoal,
    glass,
    grass,
    stoneTile,
    granite,
    quartz,
    poolTile,
    water,
    boucle,
    cognacLeather,
    fabricLight,
    fabricSlate,
    fabricSage,
    linen,
    rugMat,
    wallpaperLinen,
    wallpaperSage,
    wallpaperVenetian,
    artLiving,
    artParents,
    artChildren,
    artMaster,
    codeScreen,
    tvScreen,
    frameWood,
    brass,
    brassGlow,
    lampGlow,
    fireGlow,
    sandstone,
    carBody,
    bikeAccent,
    foliage,
    windowGlowMat,
    ceramic,
    chrome,
    mirror,
    bathTile,
    waterTex,
    dispose,
  };
}
