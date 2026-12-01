import {Chaser} from './chaser.js';
import {sound} from '../../core/sound.js';

const DIVE_EVERY = 420, WINDUP = 40, DIVE_FOR = 95;

// The Witch: flies on her broom. Most of the time she arrives at a point above and behind the
// player (bobbing). Every few seconds she rises and flashes (wind-up, with a cackle) — the
// warning — then dives at where the player is running (seek). Brake, step back or throw water!
// Water makes her shriek and drift far behind.
export class WitchChaser extends Chaser{
  constructor(x, img){ super(x, 200, 'witch', img, 66); this.maxForce = .16; this.clock = 160; this.w = 28; }

  get windup(){ return this.clock > DIVE_EVERY && this.clock <= DIVE_EVERY + WINDUP; }
  get diving(){ return this.clock > DIVE_EVERY + WINDUP; }

  applyBehaviors(player){
    this.clock++;
    if (this.clock === DIVE_EVERY + 1 && !this.stunned) sound.play('scareSoft');
    if (this.clock > DIVE_EVERY + WINDUP + DIVE_FOR) this.clock = 0;
    let f;
    if (this.stunned) { this.maxSpeed = 3; f = this.arrive(player.x - 420, 120, 60); }
    else if (this.windup) { this.maxSpeed = 2.5; this.maxForce = .2; f = this.arrive(player.x - 60, player.y - 150, 40); }
    else if (this.diving) { this.maxSpeed = 4.4; this.maxForce = .22; f = this.seek(player.x + player.vx * 10, player.y - 18); }
    else { this.catchUp(player, 3.1); this.maxForce = .16; f = this.arrive(player.x - 85, player.y - 110 + Math.sin(this.t) * 18, 70); }
    this.applyForce(f.x, f.y);
  }

  show(ctx, camX){
    if (this.windup && Math.floor(this.clock / 4) % 2) {          // flashing: she is about to dive
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,255,120,.35)';
      ctx.beginPath(); ctx.arc(this.x - camX, this.y - this.height / 2, this.height * .6, 0, 7); ctx.fill(); ctx.restore();
    }
    super.show(ctx, camX);
  }
}
