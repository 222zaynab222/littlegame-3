import {Player} from '../../engine/player.js';
import {Vehicle} from '../../engine/vehicle.js';
import {drawMiniZay} from '../../character/miniZay.js';

const DASH_STEPS = 18, DASH_COOLDOWN = 80;

// Zay holding her jar in the garden. Space = a short dash (maxSpeed goes up for a moment).
export class JarCarrier extends Player{
  constructor(x, y){
    super(x, y);
    this.maxSpeed = 2; this.maxForce = .3;
    this.dash = 0; this.cooldown = 0;
    this.jarX = x + 9; this.jarY = y - 14;
  }

  startDash(){ if (this.cooldown > 0) return false; this.dash = DASH_STEPS; this.cooldown = DASH_COOLDOWN; return true; }

  applyBehaviors(keys){
    this.maxSpeed = this.dash > 0 ? 4.2 : 2;
    this.maxForce = this.dash > 0 ? .8 : .3;
    const k = this.keyboard(keys), b = this.boundaries(10, 40, 630, 354, 8);
    this.applyForce(k.x + b.x * 2, k.y + b.y * 2);
  }

  update(){
    super.update();
    this.x = Math.max(8, Math.min(632, this.x)); this.y = Math.max(36, Math.min(356, this.y));
    if (this.dash > 0) this.dash--; if (this.cooldown > 0) this.cooldown--;
    this.jarX = this.x + 9; this.jarY = this.y - 14;
  }

  show(ctx, sprites, t, count){
    ctx.save();
    drawMiniZay(ctx, sprites, this, 30, t);
    const x = Math.round(this.jarX), y = Math.round(this.jarY);
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x - 4, y - 7, 9, 2);
    ctx.fillStyle = 'rgba(200,230,255,.35)'; ctx.fillRect(x - 4, y - 5, 9, 10);
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x - 3, y - 4, 1, 6);
    if (count) { ctx.fillStyle = 'rgba(200,255,220,.5)'; ctx.fillRect(x - 3, y + 5 - Math.min(9, count), 7, Math.min(9, count)); }
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx, 14);
  }
}
