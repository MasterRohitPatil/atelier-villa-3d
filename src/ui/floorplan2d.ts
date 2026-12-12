export type PlanLevel = 'ground' | 'floor1' | 'floor2' | 'roof';

interface PlanFloorConfig {
  id: PlanLevel;
  title: string;
  subtitle: string;
  renderSvg: () => string;
}

// 1 meter = 32 SVG px; -Z (North) is UP, +Z (South) is DOWN, -X (West) is LEFT, +X (East) is RIGHT
const SCALE = 32;
const OX = 360;
const OY = 440;

const px = (x: number) => +(OX + x * SCALE).toFixed(1);
const pz = (z: number) => +(OY + z * SCALE).toFixed(1);
const pw = (w: number) => +(w * SCALE).toFixed(1);

function rect(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  fill: string,
  extra = '',
): string {
  return `<rect x="${px(x1)}" y="${pz(z1)}" width="${pw(x2 - x1)}" height="${pw(z2 - z1)}" fill="${fill}" ${extra}/>`;
}

function roomZone(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  fill: string,
  title: string,
  dims: string,
  stopIndex: number,
  labelDx = 0,
  labelDz = 0,
): string {
  const cx = px((x1 + x2) * 0.5 + labelDx);
  const cz = pz((z1 + z2) * 0.5 + labelDz);
  return `
    <g class="plan-room" data-tour-stop="${stopIndex}" role="button" tabindex="0" aria-label="Inspect ${title} in 3D">
      <rect x="${px(x1)}" y="${pz(z1)}" width="${pw(x2 - x1)}" height="${pw(z2 - z1)}" fill="${fill}" />
      <text x="${cx}" y="${cz - 5}" class="p-title">${title}</text>
      <text x="${cx}" y="${cz + 10}" class="p-dim">${dims}</text>
    </g>
  `;
}

function wall(x1: number, z1: number, x2: number, z2: number, thick = 4): string {
  return `<line x1="${px(x1)}" y1="${pz(z1)}" x2="${px(x2)}" y2="${pz(z2)}" stroke="#17181A" stroke-width="${thick}" stroke-linecap="square" />`;
}

function windowLine(x1: number, z1: number, x2: number, z2: number): string {
  return `
    <line x1="${px(x1)}" y1="${pz(z1)}" x2="${px(x2)}" y2="${pz(z2)}" stroke="#FAF8F4" stroke-width="5.5" />
    <line x1="${px(x1)}" y1="${pz(z1)}" x2="${px(x2)}" y2="${pz(z2)}" stroke="#5A8EA3" stroke-width="2.2" />
  `;
}

