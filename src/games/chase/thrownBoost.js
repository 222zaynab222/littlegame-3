import {Vehicle} from '../../engine/vehicle.js';
import {drawBoostIcon} from '../../house/boostIcons.js';

// A boost thrown at a monster (garlic → Vampire, water → Witch, fire → Frankenstein):
// it pursues its target and stuns it on contact.
export class ThrownBoost extends Vehicle{
  constructor(x, y, kind, target){
    super(x, y);
    this.kind = kind; this.target = target;
    this.maxSpeed = 7.5; this.maxForce = .9; this.vx = target.x < x ? -4 : 4; this.vy = -3; this.life = 150; this.spin = 0;
  }

  applyBehaviors(){ const f = this.pursue(this.target, 6); this.applyForce(f.x, f.y); }

  update(){ super.update(); this.life--; this.spin += .4; }

  get hit(){ const t = this.target, dx = t.x - this.x, dy = (t.y - t.h / 2) - this.y; return dx * dx + dy * dy < 26 * 26; }

  show(ctx, camX){ ctx.save(); drawBoostIcon(ctx, this.kind, this.x - camX, this.y + Math.sin(this.spin) * 2); ctx.restore(); }
}
