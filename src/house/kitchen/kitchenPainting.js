import {r, W, H, canvasWithSeed, goldTrim, cobweb, GOLD, GOLD_DARK} from '../paint.js';

// Layout of the kitchen (shared with kitchen.js for spots and lights)
export const KDOOR = {x: 14, y: 96, w: 68, h: 168};
export const WINDOW = {x: 108, y: 70, w: 52, h: 74};
export const SHELF_X = 196, SHELF_W = 104, SHELF_Y = [104, 146];
export const TABLE = {x: 300, y: 250, w: 74};
export const HEARTH = {x: 398, y: 78, w: 128, open: {x: 416, y: 150, w: 92}};
export const CAULDRON = {x: 462, y: 226};
export const CUPBOARD = {x: 544, y: 106, w: 60, h: 158};
// jars on the shelves: [x, shelf index, contents]
export const JARS = [[204, 0, 'eyes'], [222, 0, 'green'], [240, 0, 'skull'], [262, 0, 'eyes'], [282, 0, 'red'], [208, 1, 'red'], [228, 1, 'eyes'], [250, 1, 'green'], [272, 1, 'eyes'], [290, 1, 'green']];

// The old kitchen of the mansion, painted once (original drawing).
export function paintKitchen(){
  const {c, g, R} = canvasWithSeed(2468);
  // ceiling and the beam with hanging things
  r(g, 0, 0, W, 40, '#140e0c');
  for (let x = 0; x < W; x += 60) r(g, x, 0, 10, 40, '#1c1410');
  r(g, 0, 38, W, 12, '#3a2414'); r(g, 0, 38, W, 2, '#5a3a22'); r(g, 0, 48, W, 2, '#241408');
  for (const [x, len] of [[196, 18], [226, 26], [254, 14]]) {           // copper pots
    r(g, x, 50, 1, len, '#2a2a2a'); r(g, x - 9, 50 + len, 18, 12, '#9a5a2a'); r(g, x - 9, 50 + len, 18, 2, '#c07a3a'); r(g, x + 9, 54 + len, 8, 2, '#6a3a1a');
  }
  for (let x = 290; x < 360; x += 14) { r(g, x, 50, 1, 8, '#3a3020'); for (let i = 0; i < 9; i++) r(g, x - 3 + R() * 6, 58 + i * 2, 2, 2, i % 2 ? '#4a6a2a' : '#3a5a22'); }   // herbs
  for (let x = 370; x < 392; x += 7) { r(g, x, 50, 1, 6, '#3a3020'); r(g, x - 3, 56, 6, 6, '#e8e0c8'); r(g, x - 1, 55, 2, 2, '#d0c8a8'); }   // garlic

  // tiled back wall
  r(g, 0, 50, W, 150, '#1c2424');
  for (let y = 50; y < 200; y += 10) for (let x = (y / 10 % 2) * 5; x < W; x += 10) {
    const v = R(); r(g, x + 1, y + 1, 9, 9, v < .5 ? '#2c3a38' : v < .85 ? '#304040' : '#263432'); r(g, x + 1, y + 1, 9, 1, '#38484a');
  }
  for (let i = 0; i < 8; i++) { let x = R() * W, y = 52 + R() * 140; for (let k = 0; k < 14; k++) { r(g, x, y, 1, 1, '#121818'); x += Math.round(R() * 2 - 1); y++; } }
  for (const [sx, sy] of [[180, 160], [370, 70], [600, 60]]) for (let i = 0; i < 300; i++) { const a = R() * 6.28, d = R() * 16; r(g, sx + Math.cos(a) * d * 1.6, sy + Math.sin(a) * d, 1, 1, '#1e2826'); }

  // counter and cabinets
  r(g, 0, 200, W, 64, '#3a2414');
  r(g, 0, 198, W, 6, '#6a4a2a'); r(g, 0, 198, W, 1, '#8a6a3a'); r(g, 0, 204, W, 2, '#241408');
  for (let x = 92; x < 390; x += 50) { r(g, x, 212, 44, 46, '#2e1c10'); r(g, x + 3, 215, 38, 40, '#40281a'); r(g, x + 3, 215, 38, 1, '#523420'); r(g, x + 38, 232, 2, 6, GOLD_DARK); }

  // door to the staircase (left)
  const D = KDOOR;
  r(g, D.x - 6, D.y - 6, D.w + 12, D.h + 6, '#1e120c'); r(g, D.x, D.y, D.w, D.h, '#4a2a1a');
  for (const [py, ph] of [[D.y + 10, 60], [D.y + 82, 74]]) { r(g, D.x + 8, py, D.w - 16, ph, '#3e2214'); r(g, D.x + 8, py, D.w - 16, 1, '#2a160c'); r(g, D.x + 8, py + ph - 1, D.w - 16, 1, '#5a3622'); }
  r(g, D.x + D.w - 12, D.y + 80, 4, 4, GOLD);

  // window with the storm outside
  const Wn = WINDOW;
  r(g, Wn.x - 5, Wn.y - 5, Wn.w + 10, Wn.h + 10, '#2a1a10'); r(g, Wn.x, Wn.y, Wn.w, Wn.h, '#141c2c');
  for (let i = 0; i < 40; i++) r(g, Wn.x + R() * Wn.w, Wn.y + R() * Wn.h, 1, 3 + R() * 4, '#2a3a54');
  for (let i = 0; i < 4; i++) r(g, Wn.x + 6 + i * 12, Wn.y + Wn.h - 14 - (i % 2) * 6, 3, 14 + (i % 2) * 6, '#0a0e16');   // dead hedge
  r(g, Wn.x + Wn.w / 2 - 1, Wn.y, 2, Wn.h, '#2a1a10'); r(g, Wn.x, Wn.y + Wn.h / 2 - 1, Wn.w, 2, '#2a1a10');
  r(g, Wn.x - 8, Wn.y + Wn.h + 4, Wn.w + 16, 5, '#4a2c1c');

  // shelves (jars are drawn live so the eyes can blink)
  for (const sy of SHELF_Y) { r(g, SHELF_X, sy, SHELF_W, 4, '#5a3a22'); r(g, SHELF_X, sy, SHELF_W, 1, '#7a5232'); r(g, SHELF_X + 6, sy + 4, 3, 6, '#3a2414'); r(g, SHELF_X + SHELF_W - 9, sy + 4, 3, 6, '#3a2414'); }

  // stone hearth
  const Hh = HEARTH;
  for (let y = Hh.y; y < 264; y += 8) for (let x = Hh.x + ((y / 8) % 2) * 8; x < Hh.x + Hh.w; x += 16) { const v = 70 + Math.floor(R() * 24); r(g, x, y, 15, 7, `rgb(${v},${v - 6},${v - 10})`); r(g, x, y, 15, 1, `rgb(${v + 14},${v + 8},${v + 2})`); }
  r(g, Hh.x - 8, 136, Hh.w + 16, 10, '#4a2c1c'); goldTrim(g, Hh.x - 8, 136, Hh.w + 16);
  const O = Hh.open;
  for (let y = O.y; y < 264; y++) { const t = y < O.y + 14 ? Math.sqrt(1 - ((O.y + 14 - y) / 14) ** 2) : 1, hw = Math.round(O.w / 2 * t); r(g, O.x + O.w / 2 - hw, y, hw * 2, 1, '#0a0606'); }
  r(g, O.x + 6, 254, O.w - 12, 6, '#2a1a12'); for (let i = 0; i < 5; i++) r(g, O.x + 14 + i * 14, 250, 12, 5, '#3a2416');   // logs
  r(g, CAULDRON.x - 1, O.y + 6, 2, CAULDRON.y - O.y - 22, '#2a2a2a');           // chain
  // on the mantel: candles, a skull
  r(g, Hh.x + 6, 124, 5, 12, '#e8dcc0'); r(g, Hh.x + Hh.w - 12, 120, 5, 16, '#e8dcc0');
  r(g, Hh.x + 56, 124, 14, 12, '#e8e0c8'); r(g, Hh.x + 59, 128, 3, 3, '#1a1010'); r(g, Hh.x + 65, 128, 3, 3, '#1a1010'); r(g, Hh.x + 58, 134, 10, 2, '#c8c0a8');

  // tall cupboard, door ajar
  const C = CUPBOARD;
  r(g, C.x - 4, C.y - 8, C.w + 8, 8, '#2a160c'); r(g, C.x, C.y, C.w, C.h, '#3e2414'); r(g, C.x, C.y, 3, C.h, '#5a3622');
  r(g, C.x + 5, C.y + 6, C.w / 2 - 7, C.h - 12, '#4a2c1a'); r(g, C.x + C.w / 2 + 4, C.y + 6, C.w / 2 - 9, C.h - 12, '#4a2c1a');
  r(g, C.x + C.w / 2 - 2, C.y + 4, 4, C.h - 8, '#050304');                       // the gap
  r(g, C.x + C.w / 2 - 7, C.y + 74, 3, 6, GOLD); r(g, C.x + C.w / 2 + 5, C.y + 74, 3, 6, GOLD);

  // stone floor
  for (let y = 264, row = 0; y < H; y += 16, row++) for (let x = -(row % 2) * 20; x < W; x += 40) {
    const v = 46 + Math.floor(R() * 14); r(g, x, y, 39, 15, `rgb(${v},${v - 4},${v - 8})`); r(g, x, y, 39, 1, `rgb(${v + 10},${v + 6},${v + 2})`); r(g, x, y + 15, 40, 1, '#1a1410');
    if (R() < .3) r(g, x + R() * 30, y + 4 + R() * 8, 6, 1, '#2a2420');
  }
  for (let y = 0; y < 6; y++) for (let x = (y % 2); x < W; x += 2) if (R() < 1 - y / 6) r(g, x, 264 + y, 1, 1, '#120c08');

  // the table (with its recipe and cleaver) at the back of the floor
  const T = TABLE;
  r(g, T.x, T.y, T.w, 6, '#6a4424'); r(g, T.x, T.y, T.w, 1, '#8a5a30'); r(g, T.x + 4, T.y + 6, 4, 40, '#4a2c16'); r(g, T.x + T.w - 8, T.y + 6, 4, 40, '#4a2c16');
  r(g, T.x + 10, T.y - 3, 16, 4, '#e8dcb8'); r(g, T.x + 12, T.y - 2, 12, 1, '#8a7a5a');                   // recipe
  r(g, T.x + 36, T.y - 2, 14, 3, '#b8b8c0'); r(g, T.x + 50, T.y - 1, 8, 2, '#4a2a1a');                    // cleaver
  r(g, T.x + 62, T.y - 12, 4, 12, '#e8dcc0');                                                            // candle
  cobweb(g, 0, 50, 1); cobweb(g, W - 1, 50, -1);
  return c;
}

