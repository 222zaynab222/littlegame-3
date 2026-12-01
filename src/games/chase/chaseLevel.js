import {mulberry} from '../../scenes/hallwayRoom.js';
import {offscreen} from '../../engine/sprites.js';

export const GROUND = 320;          // feet line of the floor
export const LEVEL_END = 7200;      // the attic trapdoor
const H = 360;

// The final chase level: a long corridor of the house generated from a seed — floor pieces with
// pits between them, crates to jump over (Frankenstein smashes them), shelves to jump on.
// It moves bodies with simple box collisions (x then y).
export class ChaseLevel{
  constructor(seed = 666){
    const R = mulberry(seed);
    this.ground = []; this.crates = []; this.shelves = [];
    let x = -400;
    while (x < LEVEL_END + 400) {
      const len = x < 400 ? 800 : 260 + R() * 360;
      this.ground.push({x0: x, x1: x + len});
      // crates on this piece of floor (never right at the edges)
      if (x > 300 && x < LEVEL_END - 200) for (let c = x + 70; c < x + len - 70; c += 160 + R() * 200) {
        const stack = R() < .25 ? 2 : 1;
        for (let k = 0; k < stack; k++) this.crates.push({x: c, y: GROUND - 24 * (k + 1), w: 24, h: 24, alive: true});
      }
      x += len;
      if (x < LEVEL_END - 300) {
        const gap = 46 + R() * 40;
        if (gap > 70 || R() < .3) this.shelves.push({x: x - 20 + R() * 10, y: GROUND - 62 - R() * 20, w: gap + 30});   // help over wide pits
        x += gap;
      }
    }
    this.bg = this.paintBackground();
    this.splinters = [];
  }

  // solid boxes near x (floor pieces + standing crates)
  solids(x){
    const out = [];
    for (const g of this.ground) if (g.x1 > x - 80 && g.x0 < x + 80) out.push({x: g.x0, y: GROUND, w: g.x1 - g.x0, h: 200});
    for (const c of this.crates) if (c.alive && c.x + c.w > x - 80 && c.x < x + 80) out.push(c);
    return out;
  }
  floorAt(x){ return this.ground.some(g => x >= g.x0 && x <= g.x1); }

  // move a body {x (centre), y (feet), w, h, vx, vy} and resolve collisions
  move(b){
    const prevY = b.y;
    b.x += b.vx;
    for (const s of this.solids(b.x)) {
      if (b.x + b.w / 2 > s.x && b.x - b.w / 2 < s.x + s.w && b.y > s.y + 1 && b.y - b.h < s.y + s.h) {
        b.x = b.vx > 0 ? s.x - b.w / 2 : s.x + s.w + b.w / 2; b.vx = 0;
      }
    }
    b.y += b.vy; b.onGround = false;
    for (const s of this.solids(b.x)) {
      if (b.x + b.w / 2 > s.x && b.x - b.w / 2 < s.x + s.w && b.y > s.y && b.y - b.h < s.y + s.h) {
        if (b.vy >= 0 && prevY <= s.y + 1) { b.y = s.y; b.vy = 0; b.onGround = true; }
        else if (b.vy < 0) { b.y = s.y + s.h + b.h; b.vy = 0; }
      }
    }
    for (const p of this.shelves) {                       // one-way shelves: land on them from above
      if (b.vy >= 0 && prevY <= p.y && b.y >= p.y && b.x > p.x && b.x < p.x + p.w) { b.y = p.y; b.vy = 0; b.onGround = true; }
    }
  }

  smash(c){
    c.alive = false;
    for (let k = 0; k < 8; k++) this.splinters.push({x: c.x + 12, y: c.y + 12, vx: (k - 4) * .6, vy: -2 - (k % 3), life: 50});
  }

  update(){ for (const s of this.splinters) { s.x += s.vx; s.y += s.vy; s.vy += .3; s.life--; } this.splinters = this.splinters.filter(s => s.life > 0); }

