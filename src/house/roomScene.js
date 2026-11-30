import {hallwayHeight} from '../scenes/hallway.js';
import {Darkness} from '../engine/darkness.js';
import {JumpScare} from './jumpScare.js';
import {house, PAGES, PAGE_COUNT, SCARE_COOLDOWN, nowSeconds} from './houseState.js';
import {text, panel} from '../ui/draw.js';
import {audio} from '../core/audio.js';
import {toast} from '../core/overlays.js';

const W = 640, H = 360;
const FLOOR_Y = 326, BACK_Y = 306, FRONT_Y = 352, BASE_H = 105;   // same depth as the hallway
const BUILD_UP = 1.6;            // seconds of flickering lights + heartbeat before a jumpscare
const TYPE_SPEED = 45;           // letters per second in the message box
const NEAR = 24;                 // how close (px) to stand to an object to use it

// A room of the house you can explore (not a game: walk, look at things, find pages, get scared).
// Subclasses give: the painted background, spots (objects / exits), lights, and their ambience:
//   spots   [{id, x, label, py?, lines? | use(room) → lines, to?: room id, page?: page id}]
//   lights()             → [{x, y, r, a}]           light holes in the darkness
//   step(dt)             ambient life (Vehicles: ghosts, bubbles, plates…)
//   drawBack / drawFront / drawGlow (ctx, t)        behind the character / in front / over the darkness
export class RoomScene{
  constructor(ctx, canvas, character, hooks, {id, name, bg, spots, entries, scareFace}){
    this.ctx = ctx; this.canvas = canvas; this.character = character; this.hooks = hooks;
    this.id = id; this.name = name; this.bg = bg; this.spots = spots; this.entries = entries; this.scareFace = scareFace;
    this.dark = new Darkness(W, H, 'rgba(7,4,13,.66)');
    this.promptEl = document.getElementById('prompt');
    this.t = 0; this.msg = null; this.scareState = null; this.lastPrompt = undefined;
    for (const s of spots) s.visits = 0;
  }

  /* ---------- arriving / leaving ---------- */

  enter(from){
    const c = this.character;
    c.x = this.entries[from] ?? 320; c.y = FLOOR_Y; c.facing = 'front'; c.moving = false; c.setState('idle');
    this.t = 0; this.fade = 1; this.msg = null; this.scareState = null; this.active = true;
    // maybe a random jumpscare later during this visit
    this.randomAt = house.scares !== 'off' && Math.random() < .6 ? 30 + Math.random() * 45 : Infinity;
  }
  exit(){ this.active = false; this.showPrompt(null); }

  /* ---------- interaction ---------- */

  near(){
    const x = this.character.x;
    let best = null, bd = NEAR;
    for (const s of this.spots) { const d = Math.abs(s.x - x); if (d < bd) { bd = d; best = s; } }
    return best;
  }

  interact(spot){
    if (spot.to) { audio.creak(); this.hooks.goTo(spot.to, this.id); return; }
    spot.visits++;
    const lines = spot.use ? spot.use(this, spot.visits) : spot.lines;
    if (lines) this.say(lines);
    if (spot.page && !house.pages.has(spot.page) && (!spot.pageAfter || spot.visits >= spot.pageAfter)) this.findPage(spot.page);
  }

  findPage(id){
    house.pages.add(id);
    const p = PAGES[id], extra = ['✦ A torn grimoire page! (' + house.pages.size + ' / ' + PAGE_COUNT + ')', `Page ${p.n}: ${p.text}`];
    if (this.msg) this.msg.lines.push(...extra); else this.say(extra);
    audio.chime(); toast(`Torn page ${p.n} found — ${house.pages.size} / ${PAGE_COUNT}`);
  }

  // show lines one after the other in the message box; onDone runs when the last one is closed
  say(lines, onDone){ this.msg = {lines: lines.slice(), i: 0, shown: 0, onDone}; }

  advance(){
    const m = this.msg; if (!m) return;
    if (m.shown < m.lines[m.i].length) { m.shown = m.lines[m.i].length; return; }
    if (++m.i < m.lines.length) { m.shown = 0; audio.tick(); return; }
    this.msg = null; if (m.onDone) m.onDone();
  }

  // returns true when the room used the key
  onKey(k, e){
    if (this.scareState && this.scareState.phase !== 'build') return true;
    if (this.msg) { if (k === 'e' || k === 'enter' || k === ' ' || k === 'escape') { if (!e.repeat) this.advance(); return true; } return false; }
    if ((k === 'e' || k === 'enter') && !e.repeat) { const s = this.near(); if (s) { this.interact(s); return true; } }
    return false;
  }
  click(){ if (this.msg) this.advance(); else { const s = this.near(); if (s) this.interact(s); } }

  /* ---------- jumpscares ---------- */

  // start a jumpscare (after a build-up); returns false if the player turned them off
  scare(kind = this.scareFace){
    if (house.scares === 'off' || this.scareState) return false;
    this.scareState = {phase: 'build', t: 0, kind};
    house.lastScare = nowSeconds();
    audio.heartbeat();
    return true;
  }

