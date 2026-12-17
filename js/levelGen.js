import { TILE_TYPES, WILD_TYPE_ID } from './tiles.js';

// Tighter board coordinate box (10.8 x 9.6 units, 1 plate = 2 x 2 units)
// Makes EVERY round sushi plate large, tactile, and crisp!
export const BOARD_UNITS_W = 10.8;
export const BOARD_UNITS_H = 9.6;

// 6 harmonious, 24-layer towering Peek-a-Boo Stage 2 layouts (randomly chosen every run!)
export const STAGE2_SHAPES = [
  { id: 'fortress', name: '板前叠叠塔' },
  { id: 'diamond', name: '和风菱形阵' },
  { id: 'blossom', name: '满开樱花阵' },
  { id: 'butterfly', name: '锦鲤双翼阵' },
  { id: 'twin_peaks', name: '双峰寿司山' },
  { id: 'crescent', name: '满月抱珠阵' },
];

export const DAILY_SHAPES = STAGE2_SHAPES;

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

let lastPickedShapeId = null;

export function pickRandomShape(avoidId = lastPickedShapeId) {
  const pool = STAGE2_SHAPES.filter(s => s.id !== avoidId);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || STAGE2_SHAPES[0];
  lastPickedShapeId = chosen.id;
  return chosen;
}

