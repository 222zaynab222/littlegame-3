import {offscreen} from '../../engine/sprites.js';
import {mulberry} from '../../scenes/hallwayRoom.js';

export const T = 16;                  // tile size in pixels
const CELLS_X = 19, CELLS_Y = 10;     // maze cells; tiles = cells * 2 + 1 (walls between)
export const OX = 8, OY = 20;         // where the maze is drawn on the 640×360 screen
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// The maze: generated once per game (recursive backtracker + a few loops), painted once
// on an offscreen canvas, and able to build flow fields (BFS distance to a tile) that the
// ghosts follow (Reynolds' Flow Field Following / Path Following on the grid).
export class MazeMap{
  constructor(seed){
    this.w = CELLS_X * 2 + 1; this.h = CELLS_Y * 2 + 1;
    this.solid = new Uint8Array(this.w * this.h).fill(1);
    this.rnd = mulberry(seed);
    this.carve();
    this.fields = new Map();
    this.canvas = this.paint();
  }

  carve(){
    const R = this.rnd, seen = new Uint8Array(CELLS_X * CELLS_Y), stack = [[0, 0]];
    seen[0] = 1; this.open(1, 1);
    while (stack.length) {
      const [cx, cy] = stack[stack.length - 1];
      const options = DIRS.filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx < CELLS_X && ny < CELLS_Y && !seen[ny * CELLS_X + nx]; });
      if (!options.length) { stack.pop(); continue; }
      const [dx, dy] = options[Math.floor(R() * options.length)], nx = cx + dx, ny = cy + dy;
      seen[ny * CELLS_X + nx] = 1;
      this.open(cx * 2 + 1 + dx, cy * 2 + 1 + dy); this.open(nx * 2 + 1, ny * 2 + 1);
      stack.push([nx, ny]);
    }
    // knock down some walls so there are loops to escape the ghosts
    for (let i = 0; i < 26; i++) {
      const x = 1 + Math.floor(R() * (this.w - 2)), y = 1 + Math.floor(R() * (this.h - 2));
      if ((x + y) % 2 === 1 && this.isSolid(x, y) && ((!this.isSolid(x - 1, y) && !this.isSolid(x + 1, y)) || (!this.isSolid(x, y - 1) && !this.isSolid(x, y + 1)))) this.open(x, y);
    }
  }

  open(tx, ty){ this.solid[ty * this.w + tx] = 0; }
  isSolid(tx, ty){ return tx < 0 || ty < 0 || tx >= this.w || ty >= this.h || this.solid[ty * this.w + tx] === 1; }
  tileX(x){ return Math.floor((x - OX) / T); }
  tileY(y){ return Math.floor((y - OY) / T); }
  centerX(tx){ return OX + tx * T + T / 2; }
  centerY(ty){ return OY + ty * T + T / 2; }
  wallAt(x, y){ return this.isSolid(this.tileX(x), this.tileY(y)); }

  // open tiles that are maze cells (odd coordinates)
  cells(){ const out = []; for (let y = 1; y < this.h; y += 2) for (let x = 1; x < this.w; x += 2) out.push([x, y]); return out; }
  deadEnds(){ return this.cells().filter(([x, y]) => DIRS.filter(([dx, dy]) => !this.isSolid(x + dx, y + dy)).length === 1); }

  // BFS distance (in tiles) from every open tile to (tx, ty); cached per target
  field(tx, ty){
    const key = ty * this.w + tx;
    let f = this.fields.get(key);
    if (f) return f;
    f = new Int16Array(this.w * this.h).fill(-1);
    const queue = new Int16Array(this.w * this.h * 2); let head = 0, tail = 0;
    f[key] = 0; queue[tail++] = tx; queue[tail++] = ty;
    while (head < tail) {
      const x = queue[head++], y = queue[head++], d = f[y * this.w + x];
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (this.isSolid(nx, ny) || f[ny * this.w + nx] !== -1) continue;
        f[ny * this.w + nx] = d + 1; queue[tail++] = nx; queue[tail++] = ny;
      }
    }
    if (this.fields.size > 64) this.fields.clear();
    this.fields.set(key, f);
    return f;
  }

  // the neighbouring tile that is one step closer to the field's target
  next(f, tx, ty){
    let bx = tx, by = ty, bd = f[ty * this.w + tx];
    if (bd < 0) return null;
    for (const [dx, dy] of DIRS) {
      const nx = tx + dx, ny = ty + dy;
      if (this.isSolid(nx, ny)) continue;
      const d = f[ny * this.w + nx];
      if (d >= 0 && d < bd) { bd = d; bx = nx; by = ny; }
    }
    return {x: bx, y: by};
  }

  // can light travel straight between two points? (samples every 4 px)
  sight(x0, y0, x1, y1){
    const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.sqrt(dx * dx + dy * dy) / 4);
    for (let i = 1; i < n; i++) if (this.wallAt(x0 + dx * i / n, y0 + dy * i / n)) return false;
    return true;
  }

  // keep a circle out of the walls (positional correction, like edges() in p5)
  resolve(v, r){
    const tx = this.tileX(v.x), ty = this.tileY(v.y);
    for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) {
      if (!this.isSolid(x, y)) continue;
      const left = OX + x * T, top = OY + y * T;
      const nx = Math.max(left, Math.min(v.x, left + T)), ny = Math.max(top, Math.min(v.y, top + T));
      const dx = v.x - nx, dy = v.y - ny, d2 = dx * dx + dy * dy;
      if (d2 >= r * r) continue;
      const d = Math.sqrt(d2) || .001, push = r - d;
      v.x += dx / d * push; v.y += dy / d * push;
      if (Math.abs(dx) > Math.abs(dy)) v.vx *= .3; else v.vy *= .3;
    }
  }

  paint(){
    const c = offscreen(640, 360), g = c.getContext('2d'), R = mulberry(77);
    g.fillStyle = '#0c0810'; g.fillRect(0, 0, 640, 360);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const px = OX + x * T, py = OY + y * T;
      if (this.isSolid(x, y)) {
        g.fillStyle = '#3a2a44'; g.fillRect(px, py, T, T);
        g.fillStyle = '#4c3858';
        for (let r = 0; r < 4; r++) { const off = r % 2 ? 4 : 0; for (let b = -1; b < 3; b++) g.fillRect(px + off + b * 8, py + r * 4, 7, 3); }
        if (!this.isSolid(x, y + 1)) { g.fillStyle = '#22172a'; g.fillRect(px, py + T - 3, T, 3); }
      } else {
        const v = 30 + Math.floor(R() * 8);
        g.fillStyle = `rgb(${v},${v - 6},${v - 2})`; g.fillRect(px, py, T, T);
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(px, py, T, 1); g.fillRect(px, py, 1, T);
        if (R() < .08) { g.fillStyle = '#5a4a3a'; g.fillRect(px + 4 + Math.floor(R() * 8), py + 4 + Math.floor(R() * 8), 2, 1); }
      }
    }
    return c;
  }
}
