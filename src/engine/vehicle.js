// Simple Vehicle Model (Craig Reynolds, GDC 1999) — base class for everything that moves
// in the mini-games (see docs/ARCHITECTURE.md). Plain numbers instead of p5.Vector so the
// hot loops don't allocate vectors (docs/P5JS_BEST_PRACTICES.md §2.2).
//
// Behaviours are pure: they return a force {x, y} limited to maxForce and never apply it.
// applyBehaviors() (in subclasses) weights them and calls applyForce(); update() integrates.
// Units: pixels per frame, one update() per fixed 1/60 s step.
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
    this.angle = 0;                 // last heading, kept when the vehicle stops
    this.wanderTheta = Math.random() * Math.PI * 2;
    this.wanderDistance = 24; this.wanderRadius = 12; this.wanderJitter = .3;
  }

  // (a method, not a getter: Car keeps its own `speed` number)
  velocityMag(){ return Math.sqrt(this.vx * this.vx + this.vy * this.vy); }

  applyForce(fx, fy){ this.ax += fx / this.mass; this.ay += fy / this.mass; }

  update(){
    this.vx += this.ax; this.vy += this.ay;
    const s2 = this.vx * this.vx + this.vy * this.vy, m = this.maxSpeed;
    if (s2 > m * m) { const k = m / Math.sqrt(s2); this.vx *= k; this.vy *= k; }
    if (s2 > .0004) this.angle = Math.atan2(this.vy, this.vx);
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

  /* ---------- individual behaviours ---------- */

  seek(tx, ty){
    const dx = tx - this.x, dy = ty - this.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
    return this.steer(dx / d * this.maxSpeed, dy / d * this.maxSpeed);
  }

  flee(tx, ty){
    const dx = this.x - tx, dy = this.y - ty, d = Math.sqrt(dx * dx + dy * dy) || 1;
    return this.steer(dx / d * this.maxSpeed, dy / d * this.maxSpeed);
  }

  arrive(tx, ty, slowingDistance = 80){
    const dx = tx - this.x, dy = ty - this.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < .01) return this.steer(0, 0);
    const speed = d < slowingDistance ? this.maxSpeed * d / slowingDistance : this.maxSpeed;
    return this.steer(dx / d * speed, dy / d * speed);
  }

  // predicted future position of a moving target: p + v * T, with T proportional to distance
  predict(target, maxT = 30){
    const dx = target.x - this.x, dy = target.y - this.y;
    const T = Math.min(maxT, Math.sqrt(dx * dx + dy * dy) / (this.maxSpeed || 1));
    return {x: target.x + target.vx * T, y: target.y + target.vy * T};
  }

  pursue(target, maxT){ const p = this.predict(target, maxT); return this.seek(p.x, p.y); }
  evade(target, maxT){ const p = this.predict(target, maxT); return this.flee(p.x, p.y); }

  // wander: a point on a circle projected in front of the vehicle, nudged a little each step
  wander(){
    this.wanderTheta += (Math.random() * 2 - 1) * this.wanderJitter;
    const h = this.angle;
    const cx = this.x + Math.cos(h) * this.wanderDistance, cy = this.y + Math.sin(h) * this.wanderDistance;
    return this.seek(cx + Math.cos(h + this.wanderTheta) * this.wanderRadius, cy + Math.sin(h + this.wanderTheta) * this.wanderRadius);
  }

  // containment: when the vehicle gets closer than `margin` to the box, desire to go back inside
  boundaries(x0, y0, x1, y1, margin = 20){
    let dx = 0, dy = 0;
    if (this.x < x0 + margin) dx = this.maxSpeed; else if (this.x > x1 - margin) dx = -this.maxSpeed;
    if (this.y < y0 + margin) dy = this.maxSpeed; else if (this.y > y1 - margin) dy = -this.maxSpeed;
    if (!dx && !dy) return {x: 0, y: 0};
    return this.steer(dx || this.vx, dy || this.vy);
  }

  // obstacle avoidance: look ahead along the heading; steer sideways from the most threatening circle
  avoid(obstacles, lookahead = 40){
    const hx = Math.cos(this.angle), hy = Math.sin(this.angle), ahead = lookahead * (.4 + this.velocityMag() / (this.maxSpeed || 1));
    let best = null, bestT = Infinity, side = 0;
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i], ox = o.x - this.x, oy = o.y - this.y;
      const t = ox * hx + oy * hy;                // distance along forward axis
      if (t < 0 || t > ahead + o.r) continue;     // behind or too far: ignored (unlike flee)
      const lateral = ox * -hy + oy * hx, R = o.r + this.r;
      if (lateral * lateral > R * R || t >= bestT) continue;
      best = o; bestT = t; side = lateral;
    }
    if (!best) return {x: 0, y: 0};
    const s = side > 0 ? -1 : 1;                  // go to the other side of the obstacle
    return this.steer(hx * this.maxSpeed * .5 + -hy * s * this.maxSpeed, hy * this.maxSpeed * .5 + hx * s * this.maxSpeed);
  }

  /* ---------- group behaviours (neighbours come from a SpatialGrid query) ---------- */

  separate(neighbors, count, radius){
    let sx = 0, sy = 0, n = 0; const r2 = radius * radius;
    for (let i = 0; i < count; i++) {
      const o = neighbors[i]; if (o === this) continue;
      const dx = this.x - o.x, dy = this.y - o.y, d2 = dx * dx + dy * dy;
      if (d2 > 0 && d2 < r2) { sx += dx / d2; sy += dy / d2; n++; }   // weighted by 1/r
    }
    if (!n) return {x: 0, y: 0};
    const m = Math.sqrt(sx * sx + sy * sy) || 1;
    return this.steer(sx / m * this.maxSpeed, sy / m * this.maxSpeed);
  }

  align(neighbors, count, radius){
    let vx = 0, vy = 0, n = 0; const r2 = radius * radius;
    for (let i = 0; i < count; i++) {
      const o = neighbors[i]; if (o === this) continue;
      const dx = this.x - o.x, dy = this.y - o.y;
      if (dx * dx + dy * dy < r2) { vx += o.vx; vy += o.vy; n++; }
    }
    if (!n) return {x: 0, y: 0};
    const m = Math.sqrt(vx * vx + vy * vy) || 1;
    return this.steer(vx / m * this.maxSpeed, vy / m * this.maxSpeed);
  }

  cohere(neighbors, count, radius){
    let cx = 0, cy = 0, n = 0; const r2 = radius * radius;
    for (let i = 0; i < count; i++) {
      const o = neighbors[i]; if (o === this) continue;
      const dx = this.x - o.x, dy = this.y - o.y;
      if (dx * dx + dy * dy < r2) { cx += o.x; cy += o.y; n++; }
    }
    if (!n) return {x: 0, y: 0};
    return this.seek(cx / n, cy / n);
  }

  /* ---------- debug drawing (docs/P5JS_BEST_PRACTICES.md §3.4) ---------- */

  drawDebug(ctx, radius = 0){
    ctx.save();
    ctx.strokeStyle = 'rgba(120,255,160,.8)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.x + this.vx * 8, this.y + this.vy * 8); ctx.stroke();
    if (radius) { ctx.strokeStyle = 'rgba(255,220,120,.35)'; ctx.beginPath(); ctx.arc(this.x, this.y, radius, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
}
