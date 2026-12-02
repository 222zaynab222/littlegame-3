import {Vehicle} from '../../engine/vehicle.js';
import {SAND, KERB} from './trackMap.js';

// Sensors: 7 rays fanned out in front of the car
export const RAY_ANGLES = [-1.4, -.75, -.35, 0, .35, .75, 1.4];
export const RAY_MAX = 110;
export const BRAIN_LAYERS = [RAY_ANGLES.length + 2, 12, 2];   // rays + speed + direction → steer, throttle
export const STEP = 1 / 60;                                     // fixed physics step (race and training)

// A top-down race car. Driven by the keyboard (player), a neural network (learned driver)
// or the flow field (autopilot fallback). Its lap progress comes from the TrackMap.
export class Car extends Vehicle{
  constructor(type, brain = null){
    super(0, 0);
    this.type = type; this.brain = brain;
    this.maxSpeed = type.maxSpeed; this.accel = type.accel; this.turn = type.turn;
    this.speedScale = 1;          // rivals get slightly slower/faster cars depending on the level
    this.r = 5;
    this.angle = 0; this.speed = 0;
    this.steer = 0; this.throttle = 0;
    this.rays = new Float64Array(RAY_ANGLES.length);
    this.inputs = new Float64Array(BRAIN_LAYERS[0]);
  }

  place(slot, track){
    this.x = slot.x; this.y = slot.y; this.angle = slot.angle;
    this.speed = 0; this.vx = 0; this.vy = 0; this.steer = 0; this.throttle = 0;
    const p = track.progressAt(this.x, this.y), L = track.lapLength;
    this.lastP = p < 0 ? 0 : p;
    this.laps = this.lastP > L / 2 ? -1 : 0;   // the grid is behind the line
    this.total = this.laps * L + this.lastP;
    this.best = this.total;
    this.alive = true; this.finished = false; this.finishTime = 0;
    this.time = 0; this.sinceBest = 0; this.offroad = 0;
    this.safe = {x: this.x, y: this.y, angle: this.angle, total: this.total};
  }

  // fills this.inputs from the sensors
  sense(track){
    for (let i = 0; i < RAY_ANGLES.length; i++) {
      this.rays[i] = track.ray(this.x, this.y, this.angle + RAY_ANGLES[i], RAY_MAX);
      this.inputs[i] = this.rays[i] / RAY_MAX;
    }
    this.inputs[RAY_ANGLES.length] = this.speed / this.maxSpeed;
    const flow = track.flowAngle(this.x, this.y);
    this.inputs[RAY_ANGLES.length + 1] = flow === null ? 0 : angleDiff(flow, this.angle) / Math.PI;
  }

  // neural network driver
  think(track){
    this.sense(track);
    const out = this.brain.predict(this.inputs);
    this.steer = out[0];
    this.throttle = out[1] * .6 + .4;   // −0.2 (brake) … 1 (full throttle)
  }

  // rule-based driver: follow the flow field a bit ahead of the car
  autopilot(track){
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    const look = 14 + Math.max(0, this.speed) * .18;
    let flow = track.flowAngle(this.x + c * look, this.y + s * look, 8);
    if (flow === null) flow = track.flowAngle(this.x, this.y, 8);
    if (flow === null) {   // off the road: head back to where it was fine
      const d = angleDiff(Math.atan2(this.safe.y - this.y, this.safe.x - this.x), this.angle);
      this.steer = Math.max(-1, Math.min(1, d * 2)); this.throttle = .7; return;
    }
    const d = angleDiff(flow, this.angle);
    this.steer = Math.max(-1, Math.min(1, d * 1.5));
    // slow down when the road far ahead turns a lot
    const far = 30 + Math.max(0, this.speed) * .35;
    const bend = track.flowAngle(this.x + c * far, this.y + s * far, 8);
    const turn = Math.max(Math.abs(d), bend === null ? .8 : Math.abs(angleDiff(bend, this.angle)));
    this.throttle = this.speed > this.maxSpeed * (1 - Math.min(.65, turn * .7)) ? -.3 : 1;
  }

