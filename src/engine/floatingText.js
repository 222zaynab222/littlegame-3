import {Vehicle} from './vehicle.js';
import {text} from '../ui/draw.js';

// Animated score ("+1", "-1"...): a Vehicle that rises toward a point above where it appeared
// (arrive) and fades out.
export class FloatingText extends Vehicle{
  constructor(x, y, label, color = '#ffe28a'){
    super(x, y);
    this.label = label; this.color = color;
    this.tx = x; this.ty = y - 26;
    this.maxSpeed = 1.2; this.maxForce = .12;
    this.life = 60;
  }

  applyBehaviors(){ const f = this.arrive(this.tx, this.ty, 20); this.applyForce(f.x, f.y); }

  update(){ super.update(); this.life--; }

  get dead(){ return this.life <= 0; }

  show(ctx){
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.life / 25);
    text(ctx, this.label, this.x, this.y, 10, this.color, 'center', true);
    ctx.restore();
  }
}
