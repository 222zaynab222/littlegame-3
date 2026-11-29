import {Population, TARGET_LAPS} from './population.js';
import {RAY_ANGLES, STEP} from './car.js';
import {TRACKS, trackMap, BRAIN_KEY} from './tracks.js';
import {TRAINING_CAR} from './carTypes.js';
import {drawCar} from './carSprites.js';
import {text, panel} from '../../ui/draw.js';
import {toast} from '../../core/overlays.js';

const SPEEDS = [1, 3, 10, 40, 0];   // steps multiplier; 0 = as fast as possible
const POPULATION = 40;

// "Garage": watch a population of cars learn to drive a circuit from zero.
// Every car has a random brain at first; after each generation the best ones are bred.
export class TrainerScene{
  constructor(ctx, assets){ this.ctx = ctx; this.assets = assets; }

  start(trackIndex){
    this.trackIndex = trackIndex;
    this.track = trackMap(trackIndex);
    this.reset();
  }

  reset(){
    this.pop = new Population(POPULATION);
    this.pop.begin(this.track);
    this.history = []; this.speed = 0; this.acc = 0; this.bestLaps = 0;
    this.ready = true;
  }

  update(dt){
    if (!this.ready) return;
    const mult = SPEEDS[this.speed];
    if (mult === 0) { const end = performance.now() + 12; while (performance.now() < end) this.tick(); return; }
    this.acc += dt * mult;
    let n = 0;
    while (this.acc >= STEP && n++ < 2000) { this.acc -= STEP; this.tick(); }
  }

  tick(){
    if (this.pop.step()) return;
    const laps = this.pop.score();
    this.history.push(laps);
    this.bestLaps = Math.max(this.bestLaps, laps);
    this.pop.evolve();
    this.pop.begin(this.track);
  }

  key(k){
    if (k === 'escape') return 'exit';
    if (k === 'arrowup' || k === '+' || k === '=') this.speed = Math.min(SPEEDS.length - 1, this.speed + 1);
    if (k === 'arrowdown' || k === '-') this.speed = Math.max(0, this.speed - 1);
    if (k === 'n') this.reset();
    if (k === 's' && this.pop.generation > 1) {
      try { localStorage.setItem(BRAIN_KEY, JSON.stringify(this.pop.bestBrain.toJSON())); toast('Pilote sauvegardé : les rivaux conduiront avec ce cerveau'); }
      catch (e) { toast('Impossible de sauvegarder dans ce navigateur'); }
    }
    if (k === 'x') { try { localStorage.removeItem(BRAIN_KEY); } catch (e) {} toast('Pilote d’origine rétabli'); }
    return null;
  }

  draw(){
    const c = this.ctx, image = this.assets.tracks[this.trackIndex];
    if (image && image.complete) c.drawImage(image, 0, 0, 640, 360);
    if (!this.ready) { text(c, 'Préparation de la piste...', 320, 180, 14, '#ffe2a1', 'center', true); return; }
    const pop = this.pop, best = pop.bestCar();
    // sensors of the leading car
    if (best && best.alive) {
      c.strokeStyle = 'rgba(160,255,140,.55)'; c.lineWidth = 1; c.beginPath();
      RAY_ANGLES.forEach((a, i) => { const d = best.rays[i]; c.moveTo(best.x, best.y); c.lineTo(best.x + Math.cos(best.angle + a) * d, best.y + Math.sin(best.angle + a) * d); });
      c.stroke();
    }
    for (const car of pop.cars) if (!car.alive) drawCar(c, TRAINING_CAR.colors, car.x, car.y, car.angle, .25);
    for (const car of pop.cars) if (car.alive && car !== best) drawCar(c, TRAINING_CAR.colors, car.x, car.y, car.angle, .8);
    if (best) drawCar(c, {...TRAINING_CAR.colors, body: '#ffe28a', dark: '#a0741c'}, best.x, best.y, best.angle);
    this.drawPanel();
  }

  drawPanel(){
    const c = this.ctx, pop = this.pop;
    panel(c, 6, 6, 196, 104, 'rgba(20,10,26,.86)', '#9ad08a');
    text(c, 'LE GARAGE · ' + TRACKS[this.trackIndex].name, 14, 21, 9, '#e9f5c0', 'left', true);
    text(c, `Génération ${pop.generation}`, 14, 38, 11, '#f6e5b0', 'left', true);
    text(c, `En course : ${pop.alive} / ${pop.size}`, 14, 53, 10, '#d6c6d1', 'left');
    text(c, `Record : ${this.bestLaps.toFixed(2)} / ${TARGET_LAPS} tours`, 14, 67, 10, '#d6c6d1', 'left');
    text(c, `Vitesse : ${SPEEDS[this.speed] || 'max'}×`, 14, 81, 10, '#d6c6d1', 'left');
    // progress chart: best laps per generation
    const h = this.history.slice(-60), x0 = 14, y0 = 102, cw = 180, ch = 14;
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x0, y0 - ch, cw, ch);
    c.fillStyle = '#9ad08a';
    h.forEach((v, i) => { const bh = Math.max(1, Math.round(v / TARGET_LAPS * ch)); c.fillRect(x0 + i * 3, y0 - bh, 2, bh); });
    text(c, '▲▼ vitesse · N recommencer · S utiliser ce pilote · X pilote d’origine · Échap retour', 320, 352, 9, '#e9f5c0');
  }
}
