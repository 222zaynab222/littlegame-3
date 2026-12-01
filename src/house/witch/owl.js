import {Vehicle} from '../../engine/vehicle.js';
import {r} from '../paint.js';

// The witch's snowy owl. It sits on its perch (arrive); when you come too close it
// flees to the bed canopy, and comes back when you leave. Its head follows you.
export class Owl extends Vehicle{
  constructor(perch, refuge){
    super(perch.x, perch.y - 1);
    this.perch = perch; this.refuge = refuge;
    this.maxSpeed = 3; this.maxForce = .15; this.flap = 0; this.home = true;
  }

  applyBehaviors(player){
    const near = Math.abs(player.x - this.perch.x) < 60;
    if (near) this.home = false; else if (Math.abs(player.x - this.refuge.x) < 60) this.home = true;
    const t = this.home ? this.perch : this.refuge;
    const f = this.arrive(t.x, t.y - 1, 50);
    this.applyForce(f.x, f.y);
  }

  update(){ super.update(); this.flap += .5; }

  show(ctx, player){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y), flying = this.vx * this.vx + this.vy * this.vy > .1;
    if (flying) { const up = Math.sin(this.flap) > 0; r(ctx, x - 14, y - (up ? 12 : 6), 10, 4, '#e8e8f0'); r(ctx, x + 5, y - (up ? 12 : 6), 10, 4, '#e8e8f0'); }
    r(ctx, x - 5, y - 13, 10, 13, '#f0f0f8'); r(ctx, x - 4, y - 17, 8, 5, '#f0f0f8');
    r(ctx, x - 3, y - 7, 1, 1, '#9a9aa8'); r(ctx, x + 1, y - 5, 1, 1, '#9a9aa8'); r(ctx, x - 1, y - 9, 1, 1, '#9a9aa8');
    const look = Math.max(-1, Math.min(1, Math.round((player.x - x) / 60)));
    r(ctx, x - 3 + look, y - 16, 2, 2, '#ffd040'); r(ctx, x + 1 + look, y - 16, 2, 2, '#ffd040');
    r(ctx, x + look, y - 14, 1, 2, '#c08a30');
    r(ctx, x - 2, y, 1, 2, '#c08a30'); r(ctx, x + 1, y, 1, 2, '#c08a30');
    ctx.restore();
  }
}
