import {r, mulberry} from '../scenes/hallwayRoom.js';
import {offscreen} from '../engine/sprites.js';

// Pixel painting helpers shared by the rooms of the house, in the same style and palette as
// the hallway (scenes/hallwayRoom.js). Each room paints its background ONCE on an offscreen
// canvas (docs/P5JS_BEST_PRACTICES.md §2.5) with a seeded random, so it looks the same every visit.
export {r};
export const W = 640, H = 360;
export const GOLD = '#c9a24a', GOLD_DARK = '#8a6a2a', GOLD_DEEP = '#5c4518';

export function canvasWithSeed(seed){
  const c = offscreen(W, H);
  return {c, g: c.getContext('2d'), R: mulberry(seed)};
}

// damask wallpaper with stripes (purple by default, the mood of the first reference picture)
export const PURPLE_PAPER = {base: '#3a1f4a', stripe: '#42244f', stripeHi: '#4b2a5a', motif: '#5a3570', motif2: '#4e2d62', speck: ['#341b42', '#43254f']};
export const RED_PAPER = {base: '#3a0e16', stripe: '#46121c', stripeHi: '#521622', motif: '#6a1a28', motif2: '#5a1622', speck: ['#300a12', '#48121c']};
export function purpleWallpaper(g, R, x0, y0, w, h, p = PURPLE_PAPER){
  r(g, x0, y0, w, h, p.base);
  for (let x = x0; x < x0 + w; x += 24) { r(g, x + 10, y0, 4, h, p.stripe); r(g, x + 10, y0, 1, h, p.stripeHi); }
  for (let y = y0 + 8, row = 0; y < y0 + h - 6; y += 18, row++)
    for (let x = x0 + (row % 2) * 12 + 4; x < x0 + w - 4; x += 24) {
      r(g, x + 2, y, 1, 1, p.motif); r(g, x + 1, y + 1, 3, 1, p.motif); r(g, x, y + 2, 5, 1, p.motif2); r(g, x + 1, y + 3, 3, 1, p.motif); r(g, x + 2, y + 4, 1, 2, p.motif2);
    }
  for (let i = 0; i < w * h / 60; i++) r(g, x0 + R() * w, y0 + R() * h, 1, 1, R() < .5 ? p.speck[0] : p.speck[1]);
}

// a plain wooden door on the left wall of a bedroom (the way back to the corridor)
export function sideDoor(g, x = 10, y = 110, w = 54, color = '#4a2a1a'){
  r(g, x - 5, y - 6, w + 10, 264 - y + 6, '#1e120c'); r(g, x, y, w, 264 - y, color);
  for (const [py, ph] of [[y + 10, 54], [y + 74, 70]]) { r(g, x + 7, py, w - 14, ph, 'rgba(0,0,0,.18)'); r(g, x + 7, py, w - 14, 1, 'rgba(0,0,0,.3)'); r(g, x + 7, py + ph - 1, w - 14, 1, 'rgba(255,255,255,.08)'); }
  r(g, x + w - 10, y + 72, 4, 4, GOLD);
}

// dark wood panelling with sunken panels
export function panelling(g, R, x0, y0, w, h, step = 48){
  r(g, x0, y0, w, h, '#33201a');
  for (let i = 0; i < w * h / 80; i++) r(g, x0 + R() * w, y0 + R() * h, 1, 2 + R() * 6, '#2e1c16');
  for (let x = x0 + 4; x + step - 8 <= x0 + w; x += step) {
    r(g, x, y0 + 6, step - 8, h - 12, '#2a1913'); r(g, x + 3, y0 + 9, step - 14, h - 18, '#36221b');
    r(g, x + 3, y0 + 9, step - 14, 1, '#45291f'); r(g, x + 3, y0 + 9, 1, h - 18, '#45291f');
    r(g, x + 3, y0 + h - 10, step - 14, 1, '#1f120d'); r(g, x + step - 12, y0 + 9, 1, h - 18, '#1f120d');
  }
  r(g, x0, y0, w, 2, '#5c3826'); r(g, x0, y0 + 2, w, 2, '#4a2c1c');
}

export function goldTrim(g, x, y, w){ r(g, x, y, w, 3, GOLD_DARK); r(g, x, y, w, 1, GOLD); r(g, x, y + 3, w, 1, GOLD_DEEP); }

// floorboards + baseboard shadow, like the hallway
export function floorBoards(g, R, y0 = 264){
  const cols = ['#3a2317', '#3d2519', '#372115'];
  for (let y = y0, i = 0; y < H; y += 12, i++) {
    r(g, 0, y, W, 12, cols[i % 3]); r(g, 0, y, W, 1, '#26160e');
    for (let x = (i * 37) % 96; x < W; x += 96) { r(g, x, y, 1, 12, '#26160e'); r(g, x + 1, y + 1, 1, 11, '#45291c'); }
    for (let k = 0; k < 26; k++) r(g, R() * W, y + 2 + R() * 9, 4 + R() * 14, 1, '#33200f');
  }
  for (let y = 0; y < 6; y++) for (let x = (y % 2); x < W; x += 2) if (R() < 1 - y / 6) r(g, x, y0 + y, 1, 1, '#1d110b');
}