  paintBackground(){
    // one screen of the corridor, repeated with parallax: wallpaper, portraits, candles
    const c = offscreen(640, H), g = c.getContext('2d'), R = mulberry(13);
    g.fillStyle = '#2a1830'; g.fillRect(0, 0, 640, H);
    for (let x = 0; x < 640; x += 24) { g.fillStyle = '#321d3a'; g.fillRect(x + 10, 0, 5, 260); }
    g.fillStyle = '#1a0e14'; g.fillRect(0, 0, 640, 30); g.fillStyle = '#4a2c1c'; g.fillRect(0, 30, 640, 4);
    g.fillStyle = '#33201a'; g.fillRect(0, 230, 640, 90); g.fillStyle = '#5c3826'; g.fillRect(0, 228, 640, 3);
    for (const px of [80, 300, 520]) { g.fillStyle = '#8a6a2a'; g.fillRect(px - 26, 80, 52, 66); g.fillStyle = '#1d1622'; g.fillRect(px - 20, 86, 40, 54); g.fillStyle = '#0d0a10'; g.beginPath(); g.arc(px, 108, 10, 0, 7); g.fill(); g.fillRect(px - 14, 120, 28, 20); }
    for (const sx of [190, 410, 630]) { g.fillStyle = '#8a6a2a'; g.fillRect(sx - 3, 120, 6, 18); g.fillStyle = '#e8dcc0'; g.fillRect(sx - 3, 104, 6, 16); g.fillStyle = '#ffb347'; g.fillRect(sx - 2, 97, 4, 7); }
    for (let i = 0; i < 400; i++) { g.fillStyle = R() < .5 ? '#24152a' : '#2e1c36'; g.fillRect(R() * 640, R() * 230, 1, 1); }
    return c;
  }

  draw(ctx, camX, t){
    // parallax background (half speed)
    const off = -((camX * .5) % 640 + 640) % 640;
    for (let k = -1; k < 2; k++) ctx.drawImage(this.bg, off + k * 640, 0);
    ctx.fillStyle = 'rgba(10,0,10,.35)'; ctx.fillRect(0, 0, 640, H);
    // floor pieces and pits
    ctx.fillStyle = '#05020a'; ctx.fillRect(0, GROUND, 640, H - GROUND);
    for (const gr of this.ground) {
      const x0 = gr.x0 - camX, x1 = gr.x1 - camX; if (x1 < 0 || x0 > 640) continue;
      ctx.fillStyle = '#3d2519'; ctx.fillRect(x0, GROUND, x1 - x0, H - GROUND);
      ctx.fillStyle = '#5c3826'; ctx.fillRect(x0, GROUND, x1 - x0, 3);
      ctx.fillStyle = '#2a180f'; for (let y = GROUND + 12; y < H; y += 12) ctx.fillRect(x0, y, x1 - x0, 1);
      for (let x = Math.ceil(gr.x0 / 64) * 64; x < gr.x1; x += 64) ctx.fillRect(x - camX, GROUND + 3, 1, H - GROUND);
      ctx.fillStyle = '#1a0e08'; ctx.fillRect(x0, GROUND, 3, H - GROUND); ctx.fillRect(x1 - 3, GROUND, 3, H - GROUND);
    }
    for (const p of this.shelves) {
      const x = p.x - camX; if (x + p.w < 0 || x > 640) continue;
      ctx.fillStyle = '#6a4424'; ctx.fillRect(x, p.y, p.w, 6); ctx.fillStyle = '#8a5a30'; ctx.fillRect(x, p.y, p.w, 2);
      ctx.fillStyle = '#3a2414'; ctx.fillRect(x + 6, p.y + 6, 3, 10); ctx.fillRect(x + p.w - 9, p.y + 6, 3, 10);
    }
    for (const c of this.crates) {
      if (!c.alive) continue; const x = c.x - camX; if (x + c.w < 0 || x > 640) continue;
      ctx.fillStyle = '#7a5230'; ctx.fillRect(x, c.y, c.w, c.h); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x + 2, c.y + 2, c.w - 4, c.h - 4);
      ctx.fillStyle = '#8a6038'; ctx.fillRect(x + 2, c.y + 10, c.w - 4, 4); ctx.fillRect(x + 10, c.y + 2, 4, c.h - 4);
    }
    ctx.fillStyle = '#8a6038'; for (const s of this.splinters) ctx.fillRect(s.x - camX, s.y, 4, 2);
    // the attic: a ladder up to a glowing trapdoor
    const ax = LEVEL_END - camX;
    if (ax < 700) {
      const glow = ctx.createRadialGradient(ax + 20, 40, 5, ax + 20, 40, 120); glow.addColorStop(0, 'rgba(255,230,150,.6)'); glow.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = glow; ctx.fillRect(ax - 100, -80, 240, 240);
      ctx.fillStyle = '#ffe9a0'; ctx.fillRect(ax - 4, 20, 48, 10);
      ctx.fillStyle = '#8a5a30'; ctx.fillRect(ax, 30, 4, GROUND - 30); ctx.fillRect(ax + 36, 30, 4, GROUND - 30);
      for (let y = 50; y < GROUND; y += 22) ctx.fillRect(ax, y, 40, 4);
    }
  }
}
