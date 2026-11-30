import {Vehicle} from '../../engine/vehicle.js';

// A flask of lamp oil: refills the lantern. It hovers on its spot (arrive to a bobbing anchor).
export class OilFlask extends Vehicle{
  constructor(x, y){
    super(x, y);
    this.anchorX = x; this.anchorY = y; this.t = Math.random() * 6;
    this.maxSpeed = .6; this.maxForce = .05; this.r = 5;
    this.taken = false;
  }

  applyBehaviors(){ this.t += .06; const f = this.arrive(this.anchorX, this.anchorY + Math.sin(this.t) * 2, 6); this.applyForce(f.x, f.y); }

  show(ctx, visible){
    ctx.save();
    ctx.globalAlpha = .15 + visible * .85;
    const x = Math.round(this.x), y = Math.round(this.y);
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x - 1, y - 6, 3, 2);
    ctx.fillStyle = '#9ad0e0'; ctx.fillRect(x - 3, y - 4, 7, 7);
    ctx.fillStyle = '#e0a030'; ctx.fillRect(x - 2, y - 1, 5, 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 3, 1, 2);
    ctx.restore();
  }
}
