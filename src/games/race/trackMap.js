// Reads a track picture (1280×720) and works out, at game size (640×360):
//  - the surface of every pixel: sand, road or kerb
//  - the finish line (found from the black & white checker pixels)
//  - the progress field: how far along the lap each road pixel is, measured by
//    walking the road from the finish line. It gives lap counting, race positions,
//    the fitness of the learning cars, and a flow field ("which way is forward").
// Pure logic (no DOM), so it also runs in the offline trainer.
export const SAND = 0, ROAD = 1, KERB = 2;
export const TRACK_W = 640, TRACK_H = 360;

function classify(r, g, b){
  if (r > 200 && g > 200 && b > 200) return KERB;                        // white kerb / edge line
  if (r > 170 && g < 130 && b > 50 && b < 150 && r - g > 80) return KERB; // red kerb
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (b >= r && b >= g && b - g < 50 && mx < 205 && mn > 60) return ROAD; // grey-violet asphalt
  return SAND;
}

export class TrackMap{
  // surface: one byte per game pixel (SAND / ROAD / KERB) · finish: the finish line (see findFinishLine)
  constructor(surface, finish){
    this.w = TRACK_W; this.h = TRACK_H;
    this.surface = surface;
    this.finish = finish;
    if (finish) this.buildProgress();
  }

  // from the track picture's pixels (offline tool: browsers block pixel reading when the game is opened as a file)
  // rgba: pixels of the full picture, 4 bytes each · hint: rough forward direction {x, y} at the finish line
  static fromPixels(rgba, srcW, srcH, hint){
    const t = new TrackMap(new Uint8Array(TRACK_W * TRACK_H), null);
    t.readSurface(rgba, srcW, srcH);
    t.cleanUp();
    t.findFinishLine(rgba, srcW, srcH, hint);
    t.buildProgress();
    return t;
  }

  // from precomputed data (src/games/race/trackData.js): the surface is run-length encoded
  static fromData(data){
    const surface = new Uint8Array(TRACK_W * TRACK_H);
    let i = 0;
    for (const run of data.surface.split('.')) {
      if (!run) continue;
      const v = +run[0], n = parseInt(run.slice(1), 36);
      surface.fill(v, i, i + n); i += n;
    }
    return new TrackMap(surface, data.finish);
  }

  toData(){
    let out = '', v = this.surface[0], n = 0;
    for (let i = 0; i <= this.surface.length; i++) {
      if (i < this.surface.length && this.surface[i] === v) { n++; continue; }
      out += v + n.toString(36) + '.';
      v = this.surface[i]; n = 1;
    }
    const f = this.finish, r = x => Math.round(x * 1e4) / 1e4;
    return {finish: {x: r(f.x), y: r(f.y), ux: r(f.ux), uy: r(f.uy), nx: r(f.nx), ny: r(f.ny), tPos: f.tPos, tNeg: f.tNeg}, surface: out};
  }

