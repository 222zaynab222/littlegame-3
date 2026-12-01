import {hallwayHeight} from '../scenes/hallway.js';
import {Darkness} from '../engine/darkness.js';
import {JumpScare} from './jumpScare.js';
import {house, BOOSTS, SCARE_COOLDOWN, nowSeconds} from './houseState.js';
import {drawBoostBar} from './boostIcons.js';
import {text, panel} from '../ui/draw.js';
import {sound} from '../core/sound.js';
import {toast} from '../core/overlays.js';

const W = 640, H = 360;
const FLOOR_Y = 326, BACK_Y = 306, FRONT_Y = 352, BASE_H = 105;   // same depth as the hallway
const BUILD_UP = 1.6;            // seconds of flickering lights + heartbeat before a jumpscare
const TYPE_SPEED = 45;           // letters per second in the message box
const NEAR = 24;                 // how close (px) to stand to an object to use it

// A room of the house you can explore (not a game: walk, look at things, find pages, get scared).
// Subclasses give: the painted background, spots (objects / exits), lights, and their ambience:
//   spots   [{id, x, label, py?, lines? | use(room, visits) → lines, to?: room id, boost?: 'garlic'|'water'|'fire', boostAfter?: visits}]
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
    this.t = 0; this.fade = 1; this.msg = null; this.scareState = null; this.active = true; this.anim = null; this.leaving = null;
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
    if (spot.to) { sound.play('doorOpen'); this.leave(spot.to); return; }
    spot.visits++;
    const lines = spot.use ? spot.use(this, spot.visits) : spot.lines;
    if (lines) this.say(lines);
    const key = this.id + ':' + spot.id;
    if (spot.boost && !house.taken.has(key) && (!spot.boostAfter || spot.visits >= spot.boostAfter)) this.findBoost(spot.boost, key);
  }

  // a boost for the final chase (garlic / water / fire)
  findBoost(kind, key){
    house.taken.add(key); house.boosts[kind]++;
    const b = BOOSTS[kind], extra = [`✦ Boost found: ${b.name}! (×${house.boosts[kind]}) — it works against ${b.against} in the final chase.`];
    if (this.msg) this.msg.lines.push(...extra); else this.say(extra);
    sound.play('boostFound'); toast(`${b.name} ×${house.boosts[kind]}`);
  }

  // fade to black, then change room
  leave(to){ if (!this.leaving) this.leaving = {to, t: 0}; }

  // walk the character along a path (stairs…): points = [{x, y, h, face}], speed in px/s
  playPath(points, speed, onDone){
    const c = this.character;
    this.anim = {points, speed, seg: 0, d: 0, onDone, h: points[0].h};
    c.x = points[0].x; c.y = points[0].y;
  }

  stepAnim(dt){
    const a = this.anim, c = this.character, P = a.points;
    a.d += a.speed * dt;
    while (a.seg < P.length - 1) {
      const p = P[a.seg], q = P[a.seg + 1], len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      if (a.d < len) {
        const k = a.d / len;
        c.x = p.x + (q.x - p.x) * k; c.y = p.y + (q.y - p.y) * k; a.h = p.h + (q.h - p.h) * k;
        c.facing = q.face || p.face || c.facing; c.moving = true; c.walkT += dt;
        if (q.step && Math.floor(a.d / q.step) !== Math.floor((a.d - a.speed * dt) / q.step)) sound.play('footstep');
        return;
      }
      a.d -= len; a.seg++;
    }
    const last = P[P.length - 1];
    c.x = last.x; c.y = last.y; a.h = last.h; c.moving = false; if (last.face) c.facing = last.face;
    this.anim = null; if (a.onDone) a.onDone();
  }

  // show lines one after the other in the message box; onDone runs when the last one is closed
  say(lines, onDone){ this.msg = {lines: lines.slice(), i: 0, shown: 0, onDone}; }

  advance(){
    const m = this.msg; if (!m) return;
    if (m.shown < m.lines[m.i].length) { m.shown = m.lines[m.i].length; return; }
    if (++m.i < m.lines.length) { m.shown = 0; return; }
    this.msg = null; if (m.onDone) m.onDone();
  }

  // returns true when the room used the key
  onKey(k, e){
    if (this.anim || this.leaving) return true;
    if (this.scareState && this.scareState.phase !== 'build') return true;
    if (this.msg) { if (k === 'e' || k === 'enter' || k === ' ' || k === 'escape') { if (!e.repeat) this.advance(); return true; } return false; }
    if ((k === 'e' || k === 'enter') && !e.repeat) { const s = this.near(); if (s) { this.interact(s); return true; } }
    return false;
  }
  click(){ if (this.anim || this.leaving) return; if (this.msg) this.advance(); else { const s = this.near(); if (s) this.interact(s); } }

  /* ---------- jumpscares ---------- */

  // start a jumpscare (after a build-up); returns false if the player turned them off
  scare(kind = this.scareFace){
    if (house.scares === 'off' || this.scareState) return false;
    this.scareState = {phase: 'build', t: 0, kind};
    house.lastScare = nowSeconds();
    sound.play('heartbeat');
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
      if (s.t > BUILD_UP * .55 && !s.beat2) { s.beat2 = true; sound.play('heartbeat'); }
      if (s.t > BUILD_UP) {
        s.phase = 'boo'; s.t = 0;
        s.js = new JumpScare(s.kind, house.scares === 'soft');
        sound.play(house.scares === 'soft' ? 'scareSoft' : 'scare');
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
    if (this.leaving && (this.leaving.t += dt) > .35) { const to = this.leaving.to; this.leaving = null; this.hooks.goTo(to, this.id); return; }
    const frozen = this.msg || this.anim || this.leaving || (this.scareState && this.scareState.phase !== 'build');
    if (this.anim) this.stepAnim(dt);
    else if (!frozen) {
      const k = hallwayHeight(c.y) / BASE_H;
      c.move(dt, keys, 96 * k, 46);
      c.x = Math.max(24, Math.min(616, c.x)); c.y = Math.max(BACK_Y, Math.min(FRONT_Y, c.y));
    } else c.moving = false;
    if (this.msg) this.msg.shown = Math.min(this.msg.lines[this.msg.i].length, this.msg.shown + dt * TYPE_SPEED);
    this.step(dt);
    this.updateScare(dt);
    this.showPrompt(this.msg || this.scareState || this.anim || this.leaving ? null : this.near());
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
    const ch = this.anim ? this.anim.h : hallwayHeight(c.y);
    c.draw(ctx, ch);
    this.drawFront(ctx, t);
    // darkness with holes of light (cached light sprite, see engine/darkness.js)
    const d = this.dark; d.begin();
    for (const l of this.lights(t)) d.light(l.x, l.y, l.r * (l.steady ? 1 : dim), l.a);
    const k = ch / BASE_H;
    d.light(c.x, c.y - 56 * k, Math.max(40, 60 * k), .5);
    d.draw(ctx);
    if (dim > .3) this.drawGlow(ctx, t);
    this.drawMessage(ctx);
    if (!this.msg) drawBoostBar(ctx);
    if (this.t < 3 && !this.msg) { ctx.save(); ctx.globalAlpha = Math.min(1, 3 - this.t); text(ctx, '~ ' + this.name + ' ~', 320, 26, 14, '#e9d9b0', 'center', true); ctx.restore(); }
    const black = Math.max(this.fade, this.leaving ? Math.min(1, this.leaving.t / .35) : 0);
    if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, W, H); }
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
