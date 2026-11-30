import {Vehicle} from '../../engine/vehicle.js';
import {r} from '../paint.js';

// A lady in a long dress who drifts along the balcony from one side to the other (seek),
// fading in and out. She never looks at you. Almost never.
export class BalconyGhost extends Vehicle{
  constructor(fromLeft){
    super(fromLeft ? 140 : 500, 100);
    this.tx = fromLeft ? 500 : 140;
    this.maxSpeed = .55; this.maxForce = .02; this.age = 0;
    this.looks = Math.random() < .3;      // sometimes she stops and turns her head
  }

  applyBehaviors(){
    const pause = this.looks && Math.abs(this.x - 320) < 12;
    const f = pause ? this.arrive(320, 100, 30) : this.seek(this.tx, 100);
    if (pause && this.age % 240 > 200) this.looks = false;
    this.applyForce(f.x, f.y);
  }

  update(){ super.update(); this.age++; }

  get done(){ return Math.abs(this.x - this.tx) < 6; }

  show(ctx){
    const fadeIn = Math.min(1, this.age / 90), fadeOut = Math.min(1, Math.abs(this.x - this.tx) / 60);
    ctx.save();
    ctx.globalAlpha = .45 * fadeIn * fadeOut;
    const x = Math.round(this.x), y = Math.round(this.y), sway = Math.round(Math.sin(this.age * .05));
    r(ctx, x - 4, y - 18, 8, 8, '#dfe6ff');                                   // head
    r(ctx, x - 5, y - 20, 10, 4, '#b8c4e8'); r(ctx, x - 6, y - 14, 2, 10, '#b8c4e8'); r(ctx, x + 4, y - 14, 2, 10, '#b8c4e8');   // hair
    r(ctx, x - 5, y - 10, 10, 10, '#cfd8f8');                                 // body
    r(ctx, x - 7 + sway, y, 14, 18, '#c4cef0'); r(ctx, x - 9 + sway, y + 12, 18, 6, '#b8c4e8');   // dress
    if (this.looks && Math.abs(this.x - 320) < 12) { ctx.globalAlpha = .9 * fadeIn; r(ctx, x - 3, y - 15, 2, 2, '#000'); r(ctx, x + 1, y - 15, 2, 2, '#000'); }
    ctx.restore();
  }
}
