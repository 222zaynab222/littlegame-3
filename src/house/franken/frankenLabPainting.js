import {r, W, H, canvasWithSeed, sideDoor, cobweb, GOLD} from '../paint.js';

export const COILS = [120, 330];
export const TABLE = {x: 196, w: 104, y: 228};
export const PANEL = {x: 384, y: 132, w: 52, h: 84};
export const SHELF = {x: 448, w: 70, y: 110};
export const TEA = {x: 574, y: 236};

// Frankenstein's laboratory (and bedroom), painted once: stone, pipes, coils, an operating
// table, a lever panel, brains in jars and a tiny doll tea party.
export function paintFrankenLab(){
  const {c, g, R} = canvasWithSeed(1818);
  r(g, 0, 0, W, 44, '#101014');
  // pipes along the ceiling
  for (const [y, col] of [[18, '#5a4a3a'], [30, '#4a4a52']]) { r(g, 0, y, W, 6, col); r(g, 0, y, W, 1, 'rgba(255,255,255,.15)'); for (let x = 40; x < W; x += 120) r(g, x, y - 2, 8, 10, '#6a6a72'); }
  // stone block walls
  for (let y = 44, row = 0; y < 264; y += 14, row++) for (let x = -(row % 2) * 14; x < W; x += 28) { const v = 50 + Math.floor(R() * 16); r(g, x, y, 27, 13, `rgb(${v},${v},${v + 6})`); r(g, x, y, 27, 1, `rgb(${v + 12},${v + 12},${v + 18})`); r(g, x, y + 13, 28, 1, '#1e1e24'); }
  for (let i = 0; i < 10; i++) { let x = R() * W, y = 50 + R() * 200; for (let k = 0; k < 16; k++) { r(g, x, y, 1, 1, '#24242a'); x += Math.round(R() * 2 - 1); y++; } }
  sideDoor(g, 10, 110, 54, '#3a3a42');
  // chains hanging
  for (const x of [250, 520]) for (let y = 44; y < 110; y += 4) r(g, x + (y % 8 ? 0 : 1), y, 2, 3, '#7a7a84');
  // tesla coils (the sparks are drawn live)
  for (const x of COILS) {
    r(g, x - 12, 248, 24, 16, '#3a3a42'); r(g, x - 4, 140, 8, 108, '#6a4a2a');
    for (let y = 150; y < 246; y += 4) r(g, x - 6, y, 12, 2, '#b87333');
    for (let yy = -9; yy <= 9; yy++) for (let xx = -14; xx <= 14; xx++) if ((xx / 14) ** 2 + (yy / 9) ** 2 <= 1) r(g, x + xx, 132 + yy, 1, 1, (xx / 14) ** 2 + (yy / 9) ** 2 > .7 ? '#9a9aa4' : '#c8c8d0');
  }
  // operating table with a shape under a sheet
  const T = TABLE;
  r(g, T.x, T.y, T.w, 6, '#8a8a94'); r(g, T.x, T.y, T.w, 1, '#b8b8c0'); r(g, T.x + 8, T.y + 6, 5, 30, '#5a5a62'); r(g, T.x + T.w - 13, T.y + 6, 5, 30, '#5a5a62');
  r(g, T.x + 4, T.y - 3, 4, 3, '#4a4a52'); r(g, T.x + T.w - 8, T.y - 3, 4, 3, '#4a4a52');
  // lever panel
  const P = PANEL;
  r(g, P.x, P.y, P.w, P.h, '#2a2a30'); r(g, P.x, P.y, P.w, 2, '#5a5a62'); for (const [dx, dy] of [[4, 4], [P.w - 8, 4], [4, P.h - 8], [P.w - 8, P.h - 8]]) r(g, P.x + dx, P.y + dy, 3, 3, '#8a8a94');
  for (const dx of [14, 38]) for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) if (xx * xx + yy * yy <= 49) r(g, P.x + dx + xx, P.y + 20 + yy, 1, 1, xx * xx + yy * yy > 36 ? '#8a8a94' : '#e8e4c8');
  r(g, P.x + 10, P.y + 44, 32, 6, '#1a1a1e'); r(g, P.x + 18, P.y + 36, 16, 3, '#5a5a62');
  r(g, P.x + 12, P.y + 60, 6, 4, '#d03030'); r(g, P.x + 24, P.y + 60, 6, 4, '#30c040'); r(g, P.x + 36, P.y + 60, 6, 4, '#d0c030');
  // shelf of brains in jars
  const S = SHELF;
  r(g, S.x, S.y, S.w, 4, '#4a3a2a'); r(g, S.x, S.y + 50, S.w, 4, '#4a3a2a');
  for (let i = 0; i < 3; i++) for (const yy of [S.y - 24, S.y + 26]) {
    const x = S.x + 6 + i * 22; r(g, x, yy, 16, 24, 'rgba(150,210,190,.3)'); r(g, x - 1, yy - 3, 18, 3, '#5a5a62');
    r(g, x + 3, yy + 8, 10, 9, '#d898a8'); r(g, x + 5, yy + 9, 1, 7, '#b87888'); r(g, x + 9, yy + 9, 1, 7, '#b87888'); r(g, x + 1, yy + 1, 1, 20, 'rgba(255,255,255,.3)');
  }
  // the doll tea party: a tiny table and four chairs (the dolls are drawn live)
  r(g, TEA.x - 16, TEA.y, 32, 3, '#e8d8e0'); r(g, TEA.x - 2, TEA.y + 3, 4, 22, '#a88898'); r(g, TEA.x - 8, 262, 16, 2, '#a88898');
  r(g, TEA.x - 6, TEA.y - 5, 6, 5, '#f0f0f8'); r(g, TEA.x + 2, TEA.y - 3, 4, 3, '#f0f0f8'); r(g, TEA.x + 6, TEA.y - 4, 2, 1, '#f0f0f8');
  for (const dx of [-30, -14, 14, 30]) { r(g, TEA.x + dx - 5, TEA.y + 8, 10, 3, '#c8a8b8'); r(g, TEA.x + dx - 5, TEA.y - 8, 2, 16, '#c8a8b8'); r(g, TEA.x + dx - 4, TEA.y + 11, 2, 15, '#a88898'); r(g, TEA.x + dx + 3, TEA.y + 11, 2, 15, '#a88898'); }
  // floor: metal plates
  for (let y = 264; y < H; y += 24) for (let x = 0; x < W; x += 48) { r(g, x, y, 47, 23, '#34343a'); r(g, x, y, 47, 1, '#4a4a52'); for (const [dx, dy] of [[3, 3], [42, 3], [3, 18], [42, 18]]) r(g, x + dx, y + dy, 2, 2, '#5a5a62'); }
  for (let y = 0; y < 6; y++) for (let x = (y % 2); x < W; x += 2) if (R() < 1 - y / 6) r(g, x, 264 + y, 1, 1, '#101014');
  r(g, 180, 300, 60, 20, 'rgba(90,0,0,.25)');      // a stain on the floor
  cobweb(g, 0, 44, 1); cobweb(g, W - 1, 44, -1);
  return c;
}
