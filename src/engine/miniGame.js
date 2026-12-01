import {Vehicle} from './vehicle.js';
import {FloatingText} from './floatingText.js';
import {text, panel} from '../ui/draw.js';
import {sound} from '../core/sound.js';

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
    this.button = 0;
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
    sound.play(won ? 'gameWon' : 'gameLost');
  }

  // returns 'exit' | 'won' | 'lost' when the game should close, otherwise null
  key(k){
    if (k === 'g') { Vehicle.debug = !Vehicle.debug; return null; }
    if (k === 'escape') return 'exit';
    const ok = k === 'enter' || k === ' ';
    if (this.state === 'intro') { if (ok) { this.state = 'play'; sound.play('gameStart'); } return null; }
    if (this.state === 'play') { if (k === 'p') this.state = 'paused'; else this.onKey(k); return null; }
    if (this.state === 'paused') { if (k === 'p' || ok) this.state = 'play'; return null; }
    // end screen: two buttons, Restart and Back
    if (k === 'r') return this.choose('restart');
    if (k === 'arrowleft' || k === 'a' || k === 'q') this.button = 0;
    if (k === 'arrowright' || k === 'd') this.button = 1;
    if (ok) return this.choose(END_BUTTONS[this.button || 0].id);
    return null;
  }

  choose(id){
    if (id === 'restart') { this.start(); this.state = 'play'; sound.play('gameStart'); return null; }
    return this.state;                               // 'won' | 'lost': back to the grimoire
  }

  // a click on the canvas (x, y in game pixels)
  click(x, y){
    if (this.state !== 'won' && this.state !== 'lost') return this.key('enter');
    const b = END_BUTTONS.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    return b ? this.choose(b.id) : null;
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
    else if (this.state === 'won') this.drawEnd('YOU WIN!', '#ffd23a');
    else if (this.state === 'lost') this.drawEnd('GAME OVER', '#ff3a4a');
    if (Vehicle.debug) {
      text(c, `${Math.round(this.fps)} FPS · debug (G)`, W - 8, H - 8, 9, '#9cf0a0', 'right');
    }
  }

  // a panel whose lines are wrapped to fit inside it
  drawCard(title, lines, foot){
    const c = this.ctx, w = 500, rows = [];
    c.font = '10px monospace';
    for (const l of lines) rows.push(...wrap(c, l, w - 40));
    const h = 76 + rows.length * 15;
    c.save();
    c.fillStyle = 'rgba(8,4,12,.55)'; c.fillRect(0, 0, W, H);
    panel(c, (W - w) / 2, 180 - h / 2, w, h, 'rgba(33,21,43,.96)', this.color);
    text(c, title, 320, 180 - h / 2 + 30, 18, '#ffe6a5', 'center', true);
    rows.forEach((l, i) => text(c, l, 320, 180 - h / 2 + 54 + i * 15, 10, '#e6d6e0'));
    if (foot) for (const [i, f] of wrap(c, foot, w - 40).entries()) text(c, f, 320, 180 + h / 2 - 12 + i * 11, 9, '#b9a6bd');
    c.restore();
  }

  // end of a game: a big title, the result, and two buttons (Restart / Back)
  drawEnd(title, color){
    const c = this.ctx, sel = this.button || 0;
    c.save();
    c.fillStyle = 'rgba(6,2,10,.78)'; c.fillRect(0, 0, W, H);
    const pulse = 1 + Math.sin(performance.now() / 180) * .03;
    c.translate(320, 120); c.scale(pulse, pulse);
    c.font = 'bold 54px monospace'; c.textAlign = 'center';
    c.fillStyle = '#12060e'; c.fillText(title, 4, 4);
    c.lineWidth = 6; c.strokeStyle = '#12060e'; c.strokeText(title, 0, 0);
    c.fillStyle = color; c.fillText(title, 0, 0);
    c.restore();
    c.save();
    c.font = '10px monospace';
    wrap(c, this.endLine, 460).forEach((l, i) => text(c, l, 320, 168 + i * 14, 10, '#e6d6e0'));
    END_BUTTONS.forEach((b, i) => {
      const on = i === sel;
      panel(c, b.x, b.y, b.w, b.h, on ? '#4a284e' : '#21152b', on ? '#f1c86c' : '#614665');
      text(c, b.label, b.x + b.w / 2, b.y + 26, 14, on ? '#ffe6a5' : '#ad9aaf', 'center', true);
    });
    text(c, '← → choose · Enter · R restart · Esc back', 320, 300, 9, '#8d7f96');
    c.restore();
  }
}

const END_BUTTONS = [
  {id: 'restart', label: '↻ RESTART', x: 170, y: 220, w: 140, h: 40},
  {id: 'back',    label: '← BACK',    x: 330, y: 220, w: 140, h: 40},
];

// cut a sentence into lines no wider than maxW (with the current font)
function wrap(c, str, maxW){
  const out = []; let line = '';
  for (const w of String(str).split(' ')) { const t = line ? line + ' ' + w : w; if (line && c.measureText(t).width > maxW) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line);
  return out;
}
