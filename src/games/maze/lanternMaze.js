import {MiniGame, W, H} from '../../engine/miniGame.js';
import {Darkness} from '../../engine/darkness.js';
import {glowSprite} from '../../engine/sprites.js';
import {Vehicle} from '../../engine/vehicle.js';
import {MazeMap, T, OX, OY} from './mazeMap.js';
import {Ghost} from './ghost.js';
import {MazeWalker} from './mazeWalker.js';
import {OilFlask} from './oilFlask.js';
import {text, panel} from '../../ui/draw.js';
import {sound} from '../../core/sound.js';

const GHOSTS = 5, FLASKS = 6, LIVES = 3;
const MIN_LIGHT = 14;

// LANTERN MAZE — a new dark maze each game. Your light shrinks with every step;
// ghosts patrol along flow fields and hunt you as soon as your light reaches them.
export class LanternMaze extends MiniGame{
  constructor(ctx, assets){
    super(ctx, assets, {title: 'Lantern Maze', color: '#d0b050', rules: [
      'Find the exit (the green glow) in the dark.',
      'Your lantern burns oil with every step: pick up the oil flasks. No oil, no light!',
      'The ghosts hunt you as soon as your light touches them. 3 lives.',
    ]});
    this.dark = new Darkness(W, H, 'rgba(2,1,5,.985)');
  }

  setup(){
    const m = this.map = new MazeMap(Math.floor(Math.random() * 1e9));
    this.exit = {x: m.w - 2, y: m.h - 2};
    this.player = new MazeWalker(m.centerX(1), m.centerY(1), m);
    const start = m.field(1, 1);
    const far = m.cells().filter(([x, y]) => start[y * m.w + x] > 24);
    this.ghosts = [];
    for (let i = 0; i < GHOSTS; i++) { const [x, y] = far[Math.floor(Math.random() * far.length)]; this.ghosts.push(new Ghost(m.centerX(x), m.centerY(y), m)); }
    const ends = m.deadEnds().filter(([x, y]) => start[y * m.w + x] > 8 && !(x === this.exit.x && y === this.exit.y));
    this.flasks = [];
    for (let i = 0; i < FLASKS && ends.length; i++) { const [x, y] = ends.splice(Math.floor(Math.random() * ends.length), 1)[0]; this.flasks.push(new OilFlask(m.centerX(x), m.centerY(y))); }
    this.oil = 100; this.lives = LIVES;
  }

  // lantern radius: shrinks with the oil, flickers when almost empty, and goes OUT at 0
  get light(){
    if (this.oil <= 0) return 0;
    const flicker = this.oil < 15 ? (Math.sin(this.time * 31) * Math.sin(this.time * 7.3) > .35 ? .45 : 1) : 1;
    return (MIN_LIGHT + this.oil * .6) * flicker;
  }

  step(keys){
    const p = this.player, m = this.map, R = this.light;
    p.applyBehaviors(keys); p.update();
    const had = this.oil > 0;
    this.oil = Math.max(0, this.oil - .02 - p.velocityMag() * .035);
    if (had && this.oil === 0) { sound.play('lightsOut'); this.popup(p.x, p.y - 14, 'Your lantern went out!', '#ff8a5a'); }

    const playerField = m.field(m.tileX(p.x), m.tileY(p.y));
    for (const g of this.ghosts) {
      const dx = g.x - p.x, dy = g.y - p.y, d2 = dx * dx + dy * dy;
      const seen = d2 < R * R && m.sight(p.x, p.y, g.x, g.y);
      g.applyBehaviors(p, playerField, seen, this.ghosts);
    }
    for (const g of this.ghosts) {
      g.update();
      const dx = g.x - p.x, dy = g.y - p.y;
      if (p.hurt === 0 && dx * dx + dy * dy < 9 * 9) {
        this.lives--; p.hurt = 120; sound.play('playerHurt');
        this.popup(p.x, p.y - 14, '−1 life', '#ff8a8a');
        g.mode = 'patrol'; g.calm = 240; g.pickTarget(); g.vx = dx * .3; g.vy = dy * .3;
      }
    }
    for (const f of this.flasks) {
      if (f.taken) continue;
      f.applyBehaviors(); f.update();
      const dx = f.x - p.x, dy = f.y - p.y;
      if (dx * dx + dy * dy < 10 * 10) { f.taken = true; const relit = this.oil === 0; this.oil = Math.min(100, this.oil + 40); sound.play('pickup'); this.popup(f.x, f.y - 8, relit ? 'Lantern relit!' : '+ oil', '#9ad0e0'); }
    }

    if (this.lives <= 0) this.finish(false, 'The ghosts caught you in the dark.');
    else if (m.tileX(p.x) === this.exit.x && m.tileY(p.y) === this.exit.y) this.finish(true, `Exit found in ${Math.round(this.time)} s with ${this.lives} li${this.lives > 1 ? 'ves' : 'fe'} left.`);
  }

