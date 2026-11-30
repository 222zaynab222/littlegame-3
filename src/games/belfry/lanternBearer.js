import {Player} from '../../engine/player.js';
import {Vehicle} from '../../engine/vehicle.js';
import {drawMiniZay} from '../../character/miniZay.js';

// Zay with her lantern in the belfry.
export class LanternBearer extends Player{
  constructor(x, y){ super(x, y); this.maxSpeed = 2.2; }

  applyBehaviors(keys){
    const k = this.keyboard(keys), b = this.boundaries(14, 34, 626, 350, 6);
    this.applyForce(k.x + b.x * 2, k.y + b.y * 2);
  }

  update(){
    super.update();
    // the walls of the tower (a clamp, like the edges() of a p5 sketch)
    this.x = Math.max(10, Math.min(630, this.x)); this.y = Math.max(30, Math.min(352, this.y));
  }

  show(ctx, sprites, t, flare){
    ctx.save();
    drawMiniZay(ctx, sprites, this, 30, t);
    const lx = Math.round(this.x + 7), ly = Math.round(this.y - 14);
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(lx - 2, ly - 4, 5, 1);
    ctx.fillStyle = flare ? '#fff6c0' : '#ffcf60'; ctx.fillRect(lx - 2, ly - 3, 5, 5);
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(lx - 2, ly + 2, 5, 1);
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx);
  }
}
