import {Vehicle} from '../../engine/vehicle.js';
import {r} from '../paint.js';

// A bubble of the cauldron: it rises (seek a point just above the surface, with a wobble)
// and pops when it gets there.
export class CauldronBubble extends Vehicle{
  constructor(x, surfaceY){
    super(x, surfaceY + 2);
    this.ty = surfaceY - 8 - Math.random() * 10;
    this.maxSpeed = .35 + Math.random() * .3; this.maxForce = .03;
    this.size = 2 + Math.floor(Math.random() * 3); this.age = 0;
  }

  applyBehaviors(){ const f = this.seek(this.x + Math.sin(this.age * .2) * 4, this.ty); this.applyForce(f.x, f.y); }
  update(){ super.update(); this.age++; }
  get popped(){ return this.y <= this.ty + 1; }

  show(ctx){
    ctx.save();
    const s = this.size, x = Math.round(this.x), y = Math.round(this.y);
    r(ctx, x - s, y - s, s * 2, s * 2, 'rgba(120,230,90,.75)'); r(ctx, x - s + 1, y - s + 1, 1, 1, '#e0ffc0');
    ctx.restore();
  }
}