  updateScare(dt){
    const s = this.scareState;
    if (!s) {
      if (this.t > this.randomAt && !this.msg && nowSeconds() - house.lastScare > SCARE_COOLDOWN) { this.randomAt = Infinity; this.scare(); }
      return;
    }
    s.t += dt;
    if (s.phase === 'build') {
      if (s.t > BUILD_UP * .55 && !s.beat2) { s.beat2 = true; audio.heartbeat(); }
      if (s.t > BUILD_UP) {
        s.phase = 'boo'; s.t = 0;
        s.js = new JumpScare(s.kind, house.scares === 'soft');
        house.scares === 'soft' ? audio.softBoo() : audio.scream();
      }
    } else if (s.phase === 'boo') {
      s.js.applyBehaviors(); s.js.update();
      if (s.js.done) { s.phase = 'after'; s.t = 0; }
    } else if (s.t > .5) this.scareState = null;
  }

  // light strength multiplier: candles flicker and die down during the build-up
  get dim(){
    const s = this.scareState;
    if (!s || s.phase === 'after') return 1;
    if (s.phase === 'boo') return .15;
    return Math.max(.2, 1 - s.t / BUILD_UP) * (Math.random() < .25 ? .4 : 1);
  }

  /* ---------- loop ---------- */

  update(dt, keys){
    const c = this.character;
    this.t += dt; this.fade = Math.max(0, this.fade - dt * 2);
    const frozen = this.msg || (this.scareState && this.scareState.phase !== 'build');
    if (!frozen) {
      const k = hallwayHeight(c.y) / BASE_H;
      c.move(dt, keys, 96 * k, 46);
      c.x = Math.max(24, Math.min(616, c.x)); c.y = Math.max(BACK_Y, Math.min(FRONT_Y, c.y));
    } else c.moving = false;
    if (this.msg) this.msg.shown = Math.min(this.msg.lines[this.msg.i].length, this.msg.shown + dt * TYPE_SPEED);
    this.step(dt);
    this.updateScare(dt);
    this.showPrompt(this.msg || this.scareState ? null : this.near());
  }

  step(){}
  lights(){ return []; }
  drawBack(){}
  drawFront(){}
  drawGlow(){}

  draw(){
    const ctx = this.ctx, c = this.character, t = this.t, dim = this.dim;
    ctx.drawImage(this.bg, 0, 0);
    this.drawBack(ctx, t);
    c.draw(ctx, hallwayHeight(c.y));
    this.drawFront(ctx, t);
    // darkness with holes of light (cached light sprite, see engine/darkness.js)
    const d = this.dark; d.begin();
    for (const l of this.lights(t)) d.light(l.x, l.y, l.r * (l.steady ? 1 : dim), l.a);
    const k = hallwayHeight(c.y) / BASE_H;
    d.light(c.x, c.y - 56 * k, 60 * k, .5);
    d.draw(ctx);
    if (dim > .3) this.drawGlow(ctx, t);
    this.drawMessage(ctx);
    if (this.t < 3 && !this.msg) { ctx.save(); ctx.globalAlpha = Math.min(1, 3 - this.t); text(ctx, '~ ' + this.name + ' ~', 320, 26, 14, '#e9d9b0', 'center', true); ctx.restore(); }
    if (this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${this.fade})`; ctx.fillRect(0, 0, W, H); }
    const s = this.scareState;
    if (s && s.phase === 'boo') s.js.show(ctx);
    if (s && s.phase === 'after' && house.scares === 'on') { ctx.fillStyle = `rgba(0,0,0,${.8 - s.t * 1.6})`; ctx.fillRect(0, 0, W, H); }
  }

  drawMessage(ctx){
    const m = this.msg; if (!m) return;
    const full = m.lines[m.i], rows = wrap(full.slice(0, Math.floor(m.shown)), 84), h = 22 + Math.max(1, wrap(full, 84).length) * 14;
    ctx.save();
    panel(ctx, 30, 6, 580, h, 'rgba(33,18,46,.94)', '#c9a24a');
    rows.forEach((row, i) => text(ctx, row, 44, 24 + i * 14, 10, '#f1e4c0', 'left'));
    if (m.shown >= full.length && Math.floor(this.t * 3) % 2) text(ctx, m.i < m.lines.length - 1 ? '▼ E' : '✕ E', 598, h - 2, 9, '#c9a24a', 'right');
    ctx.restore();
  }

  showPrompt(spot){
    const el = this.promptEl;
    if (spot !== this.lastPrompt) {
      this.lastPrompt = spot;
      el.innerHTML = spot ? `<b>E</b>${spot.label}` : '';
      el.classList.toggle('show', !!spot);
    }
    if (spot) {
      const rect = this.canvas.getBoundingClientRect(), s = rect.width / W;
      el.style.left = (rect.left + spot.x * s) + 'px';
      el.style.top = (rect.top + (spot.py ?? 220) * s) + 'px';
    }
  }
}

// cut a sentence into rows of at most n letters (on spaces)
function wrap(str, n){
  const words = str.split(' '), rows = []; let row = '';
  for (const w of words) { if ((row + ' ' + w).trim().length > n) { rows.push(row); row = w; } else row = (row + ' ' + w).trim(); }
  if (row) rows.push(row);
  return rows;
}
