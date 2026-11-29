import {NeuralNetwork} from '../../engine/neuralNetwork.js';
import {Car, BRAIN_LAYERS, STEP} from './car.js';
import {SAND} from './trackMap.js';
import {TRAINING_CAR} from './carTypes.js';

// Genetic algorithm that teaches cars to drive.
// Each generation every car drives the track with its own brain; the further (and faster)
// it gets before crashing into the sand, the higher its fitness. The best brains are kept,
// mixed and mutated to make the next generation.
export const TARGET_LAPS = 2;

export class Population{
  constructor(size = 50, seedBrain = null){
    this.size = size;
    this.generation = 1;
    this.brains = [];
    for (let i = 0; i < size; i++)
      this.brains.push(seedBrain ? (i === 0 ? seedBrain.copy() : seedBrain.copy().mutate(.15, .3)) : new NeuralNetwork(BRAIN_LAYERS));
    this.fitness = new Float64Array(size);
    this.bestBrain = this.brains[0].copy(); this.bestFitness = -1;
    this.history = [];   // best lap fraction per generation
  }

  // start this generation's run on one track (call several times to test on several tracks)
  begin(track){
    this.track = track;
    const slot = track.gridSlot(0);
    this.cars = this.brains.map(b => { const c = new Car(TRAINING_CAR, b); c.place(slot, track); return c; });
    this.time = 0;
    this.limit = TARGET_LAPS * track.lapLength / 55 + 6;   // seconds
    this.alive = this.cars.length;
  }

  // one physics step for every car still driving; returns false when the run is over
  step(){
    const track = this.track;
    for (const car of this.cars) {
      if (!car.alive) continue;
      car.think(track);
      car.update(STEP, track);
      const done = car.total >= TARGET_LAPS * track.lapLength;
      if (done) { car.finished = true; car.finishTime = car.time; }
      if (done || track.surfaceAt(car.x, car.y) === SAND || car.sinceBest > 2.5 || car.total < car.best - 30) { car.alive = false; this.alive--; }
    }
    this.time += STEP;
    if (this.time >= this.limit) for (const car of this.cars) if (car.alive) { car.alive = false; this.alive--; }
    return this.alive > 0;
  }

  // adds this run's scores to the generation's fitness
  score(){
    const L = this.track.lapLength;
    let bestFrac = 0;
    this.cars.forEach((car, i) => {
      let frac = Math.max(0, car.best) / L;
      if (car.finished) frac = TARGET_LAPS + (1 - car.finishTime / this.limit);   // faster = better
      bestFrac = Math.max(bestFrac, Math.min(frac, TARGET_LAPS));
      this.fitness[i] += frac * frac;
    });
    return bestFrac;
  }

  bestCar(){
    let best = null;
    for (const c of this.cars) if (!best || c.best > best.best || (c.alive && !best.alive && c.best >= best.best - 5)) best = c;
    return best;
  }

  // next generation: keep the 3 best as they are, breed the rest from good parents
  evolve(){
    const order = [...this.brains.keys()].sort((a, b) => this.fitness[b] - this.fitness[a]);
    if (this.fitness[order[0]] > this.bestFitness) { this.bestFitness = this.fitness[order[0]]; this.bestBrain = this.brains[order[0]].copy(); }
    const pick = () => { let w = -1; for (let k = 0; k < 4; k++) { const i = (Math.random() * this.size) | 0; if (w < 0 || this.fitness[i] > this.fitness[w]) w = i; } return this.brains[w]; };
    const next = order.slice(0, 3).map(i => this.brains[i].copy());
    next.push(this.bestBrain.copy());
    while (next.length < this.size) next.push(NeuralNetwork.crossover(pick(), pick()).mutate(.1, .35));
    this.brains = next;
    this.fitness.fill(0);
    this.generation++;
  }
}
