import {Player} from '../../engine/player.js';
import {Vehicle} from '../../engine/vehicle.js';

// Head of the ghost serpent: it never stops. The keys only choose the direction it wants
// to go; steering (limited maxForce) makes it curve smoothly toward it.
export class SerpentHead extends Player{
  constructor(x, y){
    super(x, y);
    this.maxSpeed = 1.8; this.maxForce = .14; this.r = 6;
    this.dirX = 0; this.dirY = -1; this.vy = -1.8; this.angle = -Math.PI / 2;
    this.chew = 0;
  }

  applyBehaviors(keys){
    const d = Player.input(keys);
    if (d.x || d.y) { this.dirX = d.x; this.dirY = d.y; }
    const k = this.steer(this.dirX * this.maxSpeed, this.dirY * this.maxSpeed);
    const b = this.boundaries(14, 64, 626, 350, 18);
    if (b.x || b.y) { this.dirX = Math.cos(this.angle); this.dirY = Math.sin(this.angle); }
    this.applyForce(k.x + b.x * 3, k.y + b.y * 3);
  }

  update(){ super.update(); this.x = Math.max(6, Math.min(634, this.x)); this.y = Math.max(56, Math.min(356, this.y)); if (this.chew > 0) this.chew--; }

  show(ctx){
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y)); ctx.rotate(this.angle);
    ctx.fillStyle = 'rgba(200,170,240,.9)'; ctx.fillRect(-6, -5, 11, 10); ctx.fillRect(-4, -6, 7, 12);
    ctx.fillStyle = '#e8dcff'; ctx.fillRect(-3, -4, 6, 2);
    ctx.fillStyle = '#20102a'; ctx.fillRect(1, -4, 2, 2); ctx.fillRect(1, 2, 2, 2);
    ctx.fillStyle = this.chew ? '#ff8aa0' : '#5a2a5a'; ctx.fillRect(4, -2, 2, 4);
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx, this.r);
  }
}
