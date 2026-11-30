import {Vehicle} from '../../engine/vehicle.js';

const PERCEPTION = 30, SEPARATION = 14, GUARD = 75;

// A bat of the belfry: flocking (Separation + Alignment + Cohesion, Reynolds' boids) around
// the key it guards, fleeing the lantern. When the player comes near the key the bats dive at her,
// and once the key is stolen they stay angry and keep pursuing her.
export class Bat extends Vehicle{
  constructor(x, y, home){
    super(x, y);
    this.home = home;
    this.maxSpeed = 2; this.maxForce = .09; this.r = 3;
    this.orbit = Math.random() * Math.PI * 2;
    this.orbitSpeed = (Math.random() < .5 ? -1 : 1) * (.015 + Math.random() * .015);
    this.orbitR = 28 + Math.random() * 34;
    this.flap = Math.random() * 6;
    this.biteCooldown = 0;
    this.vx = Math.random() * 2 - 1; this.vy = Math.random() * 2 - 1;
  }

  get angry(){ return this.home.collected; }

  // Action selection: guard the key, or hunt the player once the key is gone.
  applyBehaviors(grid, player, light, flare){
    const n = grid.query(this.x, this.y, PERCEPTION), near = grid.result;
    const sep = this.separate(near, n, SEPARATION);
    const ali = this.align(near, n, PERCEPTION);
    const coh = this.cohere(near, n, PERCEPTION);
    const wan = this.wander();
    const box = this.boundaries(8, 8, 632, 352, 26);
    this.applyForce(sep.x * 1.8 + ali.x + coh.x * .7 + wan.x * .35 + box.x * 2.5,
                    sep.y * 1.8 + ali.y + coh.y * .7 + wan.y * .35 + box.y * 2.5);

    // guarding: the player is close to my key, so I dive at her (only the flare stops that)
    const hx = player.x - this.home.anchorX, hy = player.y - 10 - this.home.anchorY;
    const guarding = !this.angry && hx * hx + hy * hy < GUARD * GUARD;
    if (this.angry || guarding) {
      this.maxSpeed = this.angry ? 2.3 : 2.1;
      const p = this.pursue(player, 20), w = this.angry ? .55 : .45; this.applyForce(p.x * w, p.y * w);
    } else {
      this.maxSpeed = 2;
      this.orbit += this.orbitSpeed;
      const g = this.seek(this.home.anchorX + Math.cos(this.orbit) * this.orbitR, this.home.anchorY + Math.sin(this.orbit) * this.orbitR * .7);
      this.applyForce(g.x * .8, g.y * .8);
    }

    // the lantern: only the flare scares angry or guarding bats
    if (!(this.angry || guarding) || flare) {
      const dx = this.x - player.x, dy = this.y - (player.y - 12), d2 = dx * dx + dy * dy;
      if (d2 < light * light) { const f = this.flee(player.x, player.y - 12), w = flare ? 6 : 3.5; this.applyForce(f.x * w, f.y * w); }
    }
  }

  update(){ super.update(); this.flap += .45; if (this.biteCooldown > 0) this.biteCooldown--; }

  show(ctx){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y), up = Math.sin(this.flap) > 0;
    ctx.fillStyle = this.angry ? '#3a1220' : '#1c1226';
    ctx.fillRect(x - 1, y - 1, 3, 3);                       // body
    if (up) { ctx.fillRect(x - 4, y - 3, 3, 2); ctx.fillRect(x + 2, y - 3, 3, 2); ctx.fillRect(x - 6, y - 4, 2, 1); ctx.fillRect(x + 5, y - 4, 2, 1); }
    else { ctx.fillRect(x - 4, y, 3, 2); ctx.fillRect(x + 2, y, 3, 2); ctx.fillRect(x - 6, y + 2, 2, 1); ctx.fillRect(x + 5, y + 2, 2, 1); }
    ctx.fillStyle = this.angry ? '#ff3a3a' : '#e0b060';
    ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1);
    ctx.restore();
    if (Vehicle.debug) this.drawDebug(ctx, PERCEPTION);
  }
}