// a jar on a shelf (eyes may blink)
export function drawJar(ctx, x, sy, kind, blink){
  const y = sy - 18;
  r(ctx, x - 1, y - 3, 12, 3, '#6a4a2a');
  r(ctx, x, y, 10, 18, 'rgba(150,180,170,.35)'); r(ctx, x, y, 1, 18, 'rgba(255,255,255,.35)');
  if (kind === 'eyes') {
    for (const [ex, ey] of [[3, 6], [7, 11], [3, 14]]) { r(ctx, x + ex - 2, y + ey - 2, 4, 4, blink ? '#9a7a6a' : '#f0ece0'); if (!blink) r(ctx, x + ex - 1, y + ey - 1, 2, 2, '#3a8a5a'); }
    r(ctx, x + 1, y + 2, 8, 15, 'rgba(180,200,120,.25)');
  } else if (kind === 'skull') { r(ctx, x + 2, y + 6, 6, 6, '#e8e0c8'); r(ctx, x + 3, y + 8, 1, 1, '#000'); r(ctx, x + 6, y + 8, 1, 1, '#000'); r(ctx, x + 3, y + 12, 4, 2, '#d0c8b0'); }
  else r(ctx, x + 1, y + 6, 8, 11, kind === 'red' ? 'rgba(170,30,40,.7)' : 'rgba(80,170,60,.6)');
}

