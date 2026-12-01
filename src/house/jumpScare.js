import {Vehicle} from '../engine/vehicle.js';
import {offscreen} from '../engine/sprites.js';
import {r} from '../scenes/hallwayRoom.js';
import {text} from '../ui/draw.js';

const FULL_FRAMES = 60, SOFT_SPEED = 9;
const faces = {};

// A jumpscare. FULL: a face rushes at the camera (arrive to the centre of the screen while it grows),
// with a shake and a flash. SOFT: a little sheet ghost flies across the screen saying "boo!".
export class JumpScare extends Vehicle{
  constructor(kind, soft){
    super(soft ? -40 : 320, soft ? 150 + Math.random() * 60 : 250);
    this.kind = kind; this.soft = soft; this.age = 0;
    this.maxSpeed = soft ? SOFT_SPEED : 40; this.maxForce = soft ? 1.5 : 12;
    this.img = soft ? face('ghost') : face(kind);
  }

  applyBehaviors(){
    const f = this.soft ? this.seek(720, this.y + Math.sin(this.age * .2) * 30) : this.arrive(320, 178, 60);
    this.applyForce(f.x, f.y);
  }

  update(){ super.update(); this.age++; }

  get done(){ return this.soft ? this.x > 700 : this.age > FULL_FRAMES; }

  show(ctx){
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (this.soft) {
      const s = 64, bob = Math.sin(this.age * .3) * 4;
      ctx.globalAlpha = .9;
      ctx.drawImage(this.img, Math.round(this.x - s / 2), Math.round(this.y - s / 2 + bob), s, s);
      text(ctx, 'boo!', this.x + 30, this.y - 30 + bob, 14, '#ffffff', 'center', true);
    } else {
      const grow = Math.min(1, this.age / 10), s = Math.round(140 + grow * 300);
      const sx = (Math.random() * 2 - 1) * 8 * grow, sy = (Math.random() * 2 - 1) * 8 * grow;
      ctx.fillStyle = this.age < 4 ? 'rgba(255,255,255,.9)' : 'rgba(0,0,0,.88)';
      ctx.fillRect(0, 0, 640, 360);
      ctx.drawImage(this.img, Math.round(this.x - s / 2 + sx), Math.round(this.y - s / 2 + sy), s, s);
      ctx.fillStyle = `rgba(160,0,20,${.15 + Math.random() * .15})`; ctx.fillRect(0, 0, 640, 360);
    }
    ctx.restore();
  }
}

