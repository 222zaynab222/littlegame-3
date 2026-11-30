import {Vehicle} from '../../engine/vehicle.js';
import {r} from '../paint.js';

// Poltergeist: a plate lifts off the counter, flies across the kitchen (seek) and smashes
// on the floor (then its shards slide to a stop with arrive).
export class FlyingPlate extends Vehicle{
  constructor(x, y, tx){
    super(x, y);
    this.tx = tx; this.maxSpeed = 3.2; this.maxForce = .12; this.age = 0;
    this.state = 'fly'; this.spin = 0; this.shards = null;
  }

  applyBehaviors(){
    let f;
    if (this.state === 'fly') f = this.seek(this.tx, 150 + Math.sin(this.age * .08) * 20);
    else f = this.arrive(this.tx, 300, 30);
    this.applyForce(f.x, f.y);
  }

  update(){
    super.update(); this.age++; this.spin += .3;
    if (this.state === 'fly' && Math.abs(this.x - this.tx) < 20) { this.state = 'fall'; this.maxSpeed = 5; }
    if (this.state === 'fall' && this.y > 292) { this.state = 'broken'; this.age = 0; this.shards = [[-8, 2], [-3, -1], [4, 1], [9, -2], [1, 3]]; }
  }

  // returns true the frame the plate breaks (the room plays the sound)
  get justBroke(){ return this.state === 'broken' && this.age === 1; }
  get done(){ return this.state === 'broken' && this.age > 240; }

  show(ctx){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y);
    if (this.state === 'broken') {
      ctx.globalAlpha = Math.min(1, (240 - this.age) / 60);
      for (const [dx, dy] of this.shards) r(ctx, x + dx * Math.min(1, this.age / 10), y + dy, 3, 2, '#e8e4dc');
    } else {
      const w = Math.max(2, Math.round(Math.abs(Math.cos(this.spin)) * 12));
      r(ctx, x - w / 2, y - 2, w, 4, '#f0ece4'); r(ctx, x - w / 2 + 1, y - 1, Math.max(1, w - 2), 2, '#6a8ac0');
    }
    ctx.restore();
  }
}
