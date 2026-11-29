// Simple Vehicle Model (Craig Reynolds, GDC 1999) — base class for everything that moves
// in the mini-games (see docs/ARCHITECTURE.md). Plain numbers instead of p5.Vector so the
// hot loops don't allocate (docs/P5JS_BEST_PRACTICES.md §2.2).
//
// Behaviours are pure: they return a force {x, y} limited to maxForce.
// applyBehaviors() (in subclasses) weights them and calls applyForce(); update() integrates.
export class Vehicle{
  static debug = false;

  constructor(x, y){
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.ax = 0; this.ay = 0;
    this.mass = 1;
    this.maxSpeed = 4;
    this.maxForce = .2;
    this.r = 8;
  }

  applyForce(fx, fy){ this.ax += fx / this.mass; this.ay += fy / this.mass; }

  update(){
    this.vx += this.ax; this.vy += this.ay;
    const s2 = this.vx * this.vx + this.vy * this.vy, m = this.maxSpeed;
    if (s2 > m * m) { const k = m / Math.sqrt(s2); this.vx *= k; this.vy *= k; }
    this.x += this.vx; this.y += this.vy;
    this.ax = 0; this.ay = 0;
  }

  // steering = limit(desired - velocity, maxForce)
  steer(desiredX, desiredY){
    let fx = desiredX - this.vx, fy = desiredY - this.vy;
    const f2 = fx * fx + fy * fy, m = this.maxForce;
    if (f2 > m * m) { const k = m / Math.sqrt(f2); fx *= k; fy *= k; }
    return {x: fx, y: fy};
  }

  seek(tx, ty){
    const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1;
    return this.steer(dx / d * this.maxSpeed, dy / d * this.maxSpeed);
  }

  flee(tx, ty){ const f = this.seek(tx, ty); f.x = -f.x; f.y = -f.y; return f; }

  arrive(tx, ty, slowingDistance = 80){
    const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1;
    const speed = d < slowingDistance ? this.maxSpeed * d / slowingDistance : this.maxSpeed;
    return this.steer(dx / d * speed, dy / d * speed);
  }
}
