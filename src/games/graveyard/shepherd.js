import {Player} from '../../engine/player.js';
import {Vehicle} from '../../engine/vehicle.js';
import {drawMiniZay} from '../../character/miniZay.js';

export const LANTERN = 58;     // radius that scares the reaper

// Zay as the shepherd of lost souls, lantern held high.
export class Shepherd extends Player{
  constructor(x, y){ super(x, y); this.maxSpeed = 1.9; this.r = 6; }

  applyBehaviors(keys){
    const k = this.keyboard(keys), b = this.boundaries(10, 40, 630, 352, 8);
    this.applyForce(k.x + b.x * 2, k.y + b.y * 2);
  }

  update(tombs){
    super.update();
    for (let i = 0; i < tombs.length; i++) tombs[i].pushOut(this, this.r);
    this.x = Math.max(8, Math.min(632, this.x)); this.y = Math.max(36, Math.min(354, this.y));
  }

  show(ctx, sprites, t){
    ctx.save();
    drawMiniZay(ctx, sprites, {x: this.x, y: this.y + 4, vx: this.vx, vy: this.vy}, 28, t);
    const lx = Math.round(this.x + 7), ly = Math.round(this.y - 16);
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(lx, ly - 6, 1, 4);
    ctx.fillStyle = '#ffd880'; ctx.fillRect(lx - 2, ly - 2, 5, 5);
    ctx.restore();
    if (Vehicle.debug) { this.drawDebug(ctx, LANTERN); }
  }
}
