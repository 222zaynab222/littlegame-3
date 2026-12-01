import {r, W, H, canvasWithSeed, purpleWallpaper, panelling, floorBoards, redRug, cobweb, GOLD, GOLD_DARK, GOLD_DEEP} from '../paint.js';

// Layout of the upper floor (shared with upperLanding.js)
export const DOORS = {witch: 170, vampire: 330, franken: 490};
export const DOOR_W = 60, DOOR_TOP = 112;
export const SCONCE_XS = [96, 250, 410, 566];
export const BUCKET_X = 600;
export const STAIRWELL = {x: 0, y: 282, w: 74};

// The upper floor corridor, painted once: the three monsters' doors, each in its owner's style.
export function paintLanding(){
  const {c, g, R} = canvasWithSeed(9090);
  r(g, 0, 0, W, 40, '#120c16');
  for (let x = 20; x < W; x += 80) { r(g, x, 0, 14, 40, '#1b111b'); r(g, x, 0, 2, 40, '#24172a'); }
  r(g, 0, 40, W, 4, '#4a2c1c'); r(g, 0, 44, W, 2, '#2a180f');
  for (let i = 0; i < 260; i++) { const a = R() * 6.28, d = R() * 14; r(g, BUCKET_X + Math.cos(a) * d * 1.6, 20 + Math.sin(a) * d, 1, 1, '#24181c'); }   // the leak's stain
  purpleWallpaper(g, R, 0, 46, W, 154);
  panelling(g, R, 0, 200, W, 64, 64);
  floorBoards(g, R, 264);
  redRug(g, R, 96, 292, 630, 340);

  // stairwell going down (left), with its railing
  const S = STAIRWELL;
  r(g, S.x, S.y, S.w, H - S.y, '#0a0608');
  for (let i = 0; i < 7; i++) { const y = S.y + 6 + i * 11; r(g, S.x, y, S.w - i * 4, 4, '#3b2418'); r(g, S.x, y, S.w - i * 4, 1, '#5c3826'); r(g, S.x + 12, y, 30 - i * 2, 4, '#7a1824'); }
  r(g, S.x, S.y - 18, S.w + 4, 4, '#4a2c1c'); r(g, S.x, S.y - 18, S.w + 4, 1, '#6a4028');
  for (let x = S.x + 2; x < S.x + S.w + 2; x += 9) r(g, x, S.y - 14, 3, 14, '#3b2418');
  r(g, S.x + S.w, S.y - 26, 8, 30, '#3b2418'); r(g, S.x + S.w - 1, S.y - 30, 10, 5, GOLD_DARK);

  door(g, R, 'witch'); door(g, R, 'vampire'); door(g, R, 'franken');

  // sconces (the candles are drawn live)
  for (const x of SCONCE_XS) { r(g, x - 4, 128, 8, 14, GOLD_DARK); r(g, x - 9, 124, 18, 3, GOLD_DARK); r(g, x - 8, 124, 16, 1, GOLD); r(g, x - 3, 106, 7, 18, '#e8dcc0'); r(g, x + 2, 106, 2, 18, '#cfc2a4'); }
  // the bucket under the leak
  r(g, BUCKET_X - 11, 250, 22, 16, '#5a5a62'); r(g, BUCKET_X - 12, 248, 24, 3, '#7a7a84'); r(g, BUCKET_X - 9, 251, 18, 3, '#3a6aa0');
  r(g, BUCKET_X - 10, 256, 20, 1, '#4a4a52'); r(g, BUCKET_X - 13, 238, 2, 12, '#3a3a40'); r(g, BUCKET_X + 11, 238, 2, 12, '#3a3a40'); r(g, BUCKET_X - 11, 236, 22, 2, '#3a3a40');
  cobweb(g, 0, 46, 1); cobweb(g, W - 1, 46, -1);
  return c;
}

