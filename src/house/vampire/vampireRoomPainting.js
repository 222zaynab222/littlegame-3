import {r, W, canvasWithSeed, purpleWallpaper, RED_PAPER, panelling, floorBoards, redRug, sideDoor, frame, candelabra, cobweb, GOLD, GOLD_DARK, GOLD_DEEP} from '../paint.js';

export const MIRROR = {x: 108, y: 84, w: 40, h: 108};
export const CANDELABRA_X = 214;
export const COFFIN = {x: 330, y: 214};
export const GOBLET_X = 448;
export const GOTHIC = {x: 520, y: 58, w: 72, h: 150};
export const BEAM_Y = 52;
export let FLAMES = [];

// The vampire's bedroom, painted once: red damask, black panelling, a gothic window,
// an empty mirror and a coffin on a dais.
export function paintVampireRoom(){
  const {c, g, R} = canvasWithSeed(6660);
  r(g, 0, 0, W, 48, '#0e0608');
  for (let x = 0; x < W; x += 64) { r(g, x + 20, 0, 24, 48, '#160a0e'); for (let k = 0; k < 24; k++) r(g, x + 20 + k, 44 - Math.abs(12 - k), 1, 1, '#2a0e16'); }
  r(g, 0, BEAM_Y - 6, W, 6, '#1a0a0e'); r(g, 0, BEAM_Y - 6, W, 1, '#3a1420');
  purpleWallpaper(g, R, 0, BEAM_Y, W, 148, RED_PAPER);
  panelling(g, R, 0, 200, W, 64, 64);
  for (let y = 200; y < 264; y++) r(g, 0, y, W, 1, 'rgba(10,0,4,.35)');
  sideDoor(g, 10, 110, 54, '#1a0a10');
  // gothic window: pointed arch, huge moon, red curtains
  const G = GOTHIC, cx = G.x + G.w / 2;
  for (let y = G.y; y < G.y + G.h; y++) { const t = Math.min(1, (y - G.y) / 34), hw = Math.round(G.w / 2 * Math.sqrt(t)); r(g, cx - hw - 4, y, hw * 2 + 8, 1, '#0a0406'); r(g, cx - hw, y, hw * 2, 1, y < G.y + 80 ? '#2a1a30' : '#20182a'); }
  for (let y = -22; y <= 22; y++) for (let x = -22; x <= 22; x++) if (x * x + y * y <= 484) r(g, cx + x, G.y + 70 + y, 1, 1, x * x + y * y > 400 ? '#d8c8a0' : ((x + y) % 7 ? '#f0e4c0' : '#d8ccaa'));
  r(g, cx - 1, G.y, 2, G.h, '#0a0406'); r(g, G.x, G.y + 96, G.w, 2, '#0a0406');
  for (const [x0, dir] of [[G.x - 18, 1], [G.x + G.w + 4, -1]]) { r(g, x0, G.y - 8, 14, G.h + 30, '#6a0a1a'); for (let k = 0; k < 14; k += 4) { r(g, x0 + k, G.y - 8, 1, G.h + 30, '#4a0612'); r(g, x0 + k + 2, G.y - 8, 1, G.h + 30, '#8a1424'); } r(g, x0 - 1, G.y + 110, 16, 3, GOLD_DARK); }
  r(g, G.x - 22, G.y - 12, G.w + 44, 4, GOLD_DARK); r(g, G.x - 22, G.y - 12, G.w + 44, 1, GOLD);
  // the empty mirror (its glass is drawn live)
  frame(g, MIRROR.x, MIRROR.y, MIRROR.w, MIRROR.h);
  r(g, MIRROR.x + 10, MIRROR.y - 10, 20, 6, GOLD_DARK); r(g, MIRROR.x + 16, MIRROR.y - 14, 8, 4, GOLD);
  // candelabra
  FLAMES = candelabra(g, CANDELABRA_X, 264);
  // dais + open coffin
  const C = COFFIN;
  r(g, C.x - 70, 246, 140, 18, '#2a0e14'); r(g, C.x - 70, 246, 140, 2, '#4a1a22'); r(g, C.x - 60, 238, 120, 10, '#341018'); r(g, C.x - 60, 238, 120, 1, '#5a1e28');
  const hex = (x0, y0, w, h, col) => { for (let y = 0; y < h; y++) { const t = y < h * .3 ? y / (h * .3) : 1 - (y - h * .3) / (h * .7) * .45; const hw = Math.round(w / 2 * Math.min(1, .55 + t * .45)); r(g, x0 - hw, y0 + y, hw * 2, 1, col); } };
  hex(C.x + 44, 120, 46, 112, '#2a160e'); hex(C.x + 44, 124, 38, 104, '#3a2014');                 // the lid, leaning
  for (let k = 0; k < 4; k++) r(g, C.x + 42, 136 + k * 24, 4, 4, GOLD_DARK);
  hex(C.x - 6, 150, 70, 90, '#1e0e0a'); hex(C.x - 6, 156, 58, 80, '#7a0a1a'); hex(C.x - 6, 162, 48, 66, '#9a1426');   // open coffin, red velvet
  r(g, C.x - 20, 160, 28, 10, '#b81a30');                                                       // pillow
  // small table with the goblet
  r(g, GOBLET_X - 18, 226, 36, 4, '#2a1410'); r(g, GOBLET_X - 2, 230, 4, 30, '#1a0a08'); r(g, GOBLET_X - 10, 260, 20, 4, '#1a0a08');
  r(g, GOBLET_X - 4, 212, 8, 7, '#c8c8d8'); r(g, GOBLET_X - 3, 213, 6, 4, '#8a0010'); r(g, GOBLET_X - 1, 219, 2, 5, '#c8c8d8'); r(g, GOBLET_X - 4, 224, 8, 2, '#c8c8d8');
  floorBoards(g, R, 264);
  for (let y = 264; y < 360; y++) r(g, 0, y, W, 1, 'rgba(20,0,6,.25)');
  redRug(g, R, 230, 290, 440, 340);
  cobweb(g, 0, BEAM_Y, 1); cobweb(g, W - 1, BEAM_Y, -1);
  return c;
}
