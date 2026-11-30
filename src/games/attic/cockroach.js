import {Ingredient, drawIngredient} from './ingredient.js';
import {Vehicle} from '../../engine/vehicle.js';

const FEAR = 55;

// A cockroach: an ingredient that fights back. Action selection: if the serpent's head is
// near → Evasion; otherwise → Pursuit of the serpent's tail, to nibble it.
export class Cockroach extends Ingredient{
  constructor(x, y){
    super(x, y, 'roach');
    this.maxSpeed = 1.05; this.maxForce = .08;
    this.biteCooldown = 120;
  }

  applyBehaviors(head, tail, roaches){
    this.t += .2;
    const dx = this.x - head.x, dy = this.y - head.y;
    let f = dx * dx + dy * dy < FEAR * FEAR ? this.evade(head, 12) : this.pursue(tail, 20);
    const s = this.separate(roaches, roaches.length, 16), b = this.boundaries(14, 66, 626, 348, 20);
    this.applyForce(f.x + s.x + b.x * 2.5, f.y + s.y + b.y * 2.5);
  }

  update(){ super.update(); if (this.biteCooldown > 0) this.biteCooldown--; }

  show(ctx){
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y)); ctx.rotate(this.angle);
    drawIngredient(ctx, 'roach', 0, 0, this.t);
    ctx.fillStyle = '#2a1408'; ctx.fillRect(3, -2, 3, 1); ctx.fillRect(3, 2, 3, 1);
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx, FEAR);
  }
}
