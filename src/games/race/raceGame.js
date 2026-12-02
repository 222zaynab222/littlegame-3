import {Car, STEP} from './car.js';
import {CAR_TYPES} from './carTypes.js';
import {TRACKS, trackMap, loadDriverBrain} from './tracks.js';
import {drawCar} from './carSprites.js';
import {SAND} from './trackMap.js';
import {text, panel} from '../../ui/draw.js';

export const LAPS = 3;
const RIVAL_PACE = [.84, .88, .92, .96, 1];   // rival speed per level
const EASY_SLOWER = .16;                       // mouse driving (easy): the rivals are a little slower

// Race Cars: you against three self-driving rivals on one of the five circuits.
export class RaceGame{
  constructor(ctx, assets){
    this.ctx = ctx; this.assets = assets;
    this.state = 'idle';   // countdown · race · results
    this.mouse = null;     // cursor position on the track (set by main.js)
  }

  // control: 'mouse' (easy: the car follows the cursor) or 'keyboard' (precise: arrows / WASD)
  start(trackIndex, carIndex, control = 'mouse'){
    this.trackIndex = trackIndex; this.carIndex = carIndex; this.control = control;
    this.track = trackMap(trackIndex);
    this.brain = loadDriverBrain();
    this.setup();
  }

  setup(){
    const track = this.track;
    this.player = new Car(CAR_TYPES[this.carIndex]);
    this.player.label = 'YOU';
    this.player.easy = this.control === 'mouse';
    this.rivals = CAR_TYPES.filter((_, i) => i !== this.carIndex).map((type, i) => {
      const car = new Car(type, this.brain ? this.brain.copy() : null);
      car.label = type.name;
      car.speedScale = RIVAL_PACE[this.trackIndex] + i * .02 - (this.control === 'mouse' ? EASY_SLOWER : 0);
      return car;
    });
    this.cars = [...this.rivals, this.player];
    this.cars.forEach((car, i) => car.place(track.gridSlot(i), track));
    this.countdown = 3.5; this.clock = 0; this.acc = 0; this.finishOrder = []; this.endTimer = 0;
    this.state = 'countdown';
  }

  update(dt, keys){
    if (this.state === 'countdown') { this.countdown -= dt; if (this.countdown <= 0) this.state = 'race'; return; }
    if (this.state !== 'race') return;
    this.acc += dt;
    while (this.acc >= STEP) { this.acc -= STEP; this.step(keys); }
    // the race is over when you have done your 3 laps, or when all the other cars have done theirs
    if (this.player.finished || this.rivals.every(c => c.finished)) { this.endTimer += dt; if (this.endTimer > 1.6) this.state = 'results'; }
  }

  step(keys){
    const track = this.track, goal = LAPS * track.lapLength;
    this.clock += STEP;
    for (const car of this.cars) {
      if (car === this.player && !car.finished) {
        if (this.control === 'mouse') car.mouse(this.mouse); else car.keyboard(keys);
        if (keys.r && car.offroad > .3) car.respawn(track);
      } else if (car.brain) car.think(track);
      else car.autopilot(track);
      car.update(STEP, track);
      if (car !== this.player && (car.offroad > 1.2 || car.sinceBest > 3.5)) car.respawn(track);
      if (!car.finished && car.total >= goal) {
        car.finished = true; car.finishTime = this.clock; this.finishOrder.push(car);
        if (car === this.player && this.brain) car.brain = this.brain.copy();   // the AI drives you after the line
      }
    }
    this.collide();
  }

