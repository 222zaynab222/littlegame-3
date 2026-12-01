import {Vehicle} from '../../engine/vehicle.js';
import {r} from '../paint.js';

// A bat sleeping upside down under the beam. When you walk under it, it takes off,
// wanders around the room for a while, then arrives back at its spot and hangs again.
export class HangingBat extends Vehicle{
  constructor(x, y){
    super(x, y);
    this.homeX = x; this.homeY = y;
    this.maxSpeed = 2.4; this.maxForce = .12; this.state = 'hang'; this.timer = 0; this.flap = Math.random() * 6;
  }

  applyBehaviors(player){
    if (this.state === 'hang') { if (Math.abs(player.x - this.homeX) < 30) { this.state = 'fly'; this.timer = 240 + Math.random() * 120; this.vy = 1.5; } return; }
    let f;
    if (this.state === 'fly') {
      const w = this.wander(), b = this.boundaries(20, 60, 620, 220, 30);
      f = {x: w.x + b.x * 2, y: w.y + b.y * 2};
      if (--this.timer <= 0) this.state = 'return';
    } else {
      f = this.arrive(this.homeX, this.homeY, 40);
      const dx = this.x - this.homeX, dy = this.y - this.homeY;
      if (dx * dx + dy * dy < 2) { this.state = 'hang'; this.x = this.homeX; this.y = this.homeY; this.vx = this.vy = 0; }
    }
    this.applyForce(f.x, f.y);
  }

  update(){ if (this.state !== 'hang') super.update(); this.flap += .5; }

  show(ctx){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y);
    ctx.fillStyle = '#0a0406';
    if (this.state === 'hang') {                 // folded, upside down
      r(ctx, x - 2, y, 4, 8, '#0a0406'); r(ctx, x - 3, y + 2, 6, 4, '#120608'); r(ctx, x - 1, y - 1, 1, 1, '#2a2a2a'); r(ctx, x + 1, y - 1, 1, 1, '#2a2a2a');
      r(ctx, x - 1, y + 6, 1, 1, '#ff2030'); r(ctx, x + 1, y + 6, 1, 1, '#ff2030');
    } else {
      const up = Math.sin(this.flap) > 0;
      r(ctx, x - 2, y - 1, 4, 4, '#0a0406');
      r(ctx, x - 8, y + (up ? -3 : 1), 6, 2, '#0a0406'); r(ctx, x + 3, y + (up ? -3 : 1), 6, 2, '#0a0406');
      r(ctx, x - 1, y, 1, 1, '#ff2030'); r(ctx, x + 1, y, 1, 1, '#ff2030');
    }
    ctx.restore();
  }
}
