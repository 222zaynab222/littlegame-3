import {Vehicle} from '../../engine/vehicle.js';
import {LANTERN} from './shepherd.js';

// The reaper. Action selection: flee the lantern if it's too close; otherwise pursue the
// soul furthest from the shepherd's protection (a straggler); wander if nobody is left.
export class Reaper extends Vehicle{
  constructor(x, y){
    super(x, y);
    this.maxSpeed = 1.3; this.maxForce = .07; this.r = 8;
    this.target = null; this.t = 0; this.scared = 0;
  }

  choose(souls, shepherd){
    let best = null, bestScore = -Infinity;
    for (const s of souls) {
      if (!s.active) continue;
      const sx = s.x - shepherd.x, sy = s.y - shepherd.y, rx = s.x - this.x, ry = s.y - this.y;
      const score = (sx * sx + sy * sy) - (rx * rx + ry * ry) * .6;   // far from Zay, close to me
      if (score > bestScore) { bestScore = score; best = s; }
    }
    this.target = best;
  }

  applyBehaviors(souls, shepherd, tombs){
    this.t += .05;
    if (!this.target || !this.target.active || Math.random() < .01) this.choose(souls, shepherd);
    const dx = this.x - shepherd.x, dy = this.y - shepherd.y;
    let f;
    if (dx * dx + dy * dy < LANTERN * LANTERN) { f = this.flee(shepherd.x, shepherd.y); f.x *= 3; f.y *= 3; this.scared = 30; }
    else if (this.target) f = this.pursue(this.target, 25);
    else f = this.wander();
    const av = this.avoid(tombs, 34), b = this.boundaries(10, 40, 630, 352, 24);
    this.applyForce(f.x + av.x * 2 + b.x * 2, f.y + av.y * 2 + b.y * 2);
  }

  update(){ super.update(); if (this.scared > 0) this.scared--; }

  show(ctx){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y + Math.sin(this.t) * 2), face = this.vx < 0 ? -1 : 1;
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x - 8, y + 8, 16, 3);
    ctx.fillStyle = '#120a16'; ctx.fillRect(x - 6, y - 14, 12, 20); ctx.fillRect(x - 8, y - 4, 16, 10); ctx.fillRect(x - 4, y - 17, 8, 3);
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 8 + i * 4 + (Math.floor(this.t * 4) % 2), y + 6, 3, 2);
    ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y - 13, 6, 6);
    ctx.fillStyle = this.scared ? '#ffd060' : '#ff3030'; ctx.fillRect(x - 2, y - 11, 1, 1); ctx.fillRect(x + 1, y - 11, 1, 1);
    // scythe
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x + face * 8, y - 18, 1, 26);
    ctx.fillStyle = '#c8c8d8'; ctx.fillRect(face > 0 ? x + 9 : x - 17, y - 19, 9, 2); ctx.fillRect(face > 0 ? x + 16 : x - 17, y - 17, 2, 3);
    ctx.restore();
    if (Vehicle.debug) {
      this.drawDebug(ctx);
      if (this.target) { ctx.save(); ctx.strokeStyle = 'rgba(255,80,80,.6)'; ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.target.x, this.target.y); ctx.stroke(); ctx.restore(); }
    }
  }
}
