import {Vehicle} from '../../engine/vehicle.js';

export const INGREDIENTS = ['eye', 'mushroom', 'candle', 'moth', 'roach'];
export const INGREDIENT_NAMES = {eye: 'un œil', mushroom: 'un champignon', candle: 'une bougie', moth: 'un papillon de nuit', roach: 'un cafard'};

// An ingredient lying in the attic. Still ones hover on their spot (arrive to an anchor);
// moths flutter around (wander + containment). Cockroaches are a subclass.
export class Ingredient extends Vehicle{
  constructor(x, y, type){
    super(x, y);
    this.type = type;
    this.anchorX = x; this.anchorY = y; this.t = Math.random() * 6;
    this.maxSpeed = type === 'moth' ? 1.1 : .4; this.maxForce = .06; this.r = 5;
    this.wanderJitter = .6;
  }

  applyBehaviors(){
    this.t += .07;
    let f;
    if (this.type === 'moth') {
      const w = this.wander(), b = this.boundaries(20, 70, 620, 345, 30);
      f = {x: w.x + b.x * 2, y: w.y + b.y * 2};
    } else f = this.arrive(this.anchorX, this.anchorY + Math.sin(this.t) * 1.5, 6);
    this.applyForce(f.x, f.y);
  }

  show(ctx){
    ctx.save();
    drawIngredient(ctx, this.type, Math.round(this.x), Math.round(this.y), this.t);
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx, this.r);
  }
}

// pixel icon of an ingredient centred on (x, y) — also used in the Thing's speech bubble
export function drawIngredient(ctx, type, x, y, t = 0){
  if (type === 'eye') {
    ctx.fillStyle = '#f0ece0'; ctx.fillRect(x - 3, y - 3, 7, 7); ctx.fillRect(x - 4, y - 2, 9, 5);
    ctx.fillStyle = '#c03030'; ctx.fillRect(x - 3, y - 1, 1, 1); ctx.fillRect(x + 3, y + 1, 1, 1);
    ctx.fillStyle = '#3a8a5a'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = '#101010'; ctx.fillRect(x, y, 1, 1);
  } else if (type === 'mushroom') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x - 1, y, 3, 4);
    ctx.fillStyle = '#b03a5a'; ctx.fillRect(x - 4, y - 3, 9, 3); ctx.fillRect(x - 3, y - 4, 7, 1);
    ctx.fillStyle = '#ffe0f0'; ctx.fillRect(x - 2, y - 3, 1, 1); ctx.fillRect(x + 2, y - 2, 1, 1);
  } else if (type === 'candle') {
    ctx.fillStyle = '#efe6c8'; ctx.fillRect(x - 2, y - 2, 4, 7);
    ctx.fillStyle = '#ffb030'; ctx.fillRect(x - 1, y - 5 + (Math.floor(t * 3) % 2), 2, 3);
    ctx.fillStyle = '#fff0a0'; ctx.fillRect(x - 1, y - 4, 1, 1);
  } else if (type === 'moth') {
    const up = Math.sin(t * 6) > 0;
    ctx.fillStyle = '#c8b890'; ctx.fillRect(x - 1, y - 2, 2, 5);
    ctx.fillStyle = '#9a8a6a'; if (up) { ctx.fillRect(x - 5, y - 3, 4, 3); ctx.fillRect(x + 1, y - 3, 4, 3); } else { ctx.fillRect(x - 4, y, 3, 3); ctx.fillRect(x + 1, y, 3, 3); }
  } else if (type === 'roach') {
    ctx.fillStyle = '#2a1408'; ctx.fillRect(x - 4, y - 1, 1, 1); ctx.fillRect(x + 3, y - 1, 1, 1); ctx.fillRect(x - 4, y + 2, 1, 1); ctx.fillRect(x + 3, y + 2, 1, 1);
    ctx.fillStyle = '#6a3a14'; ctx.fillRect(x - 3, y - 2, 6, 5);
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - 2, y - 2, 4, 1);
  }
}
