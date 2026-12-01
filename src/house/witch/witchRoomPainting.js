import {r, W, canvasWithSeed, floorBoards, sideDoor, cobweb, GOLD, GOLD_DARK} from '../paint.js';

export const SHELF = {x: 104, w: 100, ys: [92, 132]};
export const EMBERS_X = 236, BED = {x: 262, w: 144}, BALL = {x: 446, y: 214}, HERBS_X = 528, PERCH = {x: 590, y: 150};
export const WINDOW = {x: 150, y: 52};   // round window (centre), above the shelf
// potion bottles on the shelf: [x, shelf, colour rgb]
export const POTIONS = [[110, 0, '120,255,120'], [126, 0, '200,90,255'], [146, 0, '255,90,120'], [166, 0, '90,200,255'], [186, 0, '255,220,90'],
                        [112, 1, '255,140,60'], [134, 1, '120,255,200'], [154, 1, '180,120,255'], [176, 1, '255,90,200'], [192, 1, '140,255,90']];

// The witch's bedroom, painted once: green planks, a canopy bed, herbs, a broom and a perch.
export function paintWitchRoom(){
  const {c, g, R} = canvasWithSeed(1313);
  // sloping attic-like ceiling with beams
  r(g, 0, 0, W, 46, '#141a14');
  for (let x = -20; x < W; x += 70) for (let k = 0; k < 46; k++) r(g, x + k * .6, k, 10, 1, '#202a1e');
  r(g, 0, 44, W, 4, '#3a2a18');
  // walls: vertical green planks
  for (let x = 0; x < W; x += 14) { const v = R(); r(g, x, 48, 13, 216, v < .5 ? '#1e2a20' : '#223024'); r(g, x + 13, 48, 1, 216, '#141c16'); for (let k = 0; k < 4; k++) r(g, x + 2 + R() * 9, 50 + R() * 210, 1, 4 + R() * 8, '#1a241c'); }
  r(g, 0, 200, W, 3, '#3a2a18'); r(g, 0, 203, W, 61, '#1a2218');
  // round window with the moon
  for (let y = -26; y <= 26; y++) for (let x = -26; x <= 26; x++) { const d = x * x + y * y; if (d <= 676) r(g, WINDOW.x + x, WINDOW.y + 6 + y, 1, 1, d > 529 ? '#3a2a18' : '#182238'); }
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 81) r(g, WINDOW.x + 8 + x, WINDOW.y + y, 1, 1, '#e8e4c0');
  r(g, WINDOW.x - 1, WINDOW.y - 18, 2, 48, '#3a2a18'); r(g, WINDOW.x - 24, WINDOW.y + 5, 48, 2, '#3a2a18');
  sideDoor(g, 10, 110, 54, '#2a4a2e');
  // potion shelves
  for (const y of SHELF.ys) { r(g, SHELF.x, y, SHELF.w, 4, '#5a3a22'); r(g, SHELF.x, y, SHELF.w, 1, '#7a5232'); }
  // stool with the ember jar
  r(g, EMBERS_X - 12, 236, 24, 4, '#5a3a22'); r(g, EMBERS_X - 10, 240, 3, 24, '#3a2414'); r(g, EMBERS_X + 7, 240, 3, 24, '#3a2414');
  // canopy bed
  const B = BED;
  r(g, B.x, 120, 6, 144, '#3a2414'); r(g, B.x + B.w - 6, 120, 6, 144, '#3a2414'); r(g, B.x - 4, 116, B.w + 8, 8, '#4a2c18');
  for (let i = 0; i < 4; i++) { r(g, B.x + 6 + i * 4, 124, 3, 100 - i * 18, i % 2 ? '#1e4a2a' : '#2a5a34'); r(g, B.x + B.w - 9 - i * 4, 124, 3, 100 - i * 18, i % 2 ? '#1e4a2a' : '#2a5a34'); }
  r(g, B.x + 6, 200, B.w - 12, 34, '#5a3a22'); r(g, B.x + 6, 196, B.w - 12, 10, '#2a5a34');
  for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) r(g, B.x + 10 + x * 16, 206 + y * 9, 15, 8, ['#4a6a3a', '#6a3a5a', '#3a5a6a', '#6a5a2a'][(x + y) % 4]);
  r(g, B.x + 14, 186, 40, 12, '#e8e0c8'); r(g, B.x + 14, 186, 40, 2, '#fff8e8');
  for (let y = 0; y < 14; y++) r(g, B.x + 34 - Math.floor(y * .8), 172 + y, Math.max(2, Math.floor(y * 1.6)), 1, '#1a2a1a');   // her hat on the pillow
  r(g, B.x + 18, 185, 32, 3, '#1a2a1a'); r(g, B.x + 26, 183, 16, 2, '#4a7a3a');
  r(g, B.x + 6, 234, B.w - 12, 30, '#3a2414');
  // round table for the crystal ball
  r(g, BALL.x - 20, BALL.y + 12, 40, 4, '#5a3a22'); r(g, BALL.x - 2, BALL.y + 16, 4, 34, '#3a2414'); r(g, BALL.x - 10, 260, 20, 4, '#3a2414');
  r(g, BALL.x - 8, BALL.y + 8, 16, 4, GOLD_DARK); r(g, BALL.x - 6, BALL.y + 8, 12, 1, GOLD);
  // herb rack with garlic, hanging from a pole
  r(g, HERBS_X - 30, 60, 60, 3, '#5a3a22');
  for (let i = 0; i < 6; i++) { const x = HERBS_X - 26 + i * 10; r(g, x, 63, 1, 8, '#3a3020'); for (let k = 0; k < 7; k++) r(g, x - 3 + R() * 6, 71 + k * 2, 2, 2, i === 3 ? '#e8e0c8' : (k % 2 ? '#4a6a2a' : '#6a3a5a')); }
  // broom leaning in the corner, owl perch
  for (let i = 0; i < 120; i++) r(g, 624 - i * .12, 140 + i, 2, 1, '#8a6a3a');
  for (let i = 0; i < 12; i++) r(g, 606 + i * 2 - 6, 256, 2, 8, '#c8a050');
  r(g, PERCH.x - 1, PERCH.y, 3, 114, '#3a2414'); r(g, PERCH.x - 14, PERCH.y, 28, 3, '#5a3a22'); r(g, PERCH.x - 10, 260, 20, 4, '#3a2414');
  floorBoards(g, R, 264);
  for (let y = -16; y <= 16; y++) for (let x = -90; x <= 90; x++) if ((x / 90) ** 2 + (y / 16) ** 2 <= 1) r(g, 330 + x, 320 + y, 1, 1, (x / 90) ** 2 + (y / 16) ** 2 > .8 ? '#4a2a5a' : '#3a2048');
  cobweb(g, 0, 48, 1); cobweb(g, W - 1, 48, -1);
  return c;
}