  // cars bump into each other instead of driving through
  collide(){
    const cars = this.cars;
    for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
      const a = cars[i], b = cars[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, min = a.r + b.r;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), push = (min - d) / 2, nx = dx / d, ny = dy / d;
      a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      a.speed *= .92; b.speed *= .92;
    }
  }

  // places: finished cars by time, then by distance covered
  standings(){
    const rest = this.cars.filter(c => !c.finished).sort((a, b) => b.total - a.total);
    return [...this.finishOrder, ...rest];
  }

  // returns what main.js should do: 'exit', 'won', 'lost' or null
  key(k){
    if (k === 'escape') return 'exit';
    if (this.state === 'results' && (k === 'enter' || k === 'e' || k === ' ')) return this.standings()[0] === this.player ? 'won' : 'lost';
    return null;
  }

  draw(){
    const c = this.ctx, image = this.assets.tracks[this.trackIndex];
    if (image && image.complete) c.drawImage(image, 0, 0, 640, 360); else { c.fillStyle = '#b89060'; c.fillRect(0, 0, 640, 360); }
    if (this.state === 'idle') { text(c, 'Preparing the track...', 320, 180, 14, '#ffe2a1', 'center', true); return; }
    for (const car of this.cars) drawCar(c, car.type.colors, car.x, car.y, car.angle);
    // little arrow above the player
    const p = this.player;
    c.fillStyle = '#ffe28a'; c.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 14, 5, 2); c.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 12, 3, 2);
    this.drawHud();
    if (this.state === 'countdown') {
      const n = Math.ceil(this.countdown - .5);
      text(c, n > 0 ? String(n) : 'GO!', 320, 170, 52, n > 0 ? '#ffe396' : '#f36865', 'center', true);
    }
    // mouse mode: a little target where the car is heading
    if (this.control === 'mouse' && this.mouse && this.state !== 'results') {
      const mx = Math.round(this.mouse.x), my = Math.round(this.mouse.y);
      c.fillStyle = 'rgba(255,226,138,.85)'; c.fillRect(mx - 6, my, 4, 1); c.fillRect(mx + 3, my, 4, 1); c.fillRect(mx, my - 6, 1, 4); c.fillRect(mx, my + 3, 1, 4);
    }
    if (this.state === 'race' && !p.finished && this.rivals.every(r => r.finished)) text(c, 'The other cars have finished!', 320, 170, 20, '#ed6c72', 'center', true);
    if (this.state === 'race' && p.offroad > 1.5 && !p.finished) text(c, 'In the sand! R · back on the track', 320, 340, 11, '#ffd0a0', 'center', true);
    if (this.state === 'results') this.drawResults();
  }

  drawHud(){
    const c = this.ctx, p = this.player, L = this.track.lapLength;
    const lap = Math.max(1, Math.min(LAPS, Math.floor(p.total / L) + 1));
    const place = this.standings().indexOf(p) + 1;
    panel(c, 6, 6, 146, 50, 'rgba(20,10,26,.82)', '#c9a24a');
    text(c, TRACKS[this.trackIndex].name, 14, 21, 10, '#ffe2a1', 'left', true);
    text(c, `LAP ${lap}/${LAPS}`, 14, 37, 11, '#f6e5b0', 'left');
    text(c, `${place}${['st', 'nd', 'rd', 'th'][place - 1]} / 4`, 144, 37, 11, place === 1 ? '#ffd86c' : '#f6e5b0', 'right', true);
    text(c, formatTime(this.clock), 14, 51, 9, '#bfb39a', 'left');
    text(c, this.control === 'mouse' ? 'MOUSE · your car follows the cursor' : 'KEYBOARD · ▲ speed up  ▼ brake  ◀ ▶ turn', 632, 352, 9, '#f1d1d2', 'right');
  }

  drawResults(){
    const c = this.ctx, order = this.standings(), won = order[0] === this.player;
    c.fillStyle = 'rgba(10,5,15,.82)'; c.fillRect(0, 0, 640, 360);
    text(c, won ? 'YOU WIN!' : 'YOU LOSE!', 320, 78, 32, won ? '#ffd86c' : '#ed6c72', 'center', true);
    text(c, won ? 'The mansion lets you pass...' : 'The ghosts are laughing at you!', 320, 104, 12, '#e4cbd5');
    panel(c, 170, 124, 300, 120, '#25162e', '#a56875');
    text(c, 'RESULTS', 320, 146, 14, '#ffe3a4', 'center', true);
    order.forEach((car, i) => {
      const y = 168 + i * 18, me = car === this.player;
      drawCar(c, car.type.colors, 200, y - 4, 0);
      text(c, `${i + 1}. ${car.label}`, 218, y, 11, me ? '#ffd26d' : '#c5b0c2', 'left', me);
      text(c, car.finished ? formatTime(car.finishTime) : '—', 450, y, 10, '#bfb39a', 'right');
    });
    panel(c, 200, 266, 240, 34, '#6c3045', '#ffcf6e');
    text(c, won ? 'ENTER · NEXT TRACK' : 'ENTER · CHOOSE A TRACK', 320, 288, 11, '#ffe8ae', 'center', true);
  }
}

function formatTime(t){ const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(2).padStart(5, '0')}`; }