  readSurface(rgba, srcW, srcH){
    const {w, h} = this, sx = srcW / w, sy = srcH / h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
        const k = ((y * sy + j) * srcW + (x * sx + i)) * 4;
        r += rgba[k]; g += rgba[k + 1]; b += rgba[k + 2]; n++;
      }
      this.surface[y * w + x] = classify(r / n, g / n, b / n);
    }
  }

  // fill small holes in the road (painted dashes, checker squares) and
  // remove small road-coloured specks in the sand (tombstones, bits of kerb art)
  cleanUp(){
    const s = this.surface;
    this.components(i => s[i] === SAND, cells => { if (cells.length < 60) for (const c of cells) s[c] = ROAD; });
    this.components(i => s[i] !== SAND, cells => { if (cells.length < 400) for (const c of cells) s[c] = SAND; });
  }

  components(isMember, onComponent){
    const {w, h} = this, seen = new Uint8Array(w * h), queue = new Int32Array(w * h);
    for (let start = 0; start < w * h; start++) {
      if (seen[start] || !isMember(start)) continue;
      let head = 0, tail = 0; queue[tail++] = start; seen[start] = 1;
      const cells = [];
      while (head < tail) {
        const c = queue[head++]; cells.push(c);
        const x = c % w, y = (c / w) | 0;
        if (x > 0 && !seen[c - 1] && isMember(c - 1)) { seen[c - 1] = 1; queue[tail++] = c - 1; }
        if (x < w - 1 && !seen[c + 1] && isMember(c + 1)) { seen[c + 1] = 1; queue[tail++] = c + 1; }
        if (y > 0 && !seen[c - w] && isMember(c - w)) { seen[c - w] = 1; queue[tail++] = c - w; }
        if (y < h - 1 && !seen[c + w] && isMember(c + w)) { seen[c + w] = 1; queue[tail++] = c + w; }
      }
      onComponent(cells);
    }
  }

  // dark checker pixels lying on the road → principal axis = the line
  findFinishLine(rgba, srcW, srcH, hint){
    const sx = srcW / this.w, sy = srcH / this.h;
    let n = 0, mx = 0, my = 0;
    const pts = [];
    for (let y = 0; y < srcH; y++) for (let x = 0; x < srcW; x++) {
      const k = (y * srcW + x) * 4, r = rgba[k], g = rgba[k + 1], b = rgba[k + 2];
      if (r < 80 && g < 70 && b < 100 && this.surface[((y / sy) | 0) * this.w + ((x / sx) | 0)] !== SAND) {
        pts.push(x / sx, y / sy); mx += x / sx; my += y / sy; n++;
      }
    }
    if (n < 20) throw new Error('finish line not found');
    mx /= n; my /= n;
    let cxx = 0, cxy = 0, cyy = 0;
    for (let i = 0; i < pts.length; i += 2) { const dx = pts[i] - mx, dy = pts[i + 1] - my; cxx += dx * dx; cxy += dx * dy; cyy += dy * dy; }
    const a = .5 * Math.atan2(2 * cxy, cxx - cyy), ux = Math.cos(a), uy = Math.sin(a);
    let tmin = Infinity, tmax = -Infinity;
    for (let i = 0; i < pts.length; i += 2) { const t = (pts[i] - mx) * ux + (pts[i + 1] - my) * uy; if (t < tmin) tmin = t; if (t > tmax) tmax = t; }
    let nx = -uy, ny = ux;
    if (nx * hint.x + ny * hint.y < 0) { nx = -nx; ny = -ny; }
    const mid = (tmin + tmax) / 2;
    const f = this.finish = {x: mx + ux * mid, y: my + uy * mid, ux, uy, nx, ny};
    // the line must close the whole asphalt: extend it on both sides until the asphalt ends
    const extent = sign => {
      let last = 0, miss = 0;
      const limit = (sign > 0 ? tmax - mid : mid - tmin) + 22;   // never much further than the checker itself
      for (let k = 1; k < limit && miss < 3; k++) {
        // look 4 px either side of the line (the white checker squares themselves count as kerb)
        const px = f.x + sign * ux * k, py = f.y + sign * uy * k;
        const road = this.surfaceAt(px + nx * 4, py + ny * 4) === ROAD || this.surfaceAt(px - nx * 4, py - ny * 4) === ROAD;
        if (!road) miss++; else { miss = 0; last = k; }
      }
      return last + 3;
    };
    f.tPos = extent(1); f.tNeg = extent(-1);
  }

  onLine(t){ return t <= this.finish.tPos && t >= -this.finish.tNeg; }

  // distance from every asphalt pixel to the nearest kerb/sand (used to keep paths in the middle of the road)
  wallDistance(){
    const {w, h} = this, N = w * h, dist = new Int32Array(N).fill(-1), queue = new Int32Array(N);
    let head = 0, tail = 0;
    for (let c = 0; c < N; c++) if (this.surface[c] !== ROAD) { dist[c] = 0; queue[tail++] = c; }
    while (head < tail) {
      const c = queue[head++], x = c % w, y = (c / w) | 0, d = dist[c] + 1;
      if (x > 0 && dist[c - 1] < 0) { dist[c - 1] = d; queue[tail++] = c - 1; }
      if (x < w - 1 && dist[c + 1] < 0) { dist[c + 1] = d; queue[tail++] = c + 1; }
      if (y > 0 && dist[c - w] < 0) { dist[c - w] = d; queue[tail++] = c - w; }
      if (y < h - 1 && dist[c + w] < 0) { dist[c + w] = d; queue[tail++] = c + w; }
    }
    return dist;
  }

  // walk the asphalt from just past the finish line (Dial's algorithm). Steps near the edges cost more,
  // so the shortest paths run down the middle and the flow field points along the road.
  // Kerbs are not walked (they can join both sides of the line); they copy the nearest asphalt value.
  buildProgress(){
    const {w, h} = this, N = w * h, f = this.finish, s = this.surface;
    const cost = new Int32Array(N).fill(-1), barrier = new Uint8Array(N);
    const wall = this.wall = this.wallDistance(), weight = new Int32Array(N);
    for (let c = 0; c < N; c++) weight[c] = Math.round(10 * (1 + 8 / (1 + wall[c])));
    const buckets = [[]];
    for (let c = 0; c < N; c++) {
      if (s[c] !== ROAD) continue;
      const dx = (c % w) + .5 - f.x, dy = ((c / w) | 0) + .5 - f.y;
      const t = dx * f.ux + dy * f.uy, d = dx * f.nx + dy * f.ny;
      if (!this.onLine(t)) continue;
      if (Math.abs(d) <= 1) barrier[c] = 1;
      else if (d > 0 && d <= 2.5) { cost[c] = 0; buckets[0].push(c); }
    }
    const steps = [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 3], [1, -1, 3], [-1, 1, 3], [-1, -1, 3]];
    for (let k = 0; k < buckets.length; k++) {
      const bucket = buckets[k];
      if (!bucket) continue;
      for (let q = 0; q < bucket.length; q++) {
        const c = bucket[q];
        if (cost[c] !== k) continue;
        const x = c % w, y = (c / w) | 0;
        for (const [ox, oy, sc] of steps) {
          const nx = x + ox, ny = y + oy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const nc = ny * w + nx;
          if (s[nc] !== ROAD || barrier[nc]) continue;
          const nk = k + sc * weight[nc];
          if (cost[nc] === -1 || nk < cost[nc]) { cost[nc] = nk; (buckets[nk] || (buckets[nk] = [])).push(nc); }
        }
      }
      buckets[k] = null;
    }
    // lap length = progress of the road just behind the line
    let sum = 0, cnt = 0;
    for (let c = 0; c < N; c++) {
      if (cost[c] < 0) continue;
      const dx = (c % w) + .5 - f.x, dy = ((c / w) | 0) + .5 - f.y;
      const t = dx * f.ux + dy * f.uy, d = dx * f.nx + dy * f.ny;
      if (this.onLine(t) && d < -1 && d >= -3) { sum += cost[c]; cnt++; }
    }
    if (!cnt) throw new Error('track loop not closed');
    // costs are in tenths of half-pixels, weighted; scale so the middle of the road ≈ 1 per pixel
    const unit = 20 * (1 + 8 / (1 + this.medianWidth(wall)));
    this.lapLength = sum / cnt / unit;
    this.progress = new Float32Array(N);
    for (let c = 0; c < N; c++) this.progress[c] = barrier[c] ? 0 : cost[c] < 0 ? -1 : cost[c] / unit;
    // kerbs (and asphalt specks the walk missed) copy the value of the nearest walked asphalt
    const queue = new Int32Array(N);
    let head = 0, tail = 0;
    for (let c = 0; c < N; c++) if (this.progress[c] >= 0) queue[tail++] = c;
    while (head < tail) {
      const c = queue[head++], x = c % w, y = (c / w) | 0, v = this.progress[c];
      for (const nc of [x > 0 ? c - 1 : -1, x < w - 1 ? c + 1 : -1, y > 0 ? c - w : -1, y < h - 1 ? c + w : -1]) {
        if (nc < 0 || s[nc] === SAND || this.progress[nc] >= 0) continue;
        this.progress[nc] = v; queue[tail++] = nc;
      }
    }
  }

  medianWidth(wall){
    let max = 0;
    for (let c = 0; c < wall.length; c++) if (wall[c] > max) max = wall[c];
    return max * .8;   // typical distance from the centre of the road to its edge
  }

  surfaceAt(x, y){
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return SAND;
    return this.surface[(y | 0) * this.w + (x | 0)];
  }
  progressAt(x, y){
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return -1;
    return this.progress[(y | 0) * this.w + (x | 0)];
  }

  // distance to the sand along a ray (the cars' sensors)
  ray(x, y, angle, max){
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let d = 3; d < max; d += 3) if (this.surfaceAt(x + c * d, y + s * d) === SAND) return d;
    return max;
  }

  // direction in which progress increases around (x, y) — the flow field; null off the road
  flowAngle(x, y, radius = 6){
    const p = this.progressAt(x, y);
    if (p < 0) return null;
    const L = this.lapLength;
    let fx = 0, fy = 0;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a);
      const q = this.progressAt(x + c * radius, y + s * radius);
      if (q < 0) continue;
      let d = q - p;
      if (d > L / 2) d -= L; else if (d < -L / 2) d += L;
      if (d > 0) { fx += c * d; fy += s * d; }
    }
    return fx || fy ? Math.atan2(fy, fx) : null;
  }

  // the middle of the road at about the same point of the lap as (x, y) — where lost cars are put back
  centreNear(x, y){
    const p0 = this.progressAt(x, y), L = this.lapLength;
    let best = null, bestWall = -1;
    for (let dy = -26; dy <= 26; dy += 2) for (let dx = -26; dx <= 26; dx += 2) {
      const px = x + dx, py = y + dy;
      if (this.surfaceAt(px, py) !== ROAD) continue;
      const p = this.progressAt(px, py);
      let d = Math.abs(p - p0); if (d > L / 2) d = L - d;
      const wall = this.wall[(py | 0) * this.w + (px | 0)];
      if (p >= 0 && (p0 < 0 || d < 14) && wall > bestWall) { bestWall = wall; best = {x: px, y: py}; }
    }
    return best || {x, y};
  }

  // starting grid: two columns behind the line, facing forward
  gridSlot(i){
    const f = this.finish, row = i >> 1, side = i % 2 ? 1 : -1, angle = Math.atan2(f.ny, f.nx);
    const half = Math.min(f.tPos, f.tNeg);
    for (let spread = .35; spread >= 0; spread -= .05) {
      const back = 12 + row * 20 + (i % 2) * 8, t = side * half * spread;
      const x = f.x - f.nx * back + f.ux * t, y = f.y - f.ny * back + f.uy * t;
      if (this.surfaceAt(x, y) === ROAD && this.progressAt(x, y) >= 0) return {x, y, angle};
    }
    return {x: f.x - f.nx * 12, y: f.y - f.ny * 12, angle};
  }
}
