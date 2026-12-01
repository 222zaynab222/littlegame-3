import {Chaser} from './chaser.js';
import {GROUND} from './chaseLevel.js';

const AMBUSH_EVERY = 480, MIST = 45, AMBUSH = 100;

// The Vampire: follows behind on the floor (seek); every few seconds she turns into mist and
// reappears AHEAD of the player — a swirl of bats shows where, just before — and stands there
// blocking the way (jump over her or throw garlic), then vanishes and comes back from behind.
// Garlic sends her away as a swarm of bats.
export class VampireChaser extends Chaser{
  constructor(x, img){ super(x, GROUND, 'vampire', img, 70); this.maxForce = .2; this.mode = 'follow'; this.clock = 0; }

  applyBehaviors(player, level){
    this.clock++;
    if (this.stunned) { this.visible = false; this.mode = 'follow'; this.clock = 0; if (this.stunned === 1) this.reappear(player.x - 380); return; }
    if (this.mode === 'follow') {
      this.visible = true; this.catchUp(player, 2.85);
      const f = this.seek(player.x - 30, this.y); this.applyForce(f.x, 0);
      if (this.clock > AMBUSH_EVERY) {
        this.mode = 'mist'; this.clock = 0; this.next = 'ambush';
        let x = player.x + 260; while (!level.floorAt(x) && x < player.x + 440) x += 20;   // where she will land, ahead
        this.x = x; this.vx = 0;                       // the bat swirl is drawn there as a warning
      }
    } else if (this.mode === 'mist') {
      this.visible = false; this.vx = 0;
      if (this.clock > MIST) {
        if (this.next === 'ambush') { this.reappear(this.x); this.mode = 'ambush'; }
        else { this.reappear(player.x - 300); this.mode = 'follow'; }
        this.clock = 0;
      }
    } else if (this.mode === 'ambush') {              // she stands still, arms open
      this.visible = true;
      const f = this.arrive(this.x, this.y, 10); this.applyForce(f.x, 0);
      if (this.clock > AMBUSH || player.x > this.x + 140) { this.mode = 'mist'; this.clock = 0; this.next = 'follow'; }
    }
  }

  reappear(x){ this.x = x; this.y = GROUND; this.vx = 0; this.visible = true; }

  update(){ super.update(); this.y = GROUND; this.vy = 0; }

  show(ctx, camX){
    if (this.mode === 'mist' || this.stunned) {                // a little swirl of bats where she is
      ctx.save(); ctx.fillStyle = 'rgba(20,0,10,.8)';
      for (let k = 0; k < 5; k++) { const a = this.t * 2 + k * 1.3, x = this.x - camX + Math.cos(a) * 14, y = this.y - 40 + Math.sin(a * 1.4) * 14; ctx.fillRect(x - 4, y, 8, 2); ctx.fillRect(x - 1, y - 1, 2, 3); }
      ctx.restore();
    }
    super.show(ctx, camX);
  }
}