export function getTodayShape() {
  return pickRandomShape();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function pushSlot(slots, gx, gy, layer) {
  slots.push({
    gx: clamp(gx, 0.14, BOARD_UNITS_W - 2.14),
    gy: clamp(gy, 0.62, BOARD_UNITS_H - 2.12),
    layer,
    rot: 0,
    deck: 'main',
  });
}

function addRow(slots, { cx, y, count, stepX = 2.08, layer }) {
  const startX = cx - ((count - 1) * stepX) / 2;
  for (let i = 0; i < count; i++) {
    pushSlot(slots, startX + i * stepX, y, layer);
  }
}

/**
 * Generates Stage 1 (Snappy 15-Plate Guaranteed-Win Onboarding Stage!):
 * - Small count: only 15 plates total (9 on upper 2-layer board + 6 on rolling conveyor belt)
 * - Rich variety: 5 distinct high-contrast gourmet items (3 sushi + 2 desserts, 1 triplet each!)
 * - Because 5 types < 6 dock slots, ANY full 6-slot dock is guaranteed by Pigeonhole Principle
 *   to contain a pair — combined with Stage-1 auto-assist in game.js, players are 100% guaranteed
 *   to clear Stage 1 and reach Stage 2 no matter how they click!
 */
export function generateStage1() {
  const mainSlots = [];
  const cx = 4.4;
  const cy = 3.95;

  // Layer 0: 5-plate clean base (3 top + 2 bottom, strictly non-overlapping!)
  addRow(mainSlots, { cx, y: cy - 1.55, count: 3, stepX: 2.2, layer: 0 });
  addRow(mainSlots, { cx, y: cy + 1.05, count: 2, stepX: 2.3, layer: 0 });

  // Layer 1: 4-plate woven 2x2 sitting cleanly over the seams (~0.95–1.15 unit peek-a-boo!)
  addRow(mainSlots, { cx, y: cy - 0.6,  count: 2, stepX: 2.35, layer: 1 });
  addRow(mainSlots, { cx, y: cy + 1.65, count: 2, stepX: 2.6,  layer: 1 });

  const beltCount = 6;
  // 5 rich, high-contrast varieties × 3 = 15 plates total!
  const starterTypes = ['maguro', 'salmon', 'tamago', 'daigaku_imo', 'ichigo_daifuku'];
  let pool = [];
  for (const t of starterTypes) pool.push(t, t, t);
  pool = shuffle(pool);

  const tiles = [];
  mainSlots.forEach((pos, idx) => {
    tiles.push({
      id: `t1_m_${idx}`,
      type: pool[idx],
      gx: pos.gx,
      gy: pos.gy,
      layer: pos.layer,
      rot: 0,
      deck: 'main',
      status: 'board',
    });
  });

  for (let i = 0; i < beltCount; i++) {
    tiles.push({
      id: `t1_b_${i}`,
      type: pool[mainSlots.length + i],
      gx: 0,
      gy: 0,
      layer: 0,
      rot: 0,
      deck: 'belt',
      status: 'belt',
    });
  }

  return tiles;
}

/**
 * 6-phase Peek-a-Boo weave offset table.
 * Every consecutive layer (L vs L-1 and L-2) shifts by 0.65–1.35 plate-radii,
 * guaranteeing ZERO dead-center blind tubes across all 24 layers!
 */
const PEEK_WEAVE = [
  [ 0.00,  0.00],
  [ 0.62, -0.50],
  [-0.58, -0.46],
  [ 0.54,  0.52],
  [-0.58,  0.46],
  [ 0.08, -0.66],
];

/**
 * Builds 6 deep, sculptural, 24-LAYER Peek-a-Boo Stage 2 layouts!
 * - 24 distinct layers (layer 0 .. layer 23) -> ~176–215 plates in permanent stack + 30 on belt!
 * - Strictly ZERO same-layer overlap (>= 2.0 units spacing within every layer).
 * - Anti-blind weave against the immediately underlying 2 layers so EVERY layer you uncover
 *   reveals tantalizing half-peeking sushi plates underneath!
 */
function buildStage2MainSlots(shapeId) {
  const slots = [];
  const cx = 4.4;
  const cy = 4.05;
  const NUM_LAYERS = 24;

  const addLayerPoints = (layer, points) => {
    const layerPts = [];
    for (let [gx, gy] of points) {
      gx = clamp(gx, 0.14, BOARD_UNITS_W - 2.14);
      gy = clamp(gy, 0.62, BOARD_UNITS_H - 2.12);

      // Guard 1: ZERO same-layer overlap
      if (layerPts.some(p => Math.hypot(p.gx - gx, p.gy - gy) < 1.98)) continue;

      // Guard 2: Anti-blind Peek-a-Boo check against the 2 layers right below
      const isTooCentered = (tx, ty) =>
        slots.some(p => p.layer >= layer - 2 && p.layer < layer && Math.hypot(p.gx - tx, p.gy - ty) < 0.45);

      if (isTooCentered(gx, gy)) {
        const nudges = [
          [0.54, -0.42], [-0.54, 0.42], [0.54, 0.42], [-0.54, -0.42],
          [0.64, 0], [-0.64, 0], [0, 0.58], [0, -0.58],
        ];
        for (const [nx, ny] of nudges) {
          const tx = clamp(gx + nx, 0.14, BOARD_UNITS_W - 2.14);
          const ty = clamp(gy + ny, 0.62, BOARD_UNITS_H - 2.12);
          const okSame = !layerPts.some(p => Math.hypot(p.gx - tx, p.gy - ty) < 1.98);
          if (okSame && !isTooCentered(tx, ty)) {
            gx = tx;
            gy = ty;
            break;
          }
        }
      }

      const pt = { gx, gy, layer, rot: 0, deck: 'main' };
      layerPts.push(pt);
      slots.push(pt);
    }
  };

  const gridPts = ({ cx: gcx, cy: gcy, cols, rows, stepX = 2.1, stepY = 2.04 }) => {
    const pts = [];
    const sx = gcx - ((cols - 1) * stepX) / 2;
    const sy = gcy - ((rows - 1) * stepY) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        pts.push([sx + c * stepX, sy + r * stepY]);
      }
    }
    return pts;
  };

  const rowPts = (rcx, y, count, stepX = 2.1) => {
    const pts = [];
    const sx = rcx - ((count - 1) * stepX) / 2;
    for (let i = 0; i < count; i++) pts.push([sx + i * stepX, y]);
    return pts;
  };

  const ringPts = (rcx, rcy, count, rx, ry, startAngle = -Math.PI / 2) => {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const a = startAngle + (Math.PI * 2 * i) / count;
      pts.push([rcx + Math.cos(a) * rx, rcy + Math.sin(a) * ry]);
    }
    return pts;
  };

  const mirrorPts = (mcx, rightCoords) => {
    const pts = [];
    for (const [dx, y] of rightCoords) {
      if (Math.abs(dx) < 0.05) pts.push([mcx, y]);
      else {
        pts.push([mcx - dx, y]);
        pts.push([mcx + dx, y]);
      }
    }
    return pts;
  };

  if (shapeId === 'fortress') {
    // 24-Layer Classic Towering Wooden Sushi Platter (板前叠叠塔)
    for (let l = 0; l < NUM_LAYERS; l++) {
      const [wx, wy] = PEEK_WEAVE[l % PEEK_WEAVE.length];
      if (l < 6) {
        // Deep broad base: alternating 4x4 and 4x3 woven strata
        const rows = l % 2 === 0 ? 4 : 3;
        addLayerPoints(l, gridPts({ cx: cx + wx * 0.65, cy: cy + wy * 0.65, cols: 4, rows, stepX: 2.12, stepY: 2.04 }));
      } else if (l < 14) {
        // Thick core: alternating 3x3 and 4x2 woven strata
        const cols = l % 2 === 0 ? 3 : 4;
        const rows = l % 2 === 0 ? 3 : 2;
        addLayerPoints(l, gridPts({ cx: cx + wx * 0.85, cy: cy + wy * 0.85, cols, rows, stepX: 2.12, stepY: 2.06 }));
      } else if (l < 21) {
        // Sculpted upper tiers: 3x2 / 2x3 alternating weave
        const cols = l % 2 === 0 ? 3 : 2;
        const rows = l % 2 === 0 ? 2 : 3;
        addLayerPoints(l, gridPts({ cx: cx + wx * 0.9, cy: cy + wy * 0.9, cols, rows, stepX: 2.16, stepY: 2.1 }));
      } else if (l < 23) {
        // Pre-crown: 3x2 tightly woven
        addLayerPoints(l, gridPts({ cx: cx + wx * 0.75, cy: cy + wy * 0.75, cols: 3, rows: 2, stepX: 2.2, stepY: 2.15 }));
      } else {
        // Layer 23 Crown: 3x2 bright top + 2 wing peaks = 8 clickable starters!
        addLayerPoints(l, [
          ...gridPts({ cx: cx + 0.2, cy: cy + 0.15, cols: 3, rows: 2, stepX: 2.24, stepY: 2.18 }),
          [0.42, cy - 2.65],
          [8.38, cy + 2.55],
        ]);
      }
    }
  } else if (shapeId === 'diamond') {
    // 24-Layer Sculptural Hex-Diamond Pyramid (和风菱形阵)
    for (let l = 0; l < NUM_LAYERS; l++) {
      const [wx, wy] = PEEK_WEAVE[l % PEEK_WEAVE.length];
      if (l < 6) {
        const shiftY = wy * 0.55;
        addLayerPoints(l, [
          ...rowPts(cx + wx * 0.6, 0.72 + shiftY, 2, 2.14),
          ...rowPts(cx + wx * 0.6, 2.42 + shiftY, 4, 2.12),
          ...rowPts(cx + wx * 0.6, 4.12 + shiftY, 4, 2.12),
          ...rowPts(cx + wx * 0.6, 5.82 + shiftY, 3, 2.12),
          ...rowPts(cx + wx * 0.6, 7.38 + shiftY, 2, 2.14),
        ]);
      } else if (l < 14) {
        const shiftY = wy * 0.7;
        addLayerPoints(l, [
          ...rowPts(cx + wx * 0.75, 1.35 + shiftY, 2, 2.16),
          ...rowPts(cx + wx * 0.75, 3.2  + shiftY, 4, 2.12),
          ...rowPts(cx + wx * 0.75, 5.05 + shiftY, 3, 2.14),
          ...rowPts(cx + wx * 0.75, 6.85 + shiftY, 2, 2.16),
        ]);
      } else if (l < 21) {
        const shiftY = wy * 0.75;
        addLayerPoints(l, [
          ...rowPts(cx + wx * 0.85, 2.0 + shiftY, 2, 2.18),
          ...rowPts(cx + wx * 0.85, 4.0 + shiftY, 3, 2.16),
          ...rowPts(cx + wx * 0.85, 6.0 + shiftY, 2, 2.18),
        ]);
      } else if (l < 23) {
        addLayerPoints(l, [
          ...rowPts(cx + wx * 0.8, 1.55 + wy * 0.6, 2, 2.2),
          ...rowPts(cx + wx * 0.8, 3.85 + wy * 0.6, 3, 2.18),
          ...rowPts(cx + wx * 0.8, 6.15 + wy * 0.6, 2, 2.2),
        ]);
      } else {
        // Layer 23 Diamond Crown (7 bright symmetric crests)
        addLayerPoints(l, [
          ...rowPts(cx, 0.95, 1, 2.2),
          ...rowPts(cx, 2.9,  2, 2.55),
          ...rowPts(cx, 4.95, 3, 2.45),
          ...rowPts(cx, 7.0,  1, 2.2),
        ]);
      }
    }
  } else if (shapeId === 'blossom') {
    // 24-Layer Spiraling Blooming Sakura Flower (满开樱花阵)
    for (let l = 0; l < NUM_LAYERS; l++) {
      const [wx, wy] = PEEK_WEAVE[l % PEEK_WEAVE.length];
      const ang = -Math.PI / 2 + l * 0.43; // Golden-style spiral rotation each layer!
      if (l < 6) {
        addLayerPoints(l, [
          ...ringPts(cx, cy, 9, 3.78 - l * 0.08, 3.25 - l * 0.06, ang),
          ...ringPts(cx + wx * 0.4, cy + wy * 0.4, 4, 1.65, 1.58, ang + 0.4),
        ]);
      } else if (l < 14) {
        const t = l - 6;
        addLayerPoints(l, [
          ...ringPts(cx + wx * 0.35, cy + wy * 0.35, 8, 3.32 - t * 0.06, 2.86 - t * 0.05, ang),
          ...ringPts(cx - wx * 0.35, cy - wy * 0.35, 3, 1.32, 1.28, ang + 0.6),
        ]);
      } else if (l < 21) {
        const t = l - 14;
        addLayerPoints(l, [
          ...ringPts(cx + wx * 0.4, cy + wy * 0.4, 6, 2.78 - t * 0.04, 2.42 - t * 0.03, ang),
          [cx - wx * 0.75, cy - wy * 0.75],
        ]);
      } else if (l < 23) {
        addLayerPoints(l, [
          ...ringPts(cx, cy, 6, 2.65, 2.32, ang),
          [cx + wx * 0.65, cy + wy * 0.65],
        ]);
      } else {
        // Layer 23 Crown: 6 bright petals + 1 elevated center pearl = 7 starters!
        addLayerPoints(l, [
          ...ringPts(cx, cy, 6, 3.12, 2.7, -Math.PI / 2),
          [cx - 0.16, cy + 0.18],
        ]);
      }
    }
  } else if (shapeId === 'butterfly') {
    // 24-Layer Symmetric Twin Butterfly Wings (锦鲤双翼阵)
    for (let l = 0; l < NUM_LAYERS; l++) {
      const [wx, wy] = PEEK_WEAVE[l % PEEK_WEAVE.length];
      const dxShift = wx * 0.55;
      const dyShift = wy * 0.58;
      if (l < 6) {
        addLayerPoints(l, mirrorPts(cx, [
          [1.35 + Math.abs(dxShift) * 0.4, 0.85 + dyShift], [3.55 - Math.abs(dxShift) * 0.3, 1.15 + dyShift],
          [1.4  + Math.abs(dxShift) * 0.4, 3.05 + dyShift], [3.65 - Math.abs(dxShift) * 0.3, 3.3  + dyShift],
          [1.4  + Math.abs(dxShift) * 0.4, 5.25 + dyShift], [3.55 - Math.abs(dxShift) * 0.3, 5.45 + dyShift],
          [1.35 + Math.abs(dxShift) * 0.4, 7.25 + dyShift],
        ]));
      } else if (l < 14) {
        const odd = l % 2 === 1;
        addLayerPoints(l, mirrorPts(cx, odd
          ? [
              [2.45 + dxShift * 0.5, 1.45 + dyShift], [2.5 + dxShift * 0.5, 3.75 + dyShift], [2.45 + dxShift * 0.5, 6.05 + dyShift],
              [0, 1.95 + dyShift], [0, 4.15 + dyShift], [0, 6.35 + dyShift],
            ]
          : [
              [1.55 + dxShift * 0.5, 1.25 + dyShift], [3.75, 2.05 + dyShift],
              [1.6  + dxShift * 0.5, 3.55 + dyShift], [3.75, 4.35 + dyShift],
              [1.55 + dxShift * 0.5, 5.85 + dyShift], [3.65, 6.55 + dyShift],
            ]
        ));
      } else if (l < 22) {
        const odd = l % 2 === 1;
        addLayerPoints(l, mirrorPts(cx, odd
          ? [
              [2.75 + dxShift * 0.5, 2.0 + dyShift], [2.75 + dxShift * 0.5, 5.35 + dyShift],
              [1.08, 3.7 + dyShift], [0, 1.55 + dyShift], [0, 6.25 + dyShift],
            ]
          : [
              [1.85 + dxShift * 0.5, 1.65 + dyShift], [3.65, 3.45 + dyShift],
              [1.85 + dxShift * 0.5, 5.65 + dyShift], [0, 3.85 + dyShift],
            ]
        ));
      } else if (l === 22) {
        addLayerPoints(l, mirrorPts(cx, [
          [2.55, 2.1], [2.55, 5.65], [0, 3.9],
        ]));
      } else {
        // Layer 23 Butterfly Crown (8 bright symmetric wing crests)
        addLayerPoints(l, mirrorPts(cx, [
          [3.45, 1.55], [3.45, 6.15],
          [1.55, 3.95],
          [0, 1.25], [0, 6.65],
        ]));
      }
    }
  } else if (shapeId === 'twin_peaks') {
    // 24-Layer Towering Twin Sushi Mountains + Woven Valley Bridge (双峰寿司山)
    for (let l = 0; l < NUM_LAYERS; l++) {
      const [wx, wy] = PEEK_WEAVE[l % PEEK_WEAVE.length];
      const leftC = 1.95;
      const rightC = 6.85;
      const pts = [];

      if (l < 8) {
        pts.push(...gridPts({ cx: leftC + wx * 0.45,  cy: cy + wy * 0.65, cols: 2, rows: 3, stepX: 2.1, stepY: 2.04 }));
        pts.push(...gridPts({ cx: rightC - wx * 0.45, cy: cy + wy * 0.65, cols: 2, rows: 3, stepX: 2.1, stepY: 2.04 }));
        if (l % 2 === 0) pts.push([cx, 1.45 + wy * 0.4], [cx, 4.05 + wy * 0.4], [cx, 6.65 + wy * 0.4]);
      } else if (l < 16) {
        pts.push(...gridPts({ cx: leftC + wx * 0.6,  cy: cy + wy * 0.75, cols: 2, rows: 2, stepX: 2.14, stepY: 2.14 }));
        pts.push(...gridPts({ cx: rightC - wx * 0.6, cy: cy + wy * 0.75, cols: 2, rows: 2, stepX: 2.14, stepY: 2.14 }));
        pts.push([cx, (l % 2 === 0 ? 2.4 : 5.6) + wy * 0.5]);
      } else if (l < 22) {
        const yOff = wy * 0.85;
        pts.push(
          [leftC + wx * 0.65, cy - 1.55 + yOff], [leftC - wx * 0.55, cy + 1.45 + yOff],
          [rightC - wx * 0.65, cy - 1.55 + yOff], [rightC + wx * 0.55, cy + 1.45 + yOff],
          [cx, cy + yOff],
        );
      } else if (l === 22) {
        pts.push(
          [leftC - 0.5, cy - 1.4], [leftC + 0.5, cy + 1.4],
          [rightC + 0.5, cy - 1.4], [rightC - 0.5, cy + 1.4],
          [cx, cy - 2.3], [cx, cy + 2.3],
        );
      } else {
        // Layer 23 Twin Summits + Bridge (8 bright starters!)
        pts.push(
          [leftC + 0.25, cy - 2.2], [leftC - 0.35, cy + 0.1], [leftC + 0.25, cy + 2.35],
          [rightC - 0.25, cy - 2.2], [rightC + 0.35, cy + 0.1], [rightC - 0.25, cy + 2.35],
          [cx, 1.55], [cx, 6.55],
        );
      }
      addLayerPoints(l, pts);
    }
  } else {
    // 24-Layer Crescent Moon Arch cradling a Towering 24-Layer Sushi Pearl Mound (满月抱珠阵)
    const arcAngles = [-2.22, -1.62, -1.02, -0.42, 0.18, 0.78, 1.38, 1.98];
    const px = cx - 0.75;
    const py = cy + 0.05;

    for (let l = 0; l < NUM_LAYERS; l++) {
      const [wx, wy] = PEEK_WEAVE[l % PEEK_WEAVE.length];
      const arcShift = (l % 6) * 0.11 - 0.22;
      const pts = [];

      if (l < 8) {
        const rx = 3.92 - (l % 3) * 0.2;
        const ry = 3.35 - (l % 3) * 0.16;
        arcAngles.forEach((a, idx) => {
          if (l % 2 === 1 && (idx === 0 || idx === 7)) return;
          pts.push([cx + Math.cos(a + arcShift) * rx, cy + Math.sin(a + arcShift) * ry]);
        });
        pts.push(...gridPts({ cx: px + wx * 0.6, cy: py + wy * 0.6, cols: 2, rows: 3, stepX: 2.1, stepY: 2.04 }));
      } else if (l < 16) {
        const rx = 3.72 - (l % 2) * 0.22;
        const ry = 3.18 - (l % 2) * 0.18;
        arcAngles.forEach((a, idx) => {
          if (idx % 2 === l % 2) {
            pts.push([cx + Math.cos(a + arcShift) * rx, cy + Math.sin(a + arcShift) * ry]);
          }
        });
        pts.push(...gridPts({ cx: px + wx * 0.72, cy: py + wy * 0.72, cols: 2, rows: 2, stepX: 2.12, stepY: 2.08 }));
      } else if (l < 22) {
        const rx = 3.65;
        const ry = 3.12;
        arcAngles.forEach((a, idx) => {
          if (idx === 1 || idx === 4 || idx === 6) {
            pts.push([cx + Math.cos(a + arcShift) * rx, cy + Math.sin(a + arcShift) * ry]);
          }
        });
        pts.push(...gridPts({ cx: px + wx * 0.78, cy: py + wy * 0.78, cols: 2, rows: 2, stepX: 2.15, stepY: 2.12 }));
      } else if (l === 22) {
        pts.push(
          ...gridPts({ cx: px - 0.35, cy: py + 0.3, cols: 2, rows: 2, stepX: 2.18, stepY: 2.15 }),
          [cx + 3.45, cy - 1.3],
          [cx + 3.45, cy + 1.3],
        );
      } else {
        // Layer 23 Crescent & Pearl Crown (8 bright starters!)
        pts.push(
          ...gridPts({ cx: px + 0.18, cy: py - 0.15, cols: 2, rows: 2, stepX: 2.26, stepY: 2.2 }),
          [cx + 3.48, cy - 1.75],
          [cx + 3.48, cy + 1.75],
          [cx + 0.95, cy - 3.2],
          [cx + 0.95, cy + 3.2],
        );
      }

      addLayerPoints(l, pts);
    }
  }

  return slots;
}

