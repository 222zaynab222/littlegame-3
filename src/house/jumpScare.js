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
  } else {                                    // soft mode: a cute sheet ghost
    oval(20, 18, 13, 14, '#f4f0ff'); r(g, 7, 18, 27, 14, '#f4f0ff');
    for (let x = 7; x < 34; x += 6) oval(x + 3, 32, 3, 3, '#f4f0ff');
    oval(15, 16, 2, 3, '#2a2040'); oval(25, 16, 2, 3, '#2a2040'); oval(20, 24, 2, 2, '#2a2040');
    r(g, 11, 21, 3, 1, '#ffb0c8'); r(g, 27, 21, 3, 1, '#ffb0c8');
  }
  faces[kind] = c;
  return c;
}
