import {Vehicle} from '../../engine/vehicle.js';
import {scaledSprite, trimSprite} from '../../character/spriteCache.js';

// Base of the three monsters of the final chase. A Chaser can be stunned by its boost
// (it then flees for a while), speeds up when it falls far behind (so the chase never ends
// too easily), and catches the player when their boxes touch.
export class Chaser extends Vehicle{
  constructor(x, y, who, img, height){
    super(x, y);
    this.who = who; this.img = img; this.height = height;
    this.w = 24; this.h = height * .6;          // collision box: the body, not the hair or the hat
    this.stunned = 0; this.visible = true; this.t = Math.random() * 6;
  }

  stun(frames){ this.stunned = frames; }

  // rubber band: further behind = faster
  catchUp(player, base){ const behind = player.x - this.x; this.maxSpeed = base * (behind > 420 ? 1.7 : behind > 260 ? 1.25 : 1); }

  touches(p){
    if (!this.visible || this.stunned) return false;
    return Math.abs(this.x - p.x) < (this.w + p.w) / 2 - 4 && this.y > p.y - p.h + 6 && this.y - this.h < p.y - 4;
  }

  update(){ super.update(); this.t += .1; if (this.stunned > 0) this.stunned--; }

  show(ctx, camX, alpha = 1){
    if (!this.visible) return;
    const t = trimSprite(this.img), s = t && scaledSprite(this.img, this.height / t.height);
    if (!s) return;
    ctx.save();
    ctx.globalAlpha = alpha * (this.stunned ? .5 + .3 * Math.sin(this.t * 4) : 1);
    ctx.drawImage(s, Math.round(this.x - camX - s.width / 2), Math.round(this.y - s.height));
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx);
  }
}