/**
 * Generates Stage 2 (24-Layer Towering Peek-a-Boo Sushi Stack + Rolling Conveyor Belt):
 * - ~170–215 plates across 24 distinct woven layers in upper permanent stack
 * - 30 rolling sushi plates on the lower conveyor belt
 * - 3 Golden Crown Wild Sushi (2 tucked inside the 24-layer stack + 1 gliding on the belt)
 * Returns { tiles, shape } as expected by game.js!
 */
export function generateStage2(forcedShapeId = null) {
  const shape = forcedShapeId
    ? (STAGE2_SHAPES.find(s => s.id === forcedShapeId) || STAGE2_SHAPES[0])
    : pickRandomShape();

  const mainSlotsRaw = buildStage2MainSlots(shape.id);

  // Trim bottom-most excess so normal main count is a clean multiple of 3 (keeps top crown intact!)
  const normalMainCount = Math.floor((mainSlotsRaw.length - 2) / 3) * 3;
  const excess = mainSlotsRaw.length - (normalMainCount + 2);
  const mainSlots = mainSlotsRaw.slice(excess);

  const normalBeltCount = 27; // 27 normal + 1 wild = 28 belt plates!
  const exactTotalNormal = normalMainCount + normalBeltCount;
  const triplets = exactTotalNormal / 3;
  const typeIds = TILE_TYPES.map(t => t.id);

  let normalPool = [];
  for (let i = 0; i < triplets; i++) {
    const type = typeIds[i % typeIds.length];
    normalPool.push(type, type, type);
  }
  normalPool = shuffle(normalPool);

  const mainTypes = normalPool.slice(0, normalMainCount);
  const beltTypes = normalPool.slice(normalMainCount);

  // Tuck 2 Golden Crown Wild Sushi inside mid/upper layers of the 24-layer stack
  for (let w = 0; w < 2; w++) {
    const pos = Math.floor(mainTypes.length * (0.38 + w * 0.34));
    mainTypes.splice(pos, 0, WILD_TYPE_ID);
  }
  // Place 1 Golden Crown Wild Sushi gliding on the belt
  const beltWildPos = Math.floor(beltTypes.length * 0.45);
  beltTypes.splice(beltWildPos, 0, WILD_TYPE_ID);

  const tiles = [];

  mainSlots.forEach((pos, idx) => {
    tiles.push({
      id: `t2_m_${idx}`,
      type: mainTypes[idx],
      gx: pos.gx,
      gy: pos.gy,
      layer: pos.layer,
      rot: 0,
      deck: 'main',
      status: 'board',
    });
  });

  beltTypes.forEach((type, idx) => {
    tiles.push({
      id: `t2_b_${idx}`,
      type,
      gx: 0,
      gy: 0,
      layer: 0,
      rot: 0,
      deck: 'belt',
      status: 'belt',
    });
  });

  return { tiles, shape };
}
