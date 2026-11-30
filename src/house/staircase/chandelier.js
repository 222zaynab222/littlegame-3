import {Vehicle} from '../../engine/vehicle.js';
import {r} from '../paint.js';

const HOOK_X = 320, HOOK_Y = 34, DROP = 56;

// The crystal chandelier: a Vehicle that keeps arriving back under its hook, so any push
// (a draft, a ghost, a jumpscare build-up) makes it swing and settle again.
export class Chandelier extends Vehicle{
  constructor(){
    super(HOOK_X, HOOK_Y + DROP);
    this.maxSpeed = 3; this.maxForce = .03; this.t = 0;
  }

  push(strength){ this.applyForce((Math.random() * 2 - 1) * strength, 0); }

  applyBehaviors(){
    this.t += .016;
    const f = this.arrive(HOOK_X + Math.sin(this.t * .7) * 3, HOOK_Y + DROP, 40);
    this.applyForce(f.x, f.y);
  }

  // the candle positions (for the lights and the flames)
  candles(){
    const out = [];
    for (let i = -2; i <= 2; i++) out.push({x: this.x + i * 13, y: this.y - 6 + Math.abs(i) * 2});
    return out;
  }

  show(ctx){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y);
    ctx.strokeStyle = '#4a3a20'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(HOOK_X, HOOK_Y); ctx.lineTo(x, y - 16); ctx.stroke();
    r(ctx, x - 30, y, 60, 3, '#8a6a2a'); r(ctx, x - 30, y, 60, 1, '#c9a24a');
    r(ctx, x - 20, y + 3, 40, 3, '#5c4518'); r(ctx, x - 3, y - 16, 6, 30, '#8a6a2a'); r(ctx, x - 5, y + 12, 10, 4, '#c9a24a');
    for (let i = -2; i <= 2; i++) {
      const cx = x + i * 13, cy = y - 6 + Math.abs(i) * 2;
      r(ctx, cx - 1, cy, 3, 6, '#e8dcc0');
      r(ctx, cx, y + 6, 1, 5 + Math.abs(i) % 2 * 3, 'rgba(200,220,255,.7)');           // crystals
    }
    ctx.restore();
  }
}
