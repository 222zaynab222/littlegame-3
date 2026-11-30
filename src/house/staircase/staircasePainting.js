import {r, W, canvasWithSeed, purpleWallpaper, panelling, goldTrim, floorBoards, redRug, column, drapes, frame, candelabra, cobweb, GOLD, GOLD_DARK, GOLD_DEEP} from '../paint.js';

// Layout of the Grand Staircase (shared with grandStaircase.js for spots and lights)
export const BALCONY_Y = 118;
export const STEPS = 17, STEP_RISE = 8, STEP_SHIFT = 7, STEP_W = 84;
export const PORTRAIT = {x: 292, y: 134, w: 56, h: 50};
export const KITCHEN_DOOR = {x: 298, y: 198, w: 44, h: 66};
export const WINDOWS = [170, 470];
export const CLOCK_X = 196, COAT_X = 444;
export let CANDELABRA_FLAMES = [];

// The grand staircase hall: painted once. Original drawing, in the mood of the reference pictures:
// purple wallpaper + gold + marble columns, two flights of stairs with a red carpet up to a balcony.
export function paintStaircase(){
  const {c, g, R} = canvasWithSeed(4711);
  // ceiling with coffers and a rosette for the chandelier
  r(g, 0, 0, W, 44, '#1a1210');
  for (let x = 8; x < W; x += 72) { r(g, x, 6, 60, 26, '#22170f'); r(g, x + 3, 9, 54, 20, '#2a1c12'); r(g, x + 3, 9, 54, 1, '#3a2818'); }
  for (let y = -10; y <= 10; y++) for (let x = -14; x <= 14; x++) if ((x / 14) ** 2 + (y / 10) ** 2 <= 1) r(g, 320 + x, 18 + y, 1, 1, (x + y) % 3 ? '#3a2818' : '#4a3420');
  r(g, 318, 26, 4, 10, GOLD_DARK);

  // upper wall behind the balcony: wallpaper, two moonlit arched windows, the dark doorway upstairs
  purpleWallpaper(g, R, 0, 44, W, BALCONY_Y - 44);
  for (const wx of WINDOWS) {
    for (let y = 58; y < 112; y++) { const t = y < 72 ? Math.sqrt(1 - ((72 - y) / 14) ** 2) : 1, hw = Math.round(16 * t); r(g, wx - hw - 3, y, hw * 2 + 6, 1, '#1e120c'); r(g, wx - hw, y, hw * 2, 1, y < 86 ? '#1a2440' : '#202c4a'); }
    r(g, wx - 1, 58, 2, 54, '#1e120c'); r(g, wx - 16, 84, 32, 2, '#1e120c');
    for (let i = 0; i < 6; i++) r(g, wx - 12 + R() * 24, 64 + R() * 18, 1, 1, '#9aa8c0');
    r(g, wx - 20, 110, 40, 4, '#3b2418');
  }
  for (let y = 60; y < BALCONY_Y; y++) { const t = y < 76 ? Math.sqrt(Math.max(0, 1 - ((76 - y) / 16) ** 2)) : 1, hw = Math.round(22 * t); r(g, 320 - hw - 4, y, hw * 2 + 8, 1, GOLD_DEEP); r(g, 320 - hw, y, hw * 2, 1, '#06040a'); }

  // side walls (lower), columns
  purpleWallpaper(g, R, 0, BALCONY_Y, W, 82);
  panelling(g, R, 0, 200, W, 64, 64);
  column(g, 6, 64, 250); column(g, W - 28, 64, 250);
  drapes(g, 38);

  // balcony floor + balustrade
  r(g, 120, BALCONY_Y, 400, 10, '#3b2418'); goldTrim(g, 120, BALCONY_Y, 400); r(g, 120, BALCONY_Y + 10, 400, 3, '#1e120c');
  r(g, 120, 96, 400, 4, '#4a2c1c'); r(g, 120, 96, 400, 1, '#6a4028');
  for (let x = 124; x < 520; x += 9) { r(g, x, 100, 3, 18, '#3b2418'); r(g, x, 100, 1, 18, '#5c3826'); r(g, x - 1, 106, 5, 3, '#4a2c1c'); }

  // central wall under the balcony: panelling, the master's portrait, the kitchen door
  panelling(g, R, 236, BALCONY_Y + 13, 168, 264 - BALCONY_Y - 13, 56);
  const P = PORTRAIT; frame(g, P.x, P.y, P.w, P.h);
  for (let i = 0; i < 90; i++) r(g, P.x + R() * P.w, P.y + R() * P.h, 1, 1, '#221a28');
  for (let y = -13; y <= 13; y++) for (let x = -10; x <= 10; x++) if ((x / 10) ** 2 + (y / 13) ** 2 <= 1) r(g, 320 + x, 156 + y, 1, 1, y < -6 ? '#0d0a10' : '#b8b4a0');
  r(g, 312, 163, 16, 2, '#6a6a6a'); r(g, 304, 172, 32, 12, '#0d0a10'); r(g, 316, 172, 8, 6, '#e8e0d0');
  r(g, 308, P.y + P.h + 4, 24, 5, GOLD_DARK); r(g, 309, P.y + P.h + 5, 22, 1, GOLD_DEEP);
  const D = KITCHEN_DOOR;
  r(g, D.x - 5, D.y - 6, D.w + 10, D.h + 6, '#1e120c'); r(g, D.x - 5, D.y - 6, D.w + 10, 2, GOLD_DARK);
  r(g, D.x, D.y, D.w, D.h, '#4a2a1a');
  for (const lx of [D.x + 3, D.x + D.w / 2 + 2]) for (const [py, ph] of [[D.y + 5, 24], [D.y + 34, 28]]) { r(g, lx, py, D.w / 2 - 5, ph, '#3e2214'); r(g, lx, py, D.w / 2 - 5, 1, '#2a160c'); r(g, lx, py + ph - 1, D.w / 2 - 5, 1, '#5a3622'); }
  r(g, D.x + D.w / 2 - 1, D.y, 2, D.h, '#2a160c'); r(g, D.x + D.w / 2 - 6, D.y + 34, 3, 3, GOLD); r(g, D.x + D.w / 2 + 3, D.y + 34, 3, 3, GOLD);

  // the two flights of stairs (lower steps drawn last, they are in front)
  for (const side of [-1, 1]) {
    const sx = i => side < 0 ? 26 + i * STEP_SHIFT : W - 26 - i * STEP_SHIFT - STEP_W;
    for (let i = STEPS - 1; i >= 0; i--) {
      const x = sx(i), y = 264 - (i + 1) * STEP_RISE;
      r(g, x, y + STEP_RISE, STEP_W, 264 - y - STEP_RISE, '#24150e');                  // the mass of the staircase
      r(g, x, y, STEP_W, STEP_RISE, '#3b2418'); r(g, x, y, STEP_W, 2, '#5c3826');     // tread + riser
      r(g, x + 18, y, STEP_W - 36, STEP_RISE, '#7a1824'); r(g, x + 18, y, STEP_W - 36, 2, '#9a2230');   // red carpet
      r(g, x + 20, y + STEP_RISE - 2, STEP_W - 40, 1, GOLD_DARK);                       // carpet rod
      r(g, x + 18, y, 1, STEP_RISE, GOLD_DEEP); r(g, x + STEP_W - 19, y, 1, STEP_RISE, GOLD_DEEP);
    }
    // outer balustrade: posts on each step and a handrail
    for (let i = 0; i < STEPS; i++) { const x = sx(i) + (side < 0 ? 2 : STEP_W - 5), y = 264 - (i + 1) * STEP_RISE; r(g, x, y - 18, 3, 18, '#3b2418'); r(g, x, y - 18, 1, 18, '#5c3826'); }
    for (let i = 0; i < STEPS * STEP_SHIFT; i++) { const x = (side < 0 ? 28 + i : W - 28 - i), y = 264 - 8 - 18 - Math.round(i * STEP_RISE / STEP_SHIFT); r(g, x, y - 1, 2, 3, '#4a2c1c'); r(g, x, y - 1, 1, 1, '#6a4028'); }
    const nx = side < 0 ? 24 : W - 32; r(g, nx, 220, 8, 44, '#3b2418'); r(g, nx, 220, 2, 44, '#5c3826'); r(g, nx - 1, 214, 10, 6, GOLD_DARK); r(g, nx + 1, 210, 6, 4, GOLD);
  }

  // grandfather clock (left) and coat stand (right), in front of the stairs
  const cx = CLOCK_X;
  r(g, cx - 12, 186, 24, 78, '#3a2014'); r(g, cx - 12, 186, 3, 78, '#4e2c1c'); r(g, cx - 14, 180, 28, 8, '#2a160c'); r(g, cx - 10, 176, 20, 4, GOLD_DARK);
  for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 64) r(g, cx + x, 198 + y, 1, 1, x * x + y * y > 49 ? GOLD : '#e8e0c8');
  r(g, cx, 192, 1, 7, '#1a1010'); r(g, cx - 4, 196, 5, 1, '#1a1010');   // stopped at 11:58
  r(g, cx - 6, 212, 12, 40, '#1e100a'); r(g, cx - 1, 214, 2, 26, GOLD_DARK); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 16) r(g, cx + x, 242 + y, 1, 1, GOLD);
  const kx = COAT_X;
  r(g, kx - 1, 192, 3, 70, '#3a2014'); r(g, kx - 10, 260, 22, 4, '#2a160c'); r(g, kx - 8, 194, 18, 2, '#3a2014');
  r(g, kx - 9, 196, 18, 50, '#14101a'); r(g, kx - 11, 200, 4, 34, '#14101a'); r(g, kx + 7, 200, 4, 34, '#14101a'); r(g, kx - 3, 196, 6, 10, '#2a2030');
  r(g, kx - 6, 186, 12, 6, '#14101a'); r(g, kx - 9, 191, 18, 2, '#14101a');                      // top hat

  // candelabras on each side of the kitchen door
  CANDELABRA_FLAMES = [...candelabra(g, 262, 264), ...candelabra(g, 378, 264)];
  // floor
  floorBoards(g, R, 264);
  redRug(g, R, 150, 288, 490, 344);
  cobweb(g, 30, 46, 1); cobweb(g, W - 31, 46, -1);
  return c;
}