// 40×40 pixel faces, painted once and cached
function face(kind){
  if (faces[kind]) return faces[kind];
  const c = offscreen(40, 40), g = c.getContext('2d');
  const oval = (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) r(g, cx + x, cy + y, 1, 1, col); };
  if (kind === 'lord') {                      // the master of the house, out of his portrait
    oval(20, 22, 12, 16, '#c8c4b0'); oval(20, 26, 10, 11, '#b8b49e');
    oval(20, 9, 13, 7, '#0d0a10'); r(g, 7, 8, 3, 16, '#0d0a10'); r(g, 30, 8, 3, 16, '#0d0a10');
    oval(14, 18, 4, 5, '#000'); oval(26, 18, 4, 5, '#000'); r(g, 14, 18, 1, 1, '#ff2030'); r(g, 26, 18, 1, 1, '#ff2030');
    r(g, 19, 21, 2, 5, '#9a9682');
    r(g, 13, 27, 14, 2, '#6a6a6a'); r(g, 11, 28, 3, 2, '#6a6a6a'); r(g, 26, 28, 3, 2, '#6a6a6a');
    oval(20, 33, 5, 5, '#000'); for (let x = 16; x < 25; x += 2) { r(g, x, 29, 1, 2, '#efe6d0'); r(g, x + 1, 36, 1, 2, '#efe6d0'); }
    r(g, 6, 37, 28, 3, '#1a1020');
  } else if (kind === 'hag') {                // the thing in the kitchen cupboard
    for (let i = 0; i < 40; i += 2) r(g, i, 2 + (i * 7) % 6, 2, 14, '#d8d8d0');
    oval(20, 22, 13, 15, '#7a9070'); oval(20, 27, 11, 9, '#6a8060');
    oval(13, 18, 5, 5, '#f4f4e8'); oval(27, 18, 5, 5, '#f4f4e8'); r(g, 13, 18, 2, 2, '#000'); r(g, 27, 17, 2, 2, '#000');
    r(g, 18, 20, 4, 7, '#5a7050'); r(g, 21, 25, 2, 2, '#3a4a30');
    oval(20, 33, 9, 4, '#200808'); for (let x = 12; x < 29; x += 3) { r(g, x, 30, 2, 3, '#e8e0b0'); r(g, x + 1, 35, 2, 2, '#e8e0b0'); }
    for (let i = 0; i < 12; i++) r(g, 4 + i * 3, 1 + (i % 3), 1, 18, '#c0c0b8');
  } else if (kind === 'witch') {              // the witch: pointy hat, green skin, yellow eyes
    for (let y = 0; y < 12; y++) r(g, 20 - Math.floor(y * .9), y, Math.max(2, Math.floor(y * 1.8)), 1, '#1a2a1a');
    r(g, 4, 11, 32, 3, '#1a2a1a'); r(g, 12, 9, 16, 2, '#4a7a3a');
    oval(20, 25, 11, 13, '#6a9a4a'); oval(20, 30, 9, 7, '#5a8a3a');
    for (let i = 0; i < 6; i++) { r(g, 6 + i, 14 + i * 3, 3, 4, '#c86a2a'); r(g, 31 - i, 14 + i * 3, 3, 4, '#c86a2a'); }
    oval(15, 21, 3, 3, '#ffe040'); oval(25, 21, 3, 3, '#ffe040'); r(g, 15, 20, 1, 3, '#000'); r(g, 25, 20, 1, 3, '#000');
    r(g, 19, 22, 3, 7, '#4a7a2a'); r(g, 21, 28, 3, 2, '#4a7a2a'); r(g, 23, 27, 1, 1, '#2a4a1a');
    oval(20, 33, 6, 3, '#200808'); r(g, 16, 31, 2, 2, '#e8e0b0'); r(g, 23, 31, 2, 3, '#e8e0b0');
  } else if (kind === 'vampire') {            // the vampire: pale, widow's peak, red eyes, fangs
    oval(20, 22, 12, 16, '#e8e0e4'); oval(20, 27, 10, 10, '#dcd2d8');
    oval(20, 8, 15, 8, '#0a0608'); r(g, 4, 8, 4, 30, '#0a0608'); r(g, 32, 8, 4, 30, '#0a0608');
    for (let y = 0; y < 6; y++) r(g, 20 - (5 - y), 12 + y, (5 - y) * 2 + 1, 1, '#0a0608');
    r(g, 11, 16, 7, 2, '#0a0608'); r(g, 22, 16, 7, 2, '#0a0608');
    oval(15, 20, 3, 2, '#ff1020'); oval(25, 20, 3, 2, '#ff1020'); r(g, 15, 20, 1, 1, '#fff'); r(g, 25, 20, 1, 1, '#fff');
    r(g, 19, 23, 2, 4, '#c8bcc4');
    oval(20, 31, 6, 3, '#3a0008'); r(g, 15, 29, 10, 1, '#8a1020');
    r(g, 16, 30, 2, 5, '#fff'); r(g, 22, 30, 2, 5, '#fff'); r(g, 17, 35, 1, 1, '#c00010'); r(g, 23, 35, 1, 1, '#c00010');
    r(g, 0, 36, 40, 4, '#1a0006'); r(g, 4, 30, 6, 10, '#8a0010'); r(g, 30, 30, 6, 10, '#8a0010');
  } else if (kind === 'franken') {            // Frankenstein's creature: square green head, bolts, stitches
    r(g, 8, 6, 24, 30, '#7a9a6a'); r(g, 8, 6, 24, 7, '#141414'); r(g, 8, 13, 24, 1, '#3a4a32');
    for (let x = 9; x < 32; x += 3) r(g, x, 13, 2, 2, '#141414');
    r(g, 3, 24, 5, 4, '#8a8a92'); r(g, 32, 24, 5, 4, '#8a8a92'); r(g, 2, 25, 2, 2, '#b8b8c0'); r(g, 36, 25, 2, 2, '#b8b8c0');
    r(g, 11, 17, 7, 3, '#2a3a22'); r(g, 22, 17, 7, 3, '#2a3a22');
    r(g, 13, 20, 4, 3, '#f0f0d0'); r(g, 23, 20, 4, 3, '#f0f0d0'); r(g, 14, 21, 2, 2, '#000'); r(g, 24, 21, 2, 2, '#000');
    r(g, 18, 23, 4, 5, '#6a8a5a');
    for (let x = 12; x < 29; x++) r(g, x, 31, 1, 1, '#2a1a1a'); for (let x = 13; x < 28; x += 3) r(g, x, 30, 1, 3, '#2a1a1a');
    for (let y = 8; y < 16; y++) r(g, 26 + (y % 2), y, 1, 1, '#3a2a2a');
    for (let x = 26; x < 32; x += 2) r(g, x, 9 + (x % 3), 2, 1, '#3a2a2a');
    r(g, 4, 36, 32, 4, '#2a2a30');
  } else {                                    // soft mode: a cute sheet ghost
    oval(20, 18, 13, 14, '#f4f0ff'); r(g, 7, 18, 27, 14, '#f4f0ff');
    for (let x = 7; x < 34; x += 6) oval(x + 3, 32, 3, 3, '#f4f0ff');
    oval(15, 16, 2, 3, '#2a2040'); oval(25, 16, 2, 3, '#2a2040'); oval(20, 24, 2, 2, '#2a2040');
    r(g, 11, 21, 3, 1, '#ffb0c8'); r(g, 27, 21, 3, 1, '#ffb0c8');
  }
  faces[kind] = c;
  return c;
}