function door(g, R, who){
  const cx = DOORS[who], x = cx - DOOR_W / 2, y = DOOR_TOP, h = 264 - y, w = DOOR_W;
  r(g, x - 6, y - 8, w + 12, h + 8, '#1e120c'); r(g, x - 8, 262, w + 16, 4, '#3b2418');
  if (who === 'witch') {
    // round-topped green door, herb wreath, crossed brooms
    for (let yy = y; yy < 264; yy++) { const t = yy < y + 20 ? Math.sqrt(1 - ((y + 20 - yy) / 20) ** 2) : 1, hw = Math.round(w / 2 * t); r(g, cx - hw, yy, hw * 2, 1, '#2a4a2e'); }
    for (let xx = x + 6; xx < x + w - 4; xx += 8) r(g, xx, y + 14, 1, h - 16, '#1e3822');
    for (let a = 0; a < 28; a++) { const ang = a / 28 * 6.28; r(g, cx + Math.cos(ang) * 12 - 1, y + 46 + Math.sin(ang) * 12 - 1, 3, 3, a % 3 ? '#4a7a3a' : '#a04a6a'); }
    r(g, cx - 18, y + 92, 36, 2, '#8a6a3a'); r(g, cx - 18, y + 100, 36, 2, '#8a6a3a');
    for (let i = 0; i < 8; i++) { r(g, cx + 14 + i, y + 88 + i, 2, 2, '#c8a050'); r(g, cx - 16 - i, y + 88 + i, 2, 2, '#c8a050'); }
    r(g, cx + 18, y + 80, 4, 4, GOLD);
  } else if (who === 'vampire') {
    // gothic pointed arch, black lacquer, red velvet, bat knocker
    for (let yy = y - 6; yy < 264; yy++) { const t = yy < y + 24 ? (yy - (y - 6)) / 30 : 1, hw = Math.round(w / 2 * Math.min(1, t)); r(g, cx - hw, yy, hw * 2, 1, '#140810'); }
    r(g, x + 8, y + 28, w - 16, 52, '#6a0a1a'); r(g, x + 8, y + 88, w - 16, 60, '#6a0a1a');
    r(g, x + 10, y + 30, w - 20, 48, '#7a1424'); r(g, x + 10, y + 90, w - 20, 56, '#7a1424');
    r(g, cx - 7, y + 62, 14, 4, GOLD); r(g, cx - 12, y + 59, 5, 3, GOLD); r(g, cx + 7, y + 59, 5, 3, GOLD); r(g, cx - 2, y + 66, 4, 6, GOLD_DARK);
    for (let i = 0; i < 60; i++) r(g, x + R() * w, y + 20 + R() * (h - 20), 1, 1, '#200c14');
  } else {
    // riveted iron door, porthole, lightning sign
    r(g, x, y, w, h, '#4a4a52'); r(g, x, y, w, 2, '#6a6a72');
    for (let yy = y + 8; yy < 260; yy += 30) { r(g, x, yy, w, 2, '#33333a'); for (let xx = x + 4; xx < x + w; xx += 8) r(g, xx, yy + 4, 2, 2, '#7a7a84'); }
    for (let yy = -9; yy <= 9; yy++) for (let xx = -9; xx <= 9; xx++) { const d = xx * xx + yy * yy; if (d <= 81) r(g, cx + xx, y + 40 + yy, 1, 1, d > 56 ? '#8a8a92' : '#1a2a22'); }
    r(g, cx - 14, y + 70, 28, 14, '#d8c030'); r(g, cx - 13, y + 71, 26, 12, '#1a1a1a');
    for (const [dx, dy] of [[2, 0], [0, 3], [3, 4], [1, 7], [4, 8]]) r(g, cx - 2 + dx, y + 72 + dy, 3, 2, '#ffe040');
    r(g, x + w - 12, y + 120, 6, 12, '#2a2a30'); r(g, x + w - 11, y + 124, 10, 3, '#9a9aa4');
  }
  // name plate
  r(g, cx - 18, y - 22, 36, 10, GOLD_DEEP); r(g, cx - 17, y - 21, 34, 8, '#1d1622');
}

// plate texts, drawn live with the text helper
export const PLATES = {witch: 'WITCH', vampire: 'VAMPIRE', franken: 'LAB'};
