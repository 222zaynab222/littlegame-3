import {Vehicle} from '../../engine/vehicle.js';
import {glowSprite} from '../../engine/sprites.js';

const CALL = 46;           // the shepherd gathers a soul closer than this
const STRAY = 150;         // a follower further than this from the shepherd gets lost again
const BEHIND = 26, AHEAD = 30;

// A lost soul. Action selection between:
//   lost      → wander, avoid the graves, shy away from the reaper
//   following → Leader Following (arrive behind the shepherd, step aside if in front, separation)
//   saved     → arrive into the crypt and fade
//   taken     → dragged to the reaper and fade
export class LostSoul extends Vehicle{
  constructor(x, y){
    super(x, y);
    this.maxSpeed = .7; this.maxForce = .06; this.r = 4;
    this.state = 'lost'; this.fade = 1; this.t = Math.random() * 6;
    this.wanderJitter = .25;
  }

  get active(){ return this.state === 'lost' || this.state === 'following'; }

  applyBehaviors(shepherd, souls, tombs, reaper, crypt){
    this.t += .07;
    if (this.state === 'saved') { const f = this.arrive(crypt.x, crypt.y, 30); this.applyForce(f.x, f.y); this.fade -= .02; return; }
    if (this.state === 'taken') { const f = this.seek(reaper.x, reaper.y - 6); this.applyForce(f.x * 2, f.y * 2); this.fade -= .025; return; }

    const dx = shepherd.x - this.x, dy = shepherd.y - this.y, d2 = dx * dx + dy * dy;
    if (this.state === 'lost' && d2 < CALL * CALL) this.state = 'following';
    else if (this.state === 'following' && d2 > STRAY * STRAY) this.state = 'lost';

    const av = this.avoid(tombs, 28), sep = this.separate(souls, souls.length, 14);
    let fx = av.x * 2.5 + sep.x * 1.4, fy = av.y * 2.5 + sep.y * 1.4;

    if (this.state === 'following') {
      this.maxSpeed = 2; this.maxForce = .1;
      const sp = Math.sqrt(shepherd.vx * shepherd.vx + shepherd.vy * shepherd.vy);
      const hx = sp > .1 ? shepherd.vx / sp : Math.cos(shepherd.angle), hy = sp > .1 ? shepherd.vy / sp : Math.sin(shepherd.angle);
      const a = this.arrive(shepherd.x - hx * BEHIND, shepherd.y - hy * BEHIND, 40);
      fx += a.x; fy += a.y;
      // in the leader's way? step aside (evade the leader)
      const ax = shepherd.x + hx * AHEAD - this.x, ay = shepherd.y + hy * AHEAD - this.y;
      if (ax * ax + ay * ay < AHEAD * AHEAD || d2 < 14 * 14) { const e = this.evade(shepherd, 8); fx += e.x * 1.5; fy += e.y * 1.5; }
    } else {
      this.maxSpeed = .7; this.maxForce = .06;
      const w = this.wander(), b = this.boundaries(16, 46, 624, 348, 30);
      fx += w.x + b.x * 2; fy += w.y + b.y * 2;
      const rx = this.x - reaper.x, ry = this.y - reaper.y;
      if (rx * rx + ry * ry < 60 * 60) { const f = this.flee(reaper.x, reaper.y); fx += f.x * .8; fy += f.y * .8; }
    }
    this.applyForce(fx, fy);
  }

  show(ctx){
    if (this.fade <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.fade);
    const x = Math.round(this.x), y = Math.round(this.y + Math.sin(this.t) * 2);
    const rgb = this.state === 'following' ? '190,230,255' : this.state === 'taken' ? '255,120,120' : '160,200,220';
    ctx.globalCompositeOperation = 'lighter';
    const g = glowSprite(rgb, 12); ctx.drawImage(g, x - 12, y - 14);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = this.state === 'following' ? '#e8f6ff' : '#b8d0dc';
    ctx.fillRect(x - 3, y - 6, 6, 6); ctx.fillRect(x - 2, y - 7, 4, 1); ctx.fillRect(x - 2, y, 2, 2); ctx.fillRect(x + 1, y + 1, 1, 2);
    ctx.fillStyle = '#20304a'; ctx.fillRect(x - 2, y - 4, 1, 2); ctx.fillRect(x + 1, y - 4, 1, 2);
    ctx.restore();
    if (Vehicle.debug && this.active) this.drawDebug(ctx, this.state === 'lost' ? CALL : 0);
  }
}
