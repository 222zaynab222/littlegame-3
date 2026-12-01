import {Chaser} from './chaser.js';
import {GROUND} from './chaseLevel.js';

// Frankenstein: walks along the floor (he just steps over the pits — he's huge), seeking the player.
// Slow but relentless; he smashes through crates, which slows him down a little.
// Fire scares him: he flees backwards for a while.
export class FrankenChaser extends Chaser{
  constructor(x, img){ super(x, GROUND, 'franken', img, 78); this.maxForce = .12; this.slow = 0; }

  applyBehaviors(player, level){
    this.catchUp(player, 2.55 * (this.slow > 0 ? .45 : 1));
    if (this.slow > 0) this.slow--;
    const f = this.stunned ? this.flee(player.x, this.y) : this.seek(player.x, this.y);
    this.applyForce(f.x, 0);
    for (const c of level.crates) if (c.alive && Math.abs(c.x + 12 - this.x) < 18) { level.smash(c); this.slow = 30; }
  }

  update(){ super.update(); this.y = GROUND; this.vy = 0; }
}
