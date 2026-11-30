import {Vehicle} from '../../engine/vehicle.js';
import {glowSprite} from '../../engine/sprites.js';

// A golden key floating above the floor. It bobs around its anchor (arrive), and once
// collected it flies to its slot in the HUD (arrive again, to another target).
export class BelfryKey extends Vehicle{
  constructor(x, y, slot){
    super(x, y);
    this.anchorX = x; this.anchorY = y;
    this.slotX = 16 + slot * 16; this.slotY = 18;
    this.maxSpeed = 5; this.maxForce = .4; this.r = 6;
    this.collected = false; this.t = Math.random() * 6;
  }

  applyBehaviors(){
    this.t += .05;
    const f = this.collected ? this.arrive(this.slotX, this.slotY, 60)
                             : this.arrive(this.anchorX, this.anchorY + Math.sin(this.t) * 3, 10);
    this.applyForce(f.x, f.y);
  }

  show(ctx){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y);
    if (!this.collected) { ctx.globalCompositeOperation = 'lighter'; const g = glowSprite('255,200,90', 22); ctx.drawImage(g, x - 22, y - 22); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = '#6a4a10'; ctx.fillRect(x - 5, y - 3, 5, 6);
    ctx.fillStyle = '#f6cf5a'; ctx.fillRect(x - 4, y - 2, 3, 4); ctx.fillRect(x - 1, y - 1, 7, 2); ctx.fillRect(x + 3, y + 1, 1, 2); ctx.fillRect(x + 5, y + 1, 1, 2);
    ctx.fillStyle = '#3a2408'; ctx.fillRect(x - 3, y - 1, 1, 2);
    ctx.restore();
  }
}
