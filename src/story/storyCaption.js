import {text, panel} from '../ui/draw.js';

const TYPE_SPEED = 40;   // letters per second

// A story caption at the top of the screen: lines typed out one after another;
// E / Enter / Space / left click shows the whole line, then the next one.
export class StoryCaption{
  constructor(){ this.lines = null; }

  get open(){ return !!this.lines; }

  say(lines, onDone){ this.lines = lines.slice(); this.i = 0; this.shown = 0; this.onDone = onDone; this.t = 0; }

  advance(){
    if (!this.lines) return;
    const line = this.lines[this.i];
    if (this.shown < line.length) { this.shown = line.length; return; }
    if (++this.i < this.lines.length) { this.shown = 0; return; }
    const done = this.onDone; this.lines = null; if (done) done();
  }

  update(dt){ if (!this.lines) return; this.t += dt; this.shown = Math.min(this.lines[this.i].length, this.shown + dt * TYPE_SPEED); }

  draw(ctx){
    if (!this.lines) return;
    const line = this.lines[this.i], rows = wrap(line, 80), part = line.slice(0, Math.floor(this.shown));
    const h = 24 + rows.length * 14;
    ctx.save();
    panel(ctx, 40, 8, 560, h, 'rgba(26,12,34,.95)', '#c9a24a');
    let left = part.length;
    rows.forEach((row, i) => { if (left <= 0) return; text(ctx, row.slice(0, left), 54, 26 + i * 14, 10, '#f1e4c0', 'left'); left -= row.length + 1; });
    if (this.shown >= line.length && Math.floor(this.t * 3) % 2) text(ctx, this.i < this.lines.length - 1 ? '▼ E' : '✕ E', 588, h + 4, 9, '#c9a24a', 'right');
    ctx.restore();
  }
}

function wrap(str, n){
  const rows = []; let row = '';
  for (const w of str.split(' ')) { if ((row + ' ' + w).trim().length > n) { rows.push(row); row = w; } else row = (row + ' ' + w).trim(); }
  if (row) rows.push(row);
  return rows;
}