  // 0..1: how much of the lantern light reaches o (squared distances, no sqrt)
  visibility(o){
    const p = this.player, R = this.light, dx = o.x - p.x, dy = o.y - p.y, d2 = dx * dx + dy * dy;
    return d2 < R * R ? 1 - d2 / (R * R) : 0;
  }

  render(c){
    const m = this.map, p = this.player, R = this.light;
    c.drawImage(m.canvas, 0, 0);
    const ex = OX + this.exit.x * T, ey = OY + this.exit.y * T;
    c.fillStyle = '#1a3a22'; c.fillRect(ex + 2, ey + 2, T - 4, T - 4); c.fillStyle = '#6ae08a'; c.fillRect(ex + 5, ey + 4, 6, 9);
    for (const f of this.flasks) if (!f.taken) f.show(c, this.visibility(f));
    p.show(c, this.assets.character, this.time);

    const d = this.dark; d.begin();
    if (R > 0) d.light(p.x, p.y - 4, R * 1.5);
    else d.light(p.x, p.y - 4, 9, .25);              // lantern out: you can barely see yourself
    d.light(ex + T / 2, ey + T / 2, 40, .6);
    for (const f of this.flasks) if (!f.taken) d.light(f.x, f.y, 14, .35);
    d.draw(c);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3;
    const gl = glowSprite('120,240,150', 30); c.drawImage(gl, ex + T / 2 - 30, ey + T / 2 - 30);
    if (R > 0) { c.globalAlpha = .18; const lg = glowSprite('255,200,110', Math.round(R)); c.drawImage(lg, p.x - lg.width / 2, p.y - 4 - lg.height / 2); }
    c.restore();
    // ghosts on top of the darkness: hunting ones show their red eyes even unlit
    for (const g of this.ghosts) g.show(c, this.visibility(g));
    if (Vehicle.debug) {
      c.save(); c.strokeStyle = 'rgba(255,200,90,.6)'; c.beginPath(); c.arc(p.x, p.y, R, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(160,255,140,.5)';
      const tx = m.tileX(p.x), ty = m.tileY(p.y), f = m.field(tx, ty);
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const v = f[y * m.w + x]; if (v > 0 && v < 12) c.fillRect(OX + x * T + 7, OY + y * T + 7, 2, 2); }
      c.restore();
    }
  }

  drawHud(c){
    panel(c, 6, 1, 150, 18, 'rgba(20,10,26,.85)', '#d0b050');
    text(c, 'oil', 12, 14, 9, '#d6c6d1', 'left');
    c.fillStyle = '#2a1a2a'; c.fillRect(44, 7, 104, 7);
    c.fillStyle = this.oil > 25 ? '#e0b040' : '#ff6040'; c.fillRect(44, 7, 104 * this.oil / 100, 7);
    panel(c, 560, 1, 74, 18, 'rgba(20,10,26,.85)', '#d0b050');
    for (let i = 0; i < LIVES; i++) { c.fillStyle = i < this.lives ? '#ff6a7a' : '#3a2a3a'; c.fillRect(570 + i * 20, 6, 4, 3); c.fillRect(576 + i * 20, 6, 4, 3); c.fillRect(569 + i * 20, 8, 12, 3); c.fillRect(571 + i * 20, 11, 8, 2); c.fillRect(573 + i * 20, 13, 4, 2); }
    text(c, `${Math.floor(this.time)} s`, 320, 14, 10, '#f6e5b0', 'center', true);
    if (this.state === 'play' && this.oil === 0) text(c, 'NO MORE OIL — find a flask to relight your lantern', 320, 350, 10, '#ff9a6a', 'center', true);
  }
}
