import {Vehicle} from '../../engine/vehicle.js';

// A tombstone: an obstacle, so a Vehicle that doesn't move (maxSpeed 0, see ARCHITECTURE.md §1.2).
// Souls and the reaper steer around it with avoid(); the shepherd is pushed out of it.
export class Tombstone extends Vehicle{
  constructor(x, y, style){
    super(x, y);
    this.maxSpeed = 0; this.maxForce = 0;
    this.style = style; this.r = style === 2 ? 12 : 9;
  }

  // keep a moving circle out of the stone (positional correction)
  pushOut(v, r){
    const dx = v.x - this.x, dy = v.y - this.y, R = this.r + r, d2 = dx * dx + dy * dy;
    if (d2 >= R * R || d2 === 0) return;
    const d = Math.sqrt(d2), k = (R - d) / d;
    v.x += dx * k; v.y += dy * k;
  }

  show(ctx){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - this.r, y + 4, this.r * 2, 4);
    ctx.fillStyle = '#5a5a66'; ctx.strokeStyle = '#2a2a34';
    if (this.style === 0) { ctx.fillRect(x - 6, y - 12, 12, 17); ctx.fillRect(x - 5, y - 14, 10, 2); ctx.fillStyle = '#3a3a46'; ctx.fillRect(x - 3, y - 8, 6, 1); ctx.fillRect(x - 3, y - 5, 6, 1); }
    else if (this.style === 1) { ctx.fillRect(x - 2, y - 16, 4, 21); ctx.fillRect(x - 7, y - 11, 14, 4); }
    else { ctx.fillStyle = '#4a4a56'; ctx.fillRect(x - 12, y - 6, 24, 11); ctx.fillStyle = '#6a6a76'; ctx.fillRect(x - 11, y - 7, 22, 3); ctx.fillStyle = '#3a3a46'; ctx.fillRect(x - 1, y - 4, 2, 7); }
    ctx.fillStyle = '#3a5a32'; ctx.fillRect(x - this.r + 1, y + 4, 3, 1); ctx.fillRect(x + this.r - 4, y + 4, 2, 1);
    ctx.restore();
    if (Vehicle.debug) { ctx.save(); ctx.strokeStyle = 'rgba(255,120,120,.5)'; ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  }
}
