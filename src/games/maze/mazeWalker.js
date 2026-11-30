import {Player} from '../../engine/player.js';
import {Vehicle} from '../../engine/vehicle.js';
import {drawMiniZay} from '../../character/miniZay.js';

// Zay in the maze: keyboard steering, kept out of the walls by the map.
export class MazeWalker extends Player{
  constructor(x, y, map){
    super(x, y);
    this.map = map;
    this.maxSpeed = 1.5; this.maxForce = .3; this.r = 5;
    this.hurt = 0;      // invulnerable steps after a ghost touched her
  }

  applyBehaviors(keys){ const k = this.keyboard(keys); this.applyForce(k.x, k.y); }

  update(){ super.update(); this.map.resolve(this, this.r); if (this.hurt > 0) this.hurt--; }

  show(ctx, sprites, t){
    if (this.hurt && Math.floor(this.hurt / 4) % 2) return;     // blink
    ctx.save();
    drawMiniZay(ctx, sprites, {x: this.x, y: this.y + 5, vx: this.vx, vy: this.vy}, 22, t);
    ctx.fillStyle = '#ffd070'; ctx.fillRect(Math.round(this.x + 4), Math.round(this.y - 6), 3, 3);
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx, this.r);
  }
}
