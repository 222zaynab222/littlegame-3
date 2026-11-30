import {Vehicle} from '../../engine/vehicle.js';

const SPACING = 7;

// A body segment: Arrival toward a point just behind the segment before it
// (Leader Following, one leader per segment, which makes the whole chain slither).
export class SerpentSegment extends Vehicle{
  constructor(leader){
    super(leader.x - Math.cos(leader.angle) * SPACING, leader.y - Math.sin(leader.angle) * SPACING);
    this.leader = leader; this.angle = leader.angle;
    this.maxSpeed = 3.2; this.maxForce = .7; this.r = 5;
  }

  applyBehaviors(){
    const l = this.leader;
    const f = this.arrive(l.x - Math.cos(l.angle) * SPACING, l.y - Math.sin(l.angle) * SPACING, 10);
    this.applyForce(f.x, f.y);
  }

  show(ctx, i, n){
    ctx.save();
    const s = Math.max(2, Math.round(5 - i / n * 3)), x = Math.round(this.x), y = Math.round(this.y);
    ctx.globalAlpha = .85 - i / n * .45;
    ctx.fillStyle = i % 2 ? '#b8a0e0' : '#a48ad0';
    ctx.fillRect(x - s, y - s, s * 2, s * 2);
    ctx.restore();
  }
}
