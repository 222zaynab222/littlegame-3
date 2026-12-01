import {Vehicle} from '../../engine/vehicle.js';
import {r} from '../paint.js';

// A drop of water from the leaking ceiling: it seeks the bucket, faster and faster, and splashes.
export class WaterDrop extends Vehicle{
  constructor(x, y, bottom){
    super(x, y);
    this.bottom = bottom; this.maxSpeed = 5; this.maxForce = .25;
  }
  applyBehaviors(){ const f = this.seek(this.x, this.bottom + 20); this.applyForce(f.x, f.y); }
  get landed(){ return this.y >= this.bottom; }
  show(ctx){ ctx.save(); r(ctx, Math.round(this.x), Math.round(this.y) - 3, 1, 3, '#8ac0ff'); ctx.restore(); }
}
