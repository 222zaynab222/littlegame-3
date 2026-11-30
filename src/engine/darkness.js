import {offscreen} from './sprites.js';

// A darkness layer with holes of light. The holes are cut with destination-out using a
// cached light sprite, so a frame costs one fill and a few drawImage calls.
export class Darkness{
  constructor(w, h, color = 'rgba(6,3,10,.97)'){
    this.canvas = offscreen(w, h); this.g = this.canvas.getContext('2d'); this.color = color;
    this.w = w; this.h = h;
    this.hole = offscreen(256, 256);
    const hg = this.hole.getContext('2d'), grad = hg.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(.55, 'rgba(0,0,0,.85)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    hg.fillStyle = grad; hg.fillRect(0, 0, 256, 256);
  }
  begin(){ const g = this.g; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, this.w, this.h); g.fillStyle = this.color; g.fillRect(0, 0, this.w, this.h); g.globalCompositeOperation = 'destination-out'; }
  light(x, y, radius, strength = 1){ if (radius <= 0) return; this.g.globalAlpha = strength; this.g.drawImage(this.hole, x - radius, y - radius, radius * 2, radius * 2); this.g.globalAlpha = 1; }
  draw(ctx){ this.g.globalCompositeOperation = 'source-over'; ctx.drawImage(this.canvas, 0, 0); }
}
