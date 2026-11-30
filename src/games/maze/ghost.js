import {Vehicle} from '../../engine/vehicle.js';

const LOSE_SIGHT = 180;     // steps a hunting ghost keeps hunting without seeing the player

// A maze ghost. Action selection: PATROL (follow the flow field toward a random cell,
// with a little wander) or HUNT (follow the player's flow field, pursue when close).
export class Ghost extends Vehicle{
  constructor(x, y, map){
    super(x, y);
    this.map = map;
    this.maxForce = .08; this.r = 5;
    this.mode = 'patrol'; this.memory = 0; this.target = null;
    this.calm = 0;      // steps during which it ignores the player (after touching her)
    this.wanderJitter = .4; this.wanderRadius = 6;
    this.t = Math.random() * 6;
    this.pickTarget();
  }

  pickTarget(){
    const cells = this.map.cells(), [x, y] = cells[Math.floor(Math.random() * cells.length)];
    this.target = {x, y};
  }

  // seek the centre of the next tile on a flow field (path following on the grid)
  followField(field){
    const m = this.map, tx = m.tileX(this.x), ty = m.tileY(this.y), n = m.next(field, tx, ty);
    if (!n) return this.seek(m.centerX(tx), m.centerY(ty));
    return this.seek(m.centerX(n.x), m.centerY(n.y));
  }

  applyBehaviors(player, playerField, seen, ghosts){
    if (this.calm > 0) { this.calm--; seen = false; }
    if (seen) { this.mode = 'hunt'; this.memory = LOSE_SIGHT; }
    else if (this.mode === 'hunt' && --this.memory <= 0) { this.mode = 'patrol'; this.pickTarget(); }

    let f;
    if (this.mode === 'hunt') {
      this.maxSpeed = 1.3;
      const dx = player.x - this.x, dy = player.y - this.y;
      f = dx * dx + dy * dy < 20 * 20 ? this.pursue(player, 10) : this.followField(playerField);
    } else {
      this.maxSpeed = .8;
      const m = this.map;
      if (m.tileX(this.x) === this.target.x && m.tileY(this.y) === this.target.y) this.pickTarget();
      f = this.followField(m.field(this.target.x, this.target.y));
      const w = this.wander(); f.x += w.x * .25; f.y += w.y * .25;
    }
    const s = this.separate(ghosts, ghosts.length, 14);
    this.applyForce(f.x + s.x * .8, f.y + s.y * .8);
  }

  update(){ super.update(); this.t += .08; }

  // visibility: 0..1 depending on the player's light (a hunting ghost's eyes always show)
  show(ctx, visible){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y + Math.sin(this.t) * 1.5);
    ctx.globalAlpha = .1 + visible * .85;
    ctx.fillStyle = '#e8e4f4';
    ctx.fillRect(x - 4, y - 7, 8, 9); ctx.fillRect(x - 5, y - 5, 10, 7); ctx.fillRect(x - 3, y - 8, 6, 1);
    const wave = Math.floor(this.t * 2) % 2;
    for (let i = 0; i < 3; i++) ctx.fillRect(x - 5 + i * 4 + wave, y + 2, 2, 2);
    ctx.globalAlpha = this.mode === 'hunt' ? 1 : .1 + visible * .85;
    ctx.fillStyle = this.mode === 'hunt' ? '#ff3a3a' : '#2a2238';
    ctx.fillRect(x - 3, y - 4, 2, 2); ctx.fillRect(x + 1, y - 4, 2, 2);
    ctx.restore();
    if (Vehicle.debug) {
      this.drawDebug(ctx);
      ctx.save(); ctx.fillStyle = this.mode === 'hunt' ? '#ff6060' : '#9cf0a0'; ctx.font = '8px monospace'; ctx.textAlign = 'center';
      ctx.fillText(this.mode, x, y - 11); ctx.restore();
    }
  }
}
