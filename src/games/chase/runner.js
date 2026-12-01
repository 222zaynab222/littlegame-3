import {Player} from '../../engine/player.js';
import {Vehicle} from '../../engine/vehicle.js';
import {drawMiniZay} from '../../character/miniZay.js';

const GRAVITY = .5, JUMP = 9.6, MAX_FALL = 11;

// The player in the final chase: a platformer body. Running is keyboard steering on x
// (desired velocity − velocity, limited to maxForce); jumping is an impulse; gravity is a force.
// x = centre, y = feet; the collision box is w × h.
export class Runner extends Player{
  constructor(x, y){
    super(x, y);
    this.maxSpeed = 3.2; this.maxForce = .45; this.w = 16; this.h = 40;
    this.onGround = false; this.safeX = x; this.hurt = 0;
  }

  applyBehaviors(keys){
    const d = Player.input(keys);
    this.applyForce(Math.max(-this.maxForce, Math.min(this.maxForce, d.x * this.maxSpeed - this.vx)), 0);
    this.applyForce(0, GRAVITY);
    if (!(keys.arrowup || keys.w || keys.z || keys[' ']) && this.vy < -3) this.vy *= .6;   // short hop when the key is released
  }

  jump(){ if (this.onGround) { this.applyForce(0, -JUMP); this.onGround = false; return true; } return false; }

  // own integration: horizontal speed is limited, vertical speed only by the fall limit
  update(level){
    this.vx = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.vx + this.ax));
    this.vy = Math.min(MAX_FALL, this.vy + this.ay);
    this.ax = 0; this.ay = 0;
    level.move(this);
    if (this.onGround) this.safeX = this.x;
    if (this.hurt > 0) this.hurt--;
  }

  show(ctx, sprites, t, camX){
    if (this.hurt && Math.floor(this.hurt / 4) % 2) return;
    ctx.save();
    drawMiniZay(ctx, sprites, {x: this.x - camX, y: this.y, vx: this.vx || .3, vy: 0}, 46, t);
    ctx.restore();
    if (Vehicle.debug) { ctx.save(); ctx.strokeStyle = '#9cf0a0'; ctx.strokeRect(this.x - camX - this.w / 2, this.y - this.h, this.w, this.h); ctx.restore(); }
  }
}
