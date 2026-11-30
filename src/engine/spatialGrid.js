// Uniform grid for neighbour queries (docs/P5JS_BEST_PRACTICES.md §2.1):
// instead of testing every pair (O(n²)), each agent only looks at the cells around it.
// Cells and the result array are reused every frame, so nothing is allocated in the loop.
export class SpatialGrid{
  constructor(width, height, cellSize){
    this.cell = cellSize;
    this.cols = Math.ceil(width / cellSize); this.rows = Math.ceil(height / cellSize);
    this.cells = Array.from({length: this.cols * this.rows}, () => []);
    this.result = [];
  }

  clear(){ for (let i = 0; i < this.cells.length; i++) this.cells[i].length = 0; }

  cellIndex(x, y){
    const cx = Math.max(0, Math.min(this.cols - 1, Math.floor(x / this.cell)));
    const cy = Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.cell)));
    return cy * this.cols + cx;
  }

  insert(agent){ this.cells[this.cellIndex(agent.x, agent.y)].push(agent); }

  insertAll(agents){ this.clear(); for (let i = 0; i < agents.length; i++) this.insert(agents[i]); }

  // Fills this.result with the agents of the cells overlapping the circle; returns how many.
  // (The caller still checks the exact squared distance.)
  query(x, y, radius){
    const out = this.result, c = this.cell; let n = 0;
    const x0 = Math.max(0, Math.floor((x - radius) / c)), x1 = Math.min(this.cols - 1, Math.floor((x + radius) / c));
    const y0 = Math.max(0, Math.floor((y - radius) / c)), y1 = Math.min(this.rows - 1, Math.floor((y + radius) / c));
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const list = this.cells[cy * this.cols + cx];
      for (let i = 0; i < list.length; i++) out[n++] = list[i];
    }
    out.length = n;
    return n;
  }

  drawDebug(ctx){
    ctx.save();
    ctx.strokeStyle = 'rgba(120,200,255,.15)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0; x <= this.cols; x++) { ctx.moveTo(x * this.cell + .5, 0); ctx.lineTo(x * this.cell + .5, this.rows * this.cell); }
    for (let y = 0; y <= this.rows; y++) { ctx.moveTo(0, y * this.cell + .5); ctx.lineTo(this.cols * this.cell, y * this.cell + .5); }
    ctx.stroke();
    ctx.restore();
  }
}
