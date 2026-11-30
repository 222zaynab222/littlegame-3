import {Vehicle} from './vehicle.js';
import {FloatingText} from './floatingText.js';
import {text, panel} from '../ui/draw.js';
import {audio} from '../core/audio.js';

export const STEP = 1 / 60;          // fixed physics step: Vehicle units are pixels per step
const MAX_STEPS = 5;                 // never more than 5 steps per frame (a slow frame can't snowball)
export const W = 640, H = 360;

// Base of every grimoire mini-game. It owns the life cycle so each game stays small:
//   setup()        create the entities (like p5 setup(): heavy work and caches here)
//   step(keys)     one fixed simulation step (applyBehaviors → update for each Vehicle)
//   render(ctx)    draw the world; drawHud(ctx) the counters
//   onKey(k)       a key pressed while playing
// States: intro → play ⇄ paused → won | lost. G toggles the debug view (Vehicle.debug).
export class MiniGame{
  constructor(ctx, assets, info){
    this.ctx = ctx; this.assets = assets;
    this.title = info.title; this.rules = info.rules; this.color = info.color || '#f1c86c';
    this.fps = 60;
  }

  start(){
    this.state = 'intro'; this.time = 0; this.acc = 0; this.endLine = '';
    this.popups = [];
    this.setup();
  }

  popup(x, y, label, color){ this.popups.push(new FloatingText(x, y, label, color)); }

  update(dt, keys){
    if (dt > 0) this.fps += (1 / dt - this.fps) * .05;           // smoothed, shown in debug
    if (this.state !== 'play') return;
    this.acc += dt;
    let n = 0;
    while (this.acc >= STEP && n < MAX_STEPS && this.state === 'play') {
      this.acc -= STEP; n++; this.time += STEP;
      this.step(keys);
      this.stepPopups();
    }
    if (n === MAX_STEPS) this.acc = 0;
  }

  stepPopups(){
    const list = this.popups;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; p.applyBehaviors(); p.update();
      if (p.dead) { list[i] = list[list.length - 1]; list.pop(); }
    }
  }

  finish(won, line){
    if (this.state !== 'play') return;
    this.state = won ? 'won' : 'lost'; this.endLine = line;
    won ? audio.win() : audio.lose();
  }

  // returns 'exit' | 'won' | 'lost' when the game should close, otherwise null
  key(k){
    if (k === 'g') { Vehicle.debug = !Vehicle.debug; return null; }
    if (k === 'escape') return 'exit';
    const ok = k === 'enter' || k === ' ';
    if (this.state === 'intro') { if (ok) { this.state = 'play'; audio.thud(); } return null; }
    if (this.state === 'play') { if (k === 'p') this.state = 'paused'; else this.onKey(k); return null; }
    if (this.state === 'paused') { if (k === 'p' || ok) this.state = 'play'; return null; }
    if (k === 'r') { this.start(); this.state = 'play'; return null; }
    if (ok) return this.state;
    return null;
  }

  onKey(){}
  drawHud(){}

  draw(){
    const c = this.ctx;
    this.render(c);
    for (let i = 0; i < this.popups.length; i++) this.popups[i].show(c);
    this.drawHud(c);
    if (this.state === 'intro') this.drawCard(this.title, this.rules, 'Entrée ou clic : commencer · Échap : retour au grimoire');
    else if (this.state === 'paused') this.drawCard('Pause', ['P ou Entrée pour reprendre'], '');
    else if (this.state === 'won') this.drawCard('Gagné !', [this.endLine], 'Entrée : retour au grimoire · R : rejouer');
    else if (this.state === 'lost') this.drawCard('Perdu…', [this.endLine], 'Entrée : retour au grimoire · R : rejouer');
    if (Vehicle.debug) {
      text(c, `${Math.round(this.fps)} FPS · debug (G)`, W - 8, H - 8, 9, '#9cf0a0', 'right');
    }
  }

  drawCard(title, lines, foot){
    const c = this.ctx, h = 70 + lines.length * 16;
    c.save();
    c.fillStyle = 'rgba(8,4,12,.55)'; c.fillRect(0, 0, W, H);
    panel(c, 120, 180 - h / 2, 400, h, 'rgba(33,21,43,.96)', this.color);
    text(c, title, 320, 180 - h / 2 + 28, 18, '#ffe6a5', 'center', true);
    lines.forEach((l, i) => text(c, l, 320, 180 - h / 2 + 52 + i * 16, 10, '#e6d6e0'));
    if (foot) text(c, foot, 320, 180 + h / 2 - 12, 9, '#b9a6bd');
    c.restore();
  }
}
