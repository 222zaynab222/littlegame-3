import {Vehicle} from '../../engine/vehicle.js';
import {glowSprite} from '../../engine/sprites.js';

// The three kinds of wisps: the shy ones see you from further away and are faster.
export const WISP_KINDS = {
  common: {rgb: '170,255,200', core: '#e8fff0', speed: 1.5, sight: 60,  points: 1},
  shy:    {rgb: '120,180,255', core: '#e0ecff', speed: 2.1, sight: 95,  points: 2},
  gold:   {rgb: '255,210,90',  core: '#fff6d0', speed: 2.5, sight: 120, points: 5},
};
const TRAIL = 10;

// A will-o'-wisp. Free: Wander + Evasion (from the player's predicted position) + Separation
// + containment. Caught: Arrival into the jar, where it keeps swirling.
export class Wisp extends Vehicle{
  constructor(x, y, kind){
    super(x, y);
    this.kind = kind; this.k = WISP_KINDS[kind];
    this.maxSpeed = this.k.speed; this.maxForce = .12; this.r = 3;
    this.wanderJitter = .5; this.wanderRadius = 14;
    this.caught = false; this.orbit = Math.random() * 6;
    // trail = ring buffer of past positions, allocated once
    this.trail = new Float32Array(TRAIL * 2); this.head = 0;
    for (let i = 0; i < TRAIL; i++) { this.trail[i * 2] = x; this.trail[i * 2 + 1] = y; }
    this.pulse = Math.random() * 6;
  }

  applyBehaviors(grid, player){
    if (this.caught) {
      this.orbit += .12;
      const f = this.arrive(player.jarX + Math.cos(this.orbit) * 3, player.jarY + Math.sin(this.orbit) * 3, 30);
      this.applyForce(f.x * 3, f.y * 3);
      return;
    }
    const w = this.wander(), b = this.boundaries(16, 16, 624, 344, 40);
    const n = grid.query(this.x, this.y, 24), s = this.separate(grid.result, n, 24);
    let fx = w.x + b.x * 2.5 + s.x, fy = w.y + b.y * 2.5 + s.y;
    const dx = this.x - player.x, dy = this.y - player.jarY, d2 = dx * dx + dy * dy, sight = this.k.sight;
    if (d2 < sight * sight) {                       // evade, stronger when the jar is close
      const e = this.evade(player, 15), close = 1 - d2 / (sight * sight);
      fx += e.x * (1.5 + close * 2.5); fy += e.y * (1.5 + close * 2.5);
    }
    this.applyForce(fx, fy);
  }

  catchBy(){ this.caught = true; this.maxSpeed = 4; this.maxForce = .5; }

  update(){
    super.update();
    this.pulse += .1;
    this.head = (this.head + 1) % TRAIL;
    this.trail[this.head * 2] = this.x; this.trail[this.head * 2 + 1] = this.y;
  }

  show(ctx){
    ctx.save();
    if (!this.caught) {
      ctx.fillStyle = `rgba(${this.k.rgb},.5)`;
      for (let i = 1; i < TRAIL; i++) {
        const j = (this.head - i + TRAIL) % TRAIL;
        ctx.globalAlpha = (1 - i / TRAIL) * .6;
        ctx.fillRect(Math.round(this.trail[j * 2]) - 1, Math.round(this.trail[j * 2 + 1]) - 1, 2, 2);
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
    const rad = this.caught ? 8 : 16 + Math.round(Math.sin(this.pulse) * 2), g = glowSprite(this.k.rgb, rad);
    ctx.drawImage(g, Math.round(this.x) - rad, Math.round(this.y) - rad);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = this.k.core; ctx.fillRect(Math.round(this.x) - 1, Math.round(this.y) - 1, 2, 2);
    ctx.restore();
    if (Vehicle.debug && !this.caught) this.drawDebug(ctx, this.k.sight);
  }
}