// big red rug with a gold border and diamonds
export function redRug(g, R, x0, y0, x1, y1){
  r(g, x0, y0, x1 - x0, y1 - y0, '#4d1520'); r(g, x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6, '#6a1c28');
  for (const k of [5, 9]) { r(g, x0 + k, y0 + k, x1 - x0 - 2 * k, 1, GOLD_DARK); r(g, x0 + k, y1 - k - 1, x1 - x0 - 2 * k, 1, GOLD_DARK); r(g, x0 + k, y0 + k, 1, y1 - y0 - 2 * k, GOLD_DARK); r(g, x1 - k - 1, y0 + k, 1, y1 - y0 - 2 * k, GOLD_DARK); }
  const cy = (y0 + y1) / 2;
  for (let x = x0 + 30; x < x1 - 20; x += 40)
    for (let k = 0; k < 10; k++) { r(g, x - k, cy - 10 + k, 1, 1, '#8a3a2a'); r(g, x + k, cy - 10 + k, 1, 1, '#8a3a2a'); r(g, x - k, cy + 10 - k, 1, 1, '#8a3a2a'); r(g, x + k, cy + 10 - k, 1, 1, '#8a3a2a'); }
  for (let i = 0; i < (x1 - x0) * (y1 - y0) / 12; i++) r(g, x0 + 10 + R() * (x1 - x0 - 20), y0 + 10 + R() * (y1 - y0 - 20), 1, 1, R() < .5 ? '#5e1a26' : '#742230');
  for (let x = x0 + 1; x < x1; x += 4) { r(g, x, y0 - 3, 1, 3, '#7a5a3a'); r(g, x, y1, 1, 3, '#7a5a3a'); }
}

// cream marble column with gold capital and base
export function column(g, x, y0, y1, w = 22){
  r(g, x, y0, w, y1 - y0, '#d8ccb0'); r(g, x, y0, 3, y1 - y0, '#efe6d0'); r(g, x + w - 4, y0, 4, y1 - y0, '#a8987a');
  for (let k = 6; k < w - 4; k += 5) r(g, x + k, y0, 1, y1 - y0, '#c4b694');
  r(g, x - 4, y0 - 10, w + 8, 10, GOLD_DARK); r(g, x - 4, y0 - 10, w + 8, 2, GOLD); r(g, x - 2, y0 - 4, w + 4, 2, GOLD_DEEP);
  r(g, x - 4, y1, w + 8, 8, GOLD_DARK); r(g, x - 4, y1, w + 8, 2, GOLD); r(g, x - 6, y1 + 8, w + 12, 4, '#a8987a');
}

// purple drapes hanging in swags along the top
export function drapes(g, y0, w = W){
  r(g, 0, y0, w, 6, '#2a1240');
  for (let x = 0; x < w; x += 64) for (let k = 0; k < 32; k++) {
    const sag = Math.round(Math.sin(k / 32 * Math.PI) * 12);
    r(g, x + k * 2, y0 + 4, 2, 6 + sag, '#3d1a5c'); r(g, x + k * 2, y0 + 8 + sag, 2, 2, '#2a1240');
  }
  for (let x = 0; x <= w; x += 64) { r(g, x - 4, y0, 8, 34, '#4a2270'); r(g, x - 4, y0, 2, 34, '#5e2e88'); r(g, x - 2, y0 + 30, 4, 6, GOLD); }
  r(g, 0, y0 + 4, w, 1, GOLD_DARK);
}

// gold picture frame (the picture itself is painted by the caller)
export function frame(g, x, y, w, h){
  r(g, x - 3, y - 3, w + 6, h + 6, GOLD_DEEP); r(g, x - 2, y - 2, w + 4, h + 4, GOLD_DARK);
  r(g, x - 2, y - 2, w + 4, 1, GOLD); r(g, x - 2, y - 2, 1, h + 4, GOLD);
  r(g, x, y, w, h, '#1d1622');
  for (const [ox, oy] of [[x - 3, y - 3], [x + w - 1, y - 3], [x - 3, y + h - 1], [x + w - 1, y + h - 1]]) r(g, ox, oy, 4, 4, GOLD);
}

// standing candelabra with three candles; returns the flame positions for the lights
export function candelabra(g, x, yBase){
  r(g, x - 8, yBase - 4, 16, 4, '#24150e'); r(g, x - 1, yBase - 50, 3, 46, '#3a2a20'); r(g, x - 1, yBase - 50, 1, 46, '#5a4030');
  r(g, x - 14, yBase - 52, 30, 3, GOLD_DARK); r(g, x - 14, yBase - 52, 30, 1, GOLD);
  const flames = [];
  for (const dx of [-12, 0, 12]) { const h = dx ? 10 : 14; r(g, x + dx - 1, yBase - 52 - h, 4, h, '#e8dcc0'); r(g, x + dx + 2, yBase - 52 - h, 1, h, '#cfc2a4'); flames.push({x: x + dx + 1, y: yBase - 54 - h}); }
  return flames;
}

export function cobweb(g, x0, y0, dir){
  const c = '#4a4552';
  for (let i = 0; i < 30; i++) { r(g, x0 + dir * i, y0, 1, 1, c); r(g, x0, y0 + i, 1, 1, c); r(g, x0 + dir * i, y0 + i, 1, 1, c); r(g, x0 + dir * Math.round(i * .5), y0 + i, 1, 1, c); }
  for (let k = 8; k <= 28; k += 7) for (let i = 0; i <= k; i++) r(g, x0 + dir * i, y0 + k - i, 1, 1, c);
}

// a candle flame (drawn every frame on top of the darkness so it stays bright)
export function flame(ctx, x, y, t, i = 0){
  const f = Math.round(Math.sin(t * 12 + i * 3) * 1.2 + Math.random() * .8);
  r(ctx, x - 2, y - 7 + f, 5, 7 - f, '#ff8a2c'); r(ctx, x - 1, y - 10 + f, 3, 6, '#ffb347');
  r(ctx, x, y - 12 + f, 1, 4, '#ffe28a'); r(ctx, x, y - 4, 1, 3, '#fff6d0');
}
