// Small fully-connected neural network (tanh), made for neuro-evolution:
// no back-propagation, the weights are improved by copying + mutating the best networks.
// No allocations in predict() — it runs for every car on every frame.
export class NeuralNetwork{
  // sizes: e.g. [9, 12, 2] = 9 inputs, one hidden layer of 12, 2 outputs
  constructor(sizes, weights = null){
    this.sizes = sizes.slice();
    this.layers = [];
    let offset = 0;
    const count = NeuralNetwork.weightCount(sizes);
    this.weights = weights ? Float64Array.from(weights) : new Float64Array(count).map(() => Math.random() * 2 - 1);
    for (let l = 1; l < sizes.length; l++) {
      const n = sizes[l], m = sizes[l - 1];
      this.layers.push({inputs: m, outputs: n, offset, out: new Float64Array(n)});
      offset += n * (m + 1);   // weights + bias per neuron
    }
  }

  static weightCount(sizes){ let c = 0; for (let l = 1; l < sizes.length; l++) c += sizes[l] * (sizes[l - 1] + 1); return c; }

  predict(input){
    let x = input;
    const w = this.weights;
    for (const L of this.layers) {
      for (let j = 0; j < L.outputs; j++) {
        const base = L.offset + j * (L.inputs + 1);
        let s = w[base + L.inputs];               // bias
        for (let i = 0; i < L.inputs; i++) s += w[base + i] * x[i];
        L.out[j] = Math.tanh(s);
      }
      x = L.out;
    }
    return x;
  }

  copy(){ return new NeuralNetwork(this.sizes, this.weights); }

  // each weight has `rate` chance to be nudged by a gaussian of size `amount`
  mutate(rate, amount){
    const w = this.weights;
    for (let i = 0; i < w.length; i++) if (Math.random() < rate) w[i] += gaussian() * amount;
    return this;
  }

  static crossover(a, b){
    const child = a.copy(), w = child.weights, wb = b.weights;
    for (let i = 0; i < w.length; i++) if (Math.random() < .5) w[i] = wb[i];
    return child;
  }

  toJSON(){ return {sizes: this.sizes, weights: Array.from(this.weights, v => Math.round(v * 1e5) / 1e5)}; }
  static fromJSON(o){ return new NeuralNetwork(o.sizes, o.weights); }
}

function gaussian(){
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