  // mouse driving (the easy mode): the car seeks the cursor like a steering-behaviour vehicle —
  // turn toward it, slow down in sharp turns, and arrive (ease off) when it is close
  mouse(target){
    if (!target) { this.steer = 0; this.throttle = 0; return; }
    const dx = target.x - this.x, dy = target.y - this.y, dist = Math.sqrt(dx * dx + dy * dy);
    const d = angleDiff(Math.atan2(dy, dx), this.angle);
    this.steer = Math.max(-1, Math.min(1, d * 2.5));
    // arrive: the wanted speed grows with the distance to the cursor, and drops in sharp turns
    const wanted = this.maxSpeed * Math.min(1, Math.max(0, dist - 12) / 40) * (Math.abs(d) > 1.4 ? .4 : 1 - Math.abs(d) * .25);
    this.throttle = this.speed > wanted + 8 ? -.6 : this.speed < wanted ? 1 : .2;
  }

  keyboard(keys){
    this.steer = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0);
    this.throttle = (keys.arrowup || keys.w ? 1 : 0) - (keys.arrowdown || keys.s ? 1 : 0);
  }

  update(dt, track){
    const surf = track.surfaceAt(this.x, this.y);
    // `easy` (mouse driving): the sand slows you down much less
    const sandTop = this.easy ? .7 : .38, sandDrag = this.easy ? .9 : 2.2;
    const top = this.maxSpeed * this.speedScale * (surf === SAND ? sandTop : surf === KERB ? .92 : 1);
    const t = Math.max(-1, Math.min(1, this.throttle));
    this.speed += (t >= 0 ? t * this.accel : t * this.accel * 1.6) * dt;
    this.speed -= this.speed * (surf === SAND ? sandDrag : .35) * dt;           // rolling drag
    if (this.speed > top) this.speed += (top - this.speed) * Math.min(1, 5 * dt);
    if (this.speed < -top * .35) this.speed = -top * .35;
    // steering needs speed, and is a little softer flat out
    const grip = Math.min(1, Math.abs(this.speed) / 45) * (1 - .3 * Math.min(1, Math.abs(this.speed) / this.maxSpeed));
    this.angle += Math.max(-1, Math.min(1, this.steer)) * this.turn * grip * dt * Math.sign(this.speed || 1);
    this.vx = Math.cos(this.angle) * this.speed; this.vy = Math.sin(this.angle) * this.speed;
    this.x = Math.max(3, Math.min(track.w - 3, this.x + this.vx * dt));
    this.y = Math.max(3, Math.min(track.h - 3, this.y + this.vy * dt));
    this.time += dt;
    this.trackProgress(dt, track);
  }

  trackProgress(dt, track){
    const p = track.progressAt(this.x, this.y), L = track.lapLength;
    if (p >= 0) {
      if (this.lastP > L * .75 && p < L * .25) this.laps++;
      else if (this.lastP < L * .25 && p > L * .75) this.laps--;
      this.lastP = p;
      this.total = this.laps * L + p;
    }
    if (this.total > this.best + 1) { this.best = this.total; this.sinceBest = 0; } else this.sinceBest += dt;
    if (track.surfaceAt(this.x, this.y) === SAND) this.offroad += dt;
    else { this.offroad = 0; if (p >= 0 && this.total >= this.safe.total) { this.safe.x = this.x; this.safe.y = this.y; this.safe.angle = this.angle; this.safe.total = this.total; } }
  }

  // put a lost car back on the road where it last was fine
  respawn(track){
    const p = track.centreNear(this.safe.x, this.safe.y);
    this.x = p.x; this.y = p.y;
    const a = track.flowAngle(this.x, this.y, 8);
    this.angle = a === null ? this.safe.angle : a;
    this.speed = 0; this.offroad = 0; this.sinceBest = 0;
  }
}

export function angleDiff(a, b){
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}
