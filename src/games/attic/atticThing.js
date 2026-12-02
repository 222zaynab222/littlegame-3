import {Vehicle} from '../../engine/vehicle.js';
import {drawIngredient} from './ingredient.js';

// The hungry Thing peeking out of the attic hatch. It sways along the top (arrive toward a
// slowly moving anchor) and shows what it wants in a bubble.
export class AtticThing extends Vehicle{
  constructor(x, y){
    super(x, y);
    this.homeX = x; this.homeY = y; this.t = 0;
    this.maxSpeed = .7; this.maxForce = .04; this.r = 26;
    this.wants = 'eye'; this.mood = 0;     // mood > 0: happy (just fed), < 0: angry
  }

  applyBehaviors(){
    this.t += .01;
    const f = this.arrive(this.homeX + Math.sin(this.t) * 30, this.homeY, 30);
    this.applyForce(f.x, f.y);
  }

  update(){ super.update(); if (this.mood > 0) this.mood--; if (this.mood < 0) this.mood++; }

  show(ctx, anger){
    ctx.save();
    const x = Math.round(this.x), y = Math.round(this.y);
    ctx.fillStyle = '#0a0608'; ctx.fillRect(x - 34, y - 14, 68, 30);
    ctx.fillStyle = '#2a1a1a'; ctx.fillRect(x - 36, y + 14, 72, 4);
    const body = anger >= 2 ? '#7a2a3a' : '#3a2a4a';
    ctx.fillStyle = body; ctx.fillRect(x - 24, y - 12, 48, 26); ctx.fillRect(x - 28, y - 6, 56, 18);
    const blink = Math.floor(this.t * 60) % 90 < 4;
    ctx.fillStyle = this.mood < 0 ? '#ff4040' : '#ffe060';
    if (!blink) { ctx.fillRect(x - 15, y - 6, 6, 5); ctx.fillRect(x + 9, y - 6, 6, 5); ctx.fillRect(x - 2, y - 9, 4, 3); }
    ctx.fillStyle = '#100608';
    const open = this.mood > 0 ? 7 : 3;
    ctx.fillRect(x - 12, y + 4, 24, open);
    ctx.fillStyle = '#efe6d0'; for (let i = 0; i < 6; i++) ctx.fillRect(x - 11 + i * 4, y + 4, 2, 2);
    // bubble with the wanted ingredient
    // (bigger than the real ingredients — drawn ×2 — so it is easy to recognise; flips left near the right edge)
    const side = x + 84 > 640 ? -1 : 1, bx = side > 0 ? x + 36 : x - 76, by = Math.max(3, y - 32);
    ctx.fillStyle = '#2a1a2a'; ctx.fillRect(bx - 1, by - 1, 42, 38);
    ctx.fillStyle = '#f6eedc'; ctx.fillRect(bx, by, 40, 36);
    ctx.fillRect(side > 0 ? x + 31 : x - 36, y - 2, 5, 4); ctx.fillRect(side > 0 ? x + 28 : x - 33, y + 2, 3, 3);
    ctx.save(); ctx.translate(bx + 20, by + 18); ctx.scale(2, 2);
    drawIngredient(ctx, this.wants, 0, 0, this.t * 60);
    ctx.restore();
    ctx.restore();
  }
}