function doorSwing(
  hingeX: number,
  hingeZ: number,
  rMeters: number,
  startDeg: number,
  endDeg: number,
): string {
  const r = rMeters * SCALE;
  const cx = px(hingeX);
  const cz = pz(hingeZ);
  const rad = (d: number) => (d * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cz + r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cz + r * Math.sin(rad(endDeg));
  const sweep = endDeg > startDeg ? 1 : 0;
  return `
    <line x1="${cx}" y1="${cz}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#17181A" stroke-width="1.5" />
    <path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#6E6A63" stroke-width="1" stroke-dasharray="3 2.5" />
  `;
}

function dimLineH(x1: number, x2: number, z: number, label: string): string {
  const y = pz(z);
  const lx1 = px(x1);
  const lx2 = px(x2);
  return `
    <g class="dim-line">
      <line x1="${lx1}" y1="${y}" x2="${lx2}" y2="${y}" />
      <line x1="${lx1}" y1="${y - 6}" x2="${lx1}" y2="${y + 6}" />
      <line x1="${lx2}" y1="${y - 6}" x2="${lx2}" y2="${y + 6}" />
      <rect x="${(lx1 + lx2) * 0.5 - 24}" y="${y - 8}" width="48" height="15" fill="#FAF8F4" />
      <text x="${(lx1 + lx2) * 0.5}" y="${y + 3}" class="p-dim-lbl">${label}</text>
    </g>
  `;
}

function dimLineV(z1: number, z2: number, x: number, label: string): string {
  const xPos = px(x);
  const y1 = pz(z1);
  const y2 = pz(z2);
  const my = (y1 + y2) * 0.5;
  return `
    <g class="dim-line">
      <line x1="${xPos}" y1="${y1}" x2="${xPos}" y2="${y2}" />
      <line x1="${xPos - 6}" y1="${y1}" x2="${xPos + 6}" y2="${y1}" />
      <line x1="${xPos - 6}" y1="${y2}" x2="${xPos + 6}" y2="${y2}" />
      <rect x="${xPos - 22}" y="${my - 8}" width="44" height="15" fill="#FAF8F4" />
      <text x="${xPos}" y="${my + 3}" class="p-dim-lbl">${label}</text>
    </g>
  `;
}

function compassRose(cx: number, cy: number): string {
  return `
    <g transform="translate(${cx}, ${cy})">
      <circle cx="0" cy="0" r="20" fill="#FAF8F4" stroke="#17181A" stroke-width="1.2" />
      <polygon points="0,-16 4,-2 0,-5 -4,-2" fill="#A34B2E" />
      <polygon points="0,16 4,2 0,5 -4,2" fill="#17181A" opacity="0.25" />
      <text x="0" y="-23" class="p-title">N</text>
      <text x="26" y="3" class="p-dim">E</text>
      <text x="-26" y="3" class="p-dim">W</text>
      <text x="0" y="30" class="p-dim">S</text>
    </g>
  `;
}

function clockwiseStair2D(): string {
  // South stairwell X: -2.4..+0.6, Z: +3.4..+6.65
  // East flight climbs South (+Z), turns West, West flight climbs North (-Z)
  let s = rect(-2.4, 3.4, 0.6, 6.65, '#EFE7D8', 'stroke="#17181A" stroke-width="1.5"');
  for (let i = 0; i < 7; i++) {
    const z = 3.55 + i * 0.27;
    s += `<line x1="${px(-0.8)}" y1="${pz(z)}" x2="${px(0.55)}" y2="${pz(z)}" stroke="#6E6A63" stroke-width="1" />`;
    s += `<line x1="${px(-2.35)}" y1="${pz(z)}" x2="${px(-1.0)}" y2="${pz(z)}" stroke="#6E6A63" stroke-width="1" />`;
  }
  s += `<line x1="${px(-0.9)}" y1="${pz(3.45)}" x2="${px(-0.9)}" y2="${pz(5.5)}" stroke="#17181A" stroke-width="1.4" />`;
  // Clockwise path indicator arrow
  s += `<path d="M ${px(-0.15)} ${pz(3.6)} L ${px(-0.15)} ${pz(6.05)} L ${px(-1.65)} ${pz(6.05)} L ${px(-1.65)} ${pz(3.65)}" fill="none" stroke="#A34B2E" stroke-width="1.3" />`;
  s += `<polygon points="${px(-1.65)},${pz(3.5)} ${px(-1.77)},${pz(3.82)} ${px(-1.53)},${pz(3.82)}" fill="#A34B2E" />`;
  s += `<text x="${px(-0.9)}" y="${pz(6.48)}" class="p-dim">CW STAIR ↻</text>`;
  return s;
}

function washroomSymbols(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  hasTub = false,
): string {
  const cx = (x1 + x2) * 0.5;
  const cz = (z1 + z2) * 0.5;
  return `
    ${rect(x1 + 0.15, z1 + 0.15, x1 + 1.05, z1 + 1.15, 'none', 'stroke="#5A8EA3" stroke-width="1.1"')}
    <line x1="${px(x1 + 0.15)}" y1="${pz(z1 + 0.15)}" x2="${px(x1 + 1.05)}" y2="${pz(z1 + 1.15)}" stroke="#8BB3C4" stroke-width="0.8" />
    <ellipse cx="${px(cx + 0.4)}" cy="${pz(z1 + 0.48)}" rx="7" ry="10" fill="#fff" stroke="#6E6A63" stroke-width="1.1" />
    ${rect(x2 - 0.52, cz - 0.35, x2 - 0.1, cz + 0.55, '#fff', 'stroke="#6E6A63" stroke-width="1.1"')}
    ${hasTub ? rect(x1 + 0.18, z2 - 1.35, x1 + 0.95, z2 - 0.18, '#fff', 'rx="6" stroke="#5A8EA3" stroke-width="1.2"') : ''}
  `;
}

function bedSymbol(cx: number, cz: number, w: number, l: number, vertical = true): string {
  const bw = vertical ? w : l;
  const bd = vertical ? l : w;
  return rect(cx - bw * 0.5, cz - bd * 0.5, cx + bw * 0.5, cz + bd * 0.5, '#FFFFFF', 'rx="2" stroke="#6E6A63" stroke-width="1.2"');
}

const GROUND_SVG = (): string => `
  ${rect(-9, -12, 9, 12, '#E3ECDE')}
  <!-- NW Covered Parking & North Porch -->
  ${rect(-8.8, -11.9, -1.4, -2.6, '#EAEAE5')}
  ${rect(-1.5, -4.6, 0.9, -2.6, '#E8E3DA', 'stroke="#17181A" stroke-width="2"')}
  <text x="${px(-0.3)}" y="${pz(-3.6)}" class="p-dim">N. PORCH</text>

  <!-- NW Car + 2 Bikes -->
  ${rect(-4.45, -9.8, -2.55, -5.45, '#D5D9DC', 'rx="7" stroke="#545A60" stroke-width="1.4"')}
  <text x="${px(-3.5)}" y="${pz(-7.6)}" class="p-dim">CAR</text>
  ${rect(-6.25, -8.3, -5.75, -6.7, '#D0B4AA', 'rx="3" stroke="#545A60" stroke-width="1.1"')}
  ${rect(-7.25, -8.4, -6.75, -6.8, '#D0B4AA', 'rx="3" stroke="#545A60" stroke-width="1.1"')}
  <text x="${px(-6.5)}" y="${pz(-5.9)}" class="p-dim">2 BIKES</text>

  <!-- NE Courtyard Deck & Recessed Swimming Pool -->
  ${rect(1.4, -5.2, 7.8, -2.6, '#D9C2A3')}
  ${roomZone(1.8, -10.4, 7.8, -5.2, '#CBE8F0', 'NE SWIMMING POOL', '6.0 × 5.2 m (Ishanya)', 1)}
  <text x="${px(4.8)}" y="${pz(-3.9)}" class="p-dim">SUN DECK &amp; LOUNGERS</text>

  <!-- Ground Floor Zones -->
  ${roomZone(-7.6, -2.6, -4.6, 0.2, '#DCEEF2', 'NW POWDER BATH', '3.0 × 2.8 m', 2)}
  ${roomZone(-4.6, -2.6, 3.8, 3.4, '#F4ECDF', 'FOYER & BRAHMASTHAN DINING', '8.4 × 6.0 m', 2, 0.2, -0.3)}
  ${roomZone(-7.6, 0.2, -2.4, 6.8, '#F4ECDF', 'SW LIVING LOUNGE', '5.2 × 6.6 m', 2, 0.2, 0.2)}
  ${roomZone(3.8, -2.6, 7.6, 0.6, '#F5E9D6', 'NE MANDIR (EAST)', '3.8 × 3.2 m', 4)}
  ${roomZone(0.6, 2.0, 2.8, 6.8, '#F4ECDF', 'SE DRY KITCHEN', '2.2 × 4.8 m', 3, 0, 1.2)}
  ${roomZone(2.8, 0.6, 7.6, 4.6, '#F2E7D5', 'SE CLOSED KITCHEN', '4.8 × 4.0 m', 3, -0.2, 0.1)}
  ${roomZone(2.8, 4.6, 7.6, 6.8, '#EAEAE5', 'SE STORAGE PANTRY', '4.8 × 2.2 m', 3)}
  ${clockwiseStair2D()}

  <!-- Furniture & Fixtures -->
  ${washroomSymbols(-7.5, -2.5, -4.7, 0.1, false)}
  ${rect(-6.0, 1.8, -3.5, 4.8, '#FFFFFF', 'stroke="#6E6A63" stroke-width="1.2"')}
  ${rect(-1.2, -0.3, 0.8, 1.6, '#FFFFFF', 'stroke="#6E6A63" stroke-width="1.2"')}
  ${rect(1.3, 2.0, 2.2, 4.5, '#FFFFFF', 'stroke="#6E6A63" stroke-width="1.2"')}
  ${rect(6.5, 0.8, 7.35, 4.4, '#E4DED4', 'stroke="#6E6A63" stroke-width="1.1"')}
  ${rect(3.8, 0.8, 6.5, 1.5, '#E4DED4', 'stroke="#6E6A63" stroke-width="1.1"')}
  ${rect(6.0, -2.0, 7.1, 0.0, '#DFC49C', 'stroke="#6E6A63" stroke-width="1.1"')}

  <!-- North Street Boundary + Gates -->
  ${wall(-9, -12, -8.2, -12, 3.5)}
  ${wall(-2.2, -12, -1.2, -12, 3.5)}
  ${wall(0.6, -12, 9, -12, 4.5)}
  ${wall(-9, -12, -9, 12, 3.5)}
  ${wall(9, -12, 9, 12, 3.5)}
  ${wall(-9, 12, 9, 12, 3.5)}
  ${doorSwing(-1.1, -12, 1.5, 0, 55)}
  <line x1="${px(-8.0)}" y1="${pz(-12)}" x2="${px(-2.2)}" y2="${pz(-12)}" stroke="#A34B2E" stroke-width="3" stroke-dasharray="6 4" />
  <text x="${px(-5.1)}" y="${pz(-12.45)}" class="p-dim">NW SLIDING VEHICLE GATE</text>
  <text x="${px(-0.3)}" y="${pz(-12.45)}" class="p-dim">N. PED GATE</text>

  <!-- Outer Villa Walls & Windows -->
  ${wall(-7.6, -2.6, -1.1, -2.6, 5)}
  ${wall(0.5, -2.6, 7.6, -2.6, 5)}
  ${windowLine(0.8, -2.6, 3.7, -2.6)}
  ${wall(7.6, -2.6, 7.6, 6.8, 5)}
  ${wall(-7.6, -2.6, -7.6, 6.8, 5)}
  ${wall(-7.6, 6.8, 7.6, 6.8, 5)}
  ${windowLine(3.1, 6.8, 6.9, 6.8)}

  <!-- Ground Interior Walls & Door Swings -->
  ${wall(-7.6, 0.2, -4.6, 0.2, 2.5)}
  ${wall(-4.6, -2.6, -4.6, -1.55, 2.5)}
  ${wall(-4.6, -0.65, -4.6, 0.2, 2.5)}
  ${doorSwing(-4.6, -1.55, 0.85, 90, 0)}
  ${wall(3.8, 0.6, 7.6, 0.6, 2.5)}
  ${wall(3.8, -1.35, 3.8, 0.6, 2.5)}
  ${doorSwing(3.8, -2.2, 0.9, 90, 180)}
  ${wall(2.8, 0.6, 2.8, 1.6, 2.5)}
  ${wall(2.8, 3.0, 2.8, 6.8, 2.5)}
  ${doorSwing(2.8, 1.6, 1.3, 90, 180)}
  ${wall(2.8, 4.6, 3.6, 4.6, 2.5)}
  ${wall(4.6, 4.6, 7.6, 4.6, 2.5)}
  ${doorSwing(3.6, 4.6, 0.95, 0, 90)}
  ${doorSwing(-1.05, -2.6, 0.75, 0, 90)}
  ${doorSwing(0.45, -2.6, 0.75, 180, 90)}

  ${dimLineH(-9, 9, -13.3, '18.00 m')}
  ${dimLineV(-12, 12, -9.9, '24.00 m')}
  ${dimLineV(-2.6, 6.8, 8.4, '9.40 m')}
  ${compassRose(660, 74)}
`;

const FLOOR1_SVG = (): string => `
  ${roomZone(-7.6, -2.6, -4.6, 0.2, '#DCEEF2', "PARENTS' NW BATH", '3.0 × 2.8 m', 5)}
  ${roomZone(-4.6, -2.6, -2.4, 0.2, '#F4ECDF', 'WALK-IN CLOSET', '2.2 × 2.8 m', 5)}
  ${roomZone(-7.6, 0.2, -2.4, 6.8, '#E5DFF0', "PARENTS' SW SUITE", '5.2 × 6.6 m (Head S)', 5, 0.2, -0.4)}
  ${roomZone(-2.4, -2.6, 1.4, 3.4, '#F4ECDF', '1F GALLERY', '3.8 × 6.0 m', 5)}
  ${roomZone(1.4, -2.6, 7.6, 4.2, '#E5DFF0', "CHILDREN'S E. SUITE", '6.2 × 6.8 m (Head E)', 6, -0.4, 0)}
  ${roomZone(1.4, 4.2, 4.0, 6.8, '#F4ECDF', 'WARDROBE', '2.6 × 2.6 m', 6)}
  ${roomZone(4.0, 4.2, 7.6, 6.8, '#DCEEF2', "CHILDREN'S SE BATH", '3.6 × 2.6 m', 6)}
  ${clockwiseStair2D()}

  ${bedSymbol(-4.9, 5.3, 1.98, 2.15, true)}
  ${bedSymbol(6.05, 0.85, 1.55, 2.1, false)}
  ${rect(2.1, -1.8, 3.8, -0.8, '#FFFFFF', 'stroke="#6E6A63" stroke-width="1.1"')}
  ${washroomSymbols(-7.5, -2.5, -4.7, 0.1, false)}
  ${washroomSymbols(4.1, 4.3, 7.5, 6.6, false)}

  <!-- Outer Walls & Windows -->
  ${wall(-7.6, -2.6, 7.6, -2.6, 5)}
  ${windowLine(-7.0, -2.6, 7.0, -2.6)}
  ${wall(7.6, -2.6, 7.6, 6.8, 5)}
  ${wall(-7.6, -2.6, -7.6, 6.8, 5)}
  ${wall(-7.6, 6.8, 7.6, 6.8, 5)}
  ${windowLine(-6.8, 6.8, -2.8, 6.8)}
  ${windowLine(1.9, 6.8, 6.9, 6.8)}

  <!-- Interior Walls & Doors -->
  ${wall(-2.4, -2.6, -2.4, 1.3, 2.5)}
  ${wall(-2.4, 2.3, -2.4, 6.8, 2.5)}
  ${doorSwing(-2.4, 1.3, 1.0, 90, 180)}
  ${wall(1.4, -2.6, 1.4, 1.3, 2.5)}
  ${wall(1.4, 2.3, 1.4, 6.8, 2.5)}
  ${doorSwing(1.4, 1.3, 1.0, 0, 90)}
  ${wall(-7.6, 0.2, -5.85, 0.2, 2.5)}
  ${wall(-4.95, 0.2, -4.6, 0.2, 2.5)}
  ${doorSwing(-5.85, 0.2, 0.85, 0, -90)}
  ${wall(-4.6, -2.6, -4.6, 0.2, 2.5)}
  ${wall(4.0, 4.2, 4.0, 6.8, 2.5)}
  ${wall(4.0, 4.2, 4.45, 4.2, 2.5)}
  ${wall(5.35, 4.2, 7.6, 4.2, 2.5)}
  ${doorSwing(4.45, 4.2, 0.85, 0, 90)}

  ${dimLineH(-7.6, 7.6, -3.5, '15.20 m')}
  ${dimLineV(-2.6, 6.8, -8.5, '9.40 m')}
  ${compassRose(640, 290)}
`;

const FLOOR2_SVG = (): string => `
  ${roomZone(-4.8, -4.8, 1.4, -2.6, '#E8E3DA', 'NE POOL-FACING BALCONY', '6.2 × 2.2 m', 7)}
  ${roomZone(-7.6, -2.6, -4.6, 1.0, '#DCEEF2', 'MASTER NW TUB BATH', '3.0 × 3.6 m', 7)}
  ${roomZone(-7.6, 1.0, -1.4, 6.8, '#E5DFF0', 'SW MASTER SUITE', '6.2 × 5.8 m (Head S)', 7, 0.6, -0.3)}
  ${roomZone(-1.4, -2.6, 1.4, 3.4, '#F4ECDF', '2F LANDING', '2.8 × 6.0 m', 7)}
  ${roomZone(1.4, -2.6, 7.6, 1.8, '#E5DFF0', 'NE STUDY / CODING', '6.2 × 4.4 m', 8)}
  ${roomZone(1.4, 1.8, 4.2, 6.8, '#E5DFF0', 'GAMING LOUNGE', '2.8 × 5.0 m', 8)}
  ${roomZone(4.2, 4.2, 7.6, 6.8, '#DCEEF2', '2F SE WASHROOM', '3.4 × 2.6 m', 8)}
  ${clockwiseStair2D()}

  ${bedSymbol(-4.35, 5.2, 2.08, 2.2, true)}
  ${rect(3.3, -1.6, 5.7, -0.6, '#FFFFFF', 'stroke="#6E6A63" stroke-width="1.1"')}
  ${rect(1.75, 2.8, 2.55, 5.0, '#FFFFFF', 'stroke="#6E6A63" stroke-width="1.1"')}
  ${washroomSymbols(-7.5, -2.5, -4.7, 0.9, true)}
  ${washroomSymbols(4.3, 4.3, 7.5, 6.6, false)}

  <rect x="${px(-4.8)}" y="${pz(-4.8)}" width="${pw(6.2)}" height="${pw(2.2)}" fill="none" stroke="#5A8EA3" stroke-width="2" />
  ${wall(-7.6, -2.6, 7.6, -2.6, 5)}
  ${windowLine(-7.0, -2.6, 7.0, -2.6)}
  ${wall(7.6, -2.6, 7.6, 6.8, 5)}
  ${wall(-7.6, -2.6, -7.6, 6.8, 5)}
  ${wall(-7.6, 6.8, 7.6, 6.8, 5)}
  ${windowLine(-6.8, 6.8, -2.8, 6.8)}
  ${windowLine(1.9, 6.8, 6.9, 6.8)}

  ${wall(-1.4, -2.6, -1.4, 1.3, 2.5)}
  ${wall(-1.4, 2.3, -1.4, 6.8, 2.5)}
  ${doorSwing(-1.4, 1.3, 1.0, 90, 180)}
  ${wall(1.4, -2.6, 1.4, 1.3, 2.5)}
  ${wall(1.4, 2.3, 1.4, 6.8, 2.5)}
  ${doorSwing(1.4, 1.3, 1.0, 0, 90)}
  ${wall(-7.6, 1.0, -4.6, 1.0, 2.5)}
  ${wall(-4.6, -2.6, -4.6, -0.85, 2.5)}
  ${wall(-4.6, 0.05, -4.6, 1.0, 2.5)}
  ${doorSwing(-4.6, -0.85, 0.85, 90, 0)}
  ${wall(4.2, 4.2, 4.2, 6.8, 2.5)}
  ${wall(4.2, 4.2, 4.55, 4.2, 2.5)}
  ${wall(5.45, 4.2, 7.6, 4.2, 2.5)}
  ${doorSwing(4.55, 4.2, 0.85, 0, 90)}

  ${dimLineH(-7.6, 7.6, -5.5, '15.20 m')}
  ${dimLineV(-2.6, 6.8, -8.5, '9.40 m')}
  ${compassRose(640, 290)}
`;

const ROOF_SVG = (): string => `
  ${roomZone(-7.6, -2.6, 7.6, 6.8, '#E8E3DA', 'OPEN ROOFTOP TERRACE', '15.2 × 9.4 m (~1,420 sq.ft.)', 9, 2.2, 0.4)}
  ${roomZone(-6.8, -1.4, -1.2, 2.8, '#DFD3C2', 'TEAK PERGOLA FIREPIT', '5.6 × 4.2 m', 9)}
  ${roomZone(2.4, -1.8, 6.6, -0.2, '#E5DFD3', 'SUNSET BAR', '3.8 m Counter', 9)}
  ${rect(-5.1, -0.4, -2.7, 2.0, '#FFFFFF', 'stroke="#6E6A63" stroke-width="1.2"')}
  ${rect(-2.5, 3.4, 0.7, 6.8, '#DAD5CC', 'stroke="#17181A" stroke-width="3.5"')}
  <text x="${px(-0.9)}" y="${pz(5.1)}" class="p-dim">STAIR PENTHOUSE</text>
  ${doorSwing(-1.65, 3.4, 0.72, 0, -90)}
  ${doorSwing(-0.15, 3.4, 0.72, 180, 270)}
  <rect x="${px(-7.6)}" y="${pz(-2.6)}" width="${pw(15.2)}" height="${pw(9.4)}" fill="none" stroke="#5A8EA3" stroke-width="3" />
  ${dimLineH(-7.6, 7.6, -3.5, '15.20 m')}
  ${dimLineV(-2.6, 6.8, -8.5, '9.40 m')}
  ${compassRose(640, 290)}
`;

export const PLAN_LEVELS: Record<PlanLevel, PlanFloorConfig> = {
  ground: {
    id: 'ground',
    title: 'Vastu Site Plan & Ground Floor',
    subtitle: 'North Entry · NW Parking & Powder Bath · NE Pool & Mandir · Open Brahmasthan · SE Indian Kitchen & Pantry · South Clockwise Stair',
    renderSvg: GROUND_SVG,
  },
  floor1: {
    id: 'floor1',
    title: '1st Floor Plan (+3.2 m)',
    subtitle: "SW Parents' Suite (Head South) + NW En-Suite · East Children's Suite (Head East) + SE En-Suite · South Clockwise Stair",
    renderSvg: FLOOR1_SVG,
  },
  floor2: {
    id: 'floor2',
    title: '2nd Floor Plan (+6.4 m)',
    subtitle: 'SW Master Suite + Tub Bath + Cantilevered NE Pool-Facing Balcony · East Study + Gaming Lounge + SE Washroom',
    renderSvg: FLOOR2_SVG,
  },
  roof: {
    id: 'roof',
    title: 'Rooftop Terrace (+9.6 m)',
    subtitle: 'South Stair Penthouse · Teak Pergola Firepit Lounge · 3-Stool Sunset Bar · Perimeter Glass Parapet',
    renderSvg: ROOF_SVG,
  },
};

export function renderFloorPlanInto(
  container: HTMLElement,
  level: PlanLevel,
  onSelectRoom: (stopIndex: number) => void,
): void {
  const cfg = PLAN_LEVELS[level];
  const isSite = level === 'ground';
  const viewBox = isSite ? '0 0 720 880' : '40 220 650 510';

  container.innerHTML = `
    <div class="plan-header-bar">
      <div>
        <span class="mono-tag">VASTU 2D ARCHITECTURAL CAD PLAN</span>
        <h2 class="plan-title">${cfg.title}</h2>
        <p class="plan-sub">${cfg.subtitle}</p>
      </div>
      <span class="mono-tag">Click any room to jump into 3D view</span>
    </div>
    <div class="plan-svg-wrap">
      <svg viewBox="${viewBox}" class="plan-svg" role="img" aria-label="${cfg.title}">
        ${cfg.renderSvg()}
      </svg>
    </div>
  `;

  const rooms = container.querySelectorAll<SVGGElement>('.plan-room[data-tour-stop]');
  rooms.forEach((el) => {
    const go = () => {
      const idx = Number(el.dataset.tourStop);
      if (!Number.isNaN(idx)) onSelectRoom(idx);
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });
}
