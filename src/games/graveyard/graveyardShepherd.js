import {MiniGame, W, H} from '../../engine/miniGame.js';
import {offscreen} from '../../engine/sprites.js';
import {Darkness} from '../../engine/darkness.js';
import {Vehicle} from '../../engine/vehicle.js';
import {mulberry} from '../../scenes/hallwayRoom.js';
import {Shepherd, LANTERN} from './shepherd.js';
import {LostSoul} from './lostSoul.js';
import {Reaper} from './reaper.js';
import {Tombstone} from './tombstone.js';
import {text, panel} from '../../ui/draw.js';
import {sound} from '../../core/sound.js';

const SOULS = 18, GOAL = 12, TIME = 120;
const CRYPT = {x: 580, y: 82};          // the crypt door, where souls are safe

// GRAVEYARD SHEPHERD — gather the lost souls behind you and lead them into the crypt,
// while the reaper hunts the stragglers. Lantern = the reaper keeps its distance.
export class GraveyardShepherd extends MiniGame{
  constructor(ctx, assets){
    super(ctx, assets, {title: 'Graveyard Shepherd', color: '#a8c8e0', rules: [
      `Approche-toi des âmes perdues : elles te suivent. Guide-en ${GOAL} jusqu’à la crypte.`,
      'La Faucheuse poursuit les âmes isolées, mais craint ta lanterne.',
      'Ne va pas trop vite : une âme qui te perd de vue se perd à nouveau.',
    ]});
    this.tombs = placeTombs();
    this.bg = paintGraveyard(this.tombs);
    this.dark = new Darkness(W, H, 'rgba(4,6,16,.6)');
  }

  setup(){
    this.player = new Shepherd(70, 320);
    this.reaper = new Reaper(330, 60);
    this.souls = [];
    while (this.souls.length < SOULS) {
      const x = 30 + Math.random() * 520, y = 60 + Math.random() * 280;
      if ((x - 70) ** 2 + (y - 320) ** 2 < 90 * 90 || (x - CRYPT.x) ** 2 + (y - CRYPT.y) ** 2 < 120 * 120) continue;
      if (this.tombs.some(t => (t.x - x) ** 2 + (t.y - y) ** 2 < (t.r + 10) ** 2)) continue;
      this.souls.push(new LostSoul(x, y));
    }
    this.saved = 0; this.taken = 0;
  }

  step(keys){
    const p = this.player, r = this.reaper, souls = this.souls, tombs = this.tombs;
    p.applyBehaviors(keys); p.update(tombs);
    r.applyBehaviors(souls, p, tombs); r.update();
    for (let i = 0; i < souls.length; i++) souls[i].applyBehaviors(p, souls, tombs, r, CRYPT);
    for (let i = 0; i < souls.length; i++) {
      const s = souls[i]; s.update();
      if (!s.active) continue;
      const cx = s.x - CRYPT.x, cy = s.y - CRYPT.y;
      if (s.state === 'following' && cx * cx + cy * cy < 36 * 36) {
        s.state = 'saved'; this.saved++; sound.play('pickup'); this.popup(CRYPT.x, CRYPT.y - 20, `${this.saved} / ${GOAL}`, '#e8f6ff');
        continue;
      }
      const rx = s.x - r.x, ry = s.y - r.y;
      if (rx * rx + ry * ry < 10 * 10) { s.state = 'taken'; this.taken++; sound.play('playerHurt'); this.popup(s.x, s.y - 10, 'emportée…', '#ff8a8a'); r.target = null; }
    }
    // faded souls leave the list (swap-remove)
    for (let i = souls.length - 1; i >= 0; i--) if (souls[i].fade <= 0) { souls[i] = souls[souls.length - 1]; souls.pop(); }

    if (this.saved >= GOAL) this.finish(true, `${this.saved} âmes à l’abri en ${Math.round(this.time)} s.`);
    else if (SOULS - this.taken < GOAL) this.finish(false, 'La Faucheuse a emporté trop d’âmes.');
    else if (this.time >= TIME) this.finish(false, `L’aube est là : ${this.saved} / ${GOAL} âmes sauvées.`);
  }

  render(c){
    c.drawImage(this.bg, 0, 0);
    const p = this.player, r = this.reaper;
    // draw from back to front (y order) so graves overlap correctly
    const list = this.drawList || (this.drawList = []);
    list.length = 0;
    for (const t of this.tombs) list.push(t);
    for (const s of this.souls) if (s.state === 'lost') list.push(s);    // the others glow over the darkness
    list.push(p, r);
    list.sort(byY);
    for (const o of list) { if (o === p) p.show(c, this.assets.character, this.time); else o.show(c); }

    const d = this.dark; d.begin();
    d.light(p.x + 7, p.y - 16, LANTERN * 2.2);
    d.light(CRYPT.x, CRYPT.y - 10, 70, .7);
    for (const s of this.souls) if (s.state === 'lost') d.light(s.x, s.y, 18, .4);
    d.draw(c);
    for (const s of this.souls) if (s.state !== 'lost') s.show(c);
    if (Vehicle.debug) { c.save(); c.strokeStyle = 'rgba(160,255,200,.5)'; c.beginPath(); c.arc(CRYPT.x, CRYPT.y, 36, 0, Math.PI * 2); c.stroke(); c.restore(); }
  }

  drawHud(c){
    panel(c, 6, 6, 150, 24, 'rgba(20,10,26,.8)', '#a8c8e0');
    text(c, `sauvées ${this.saved} / ${GOAL}`, 14, 22, 10, '#e8f6ff', 'left', true);
    const following = this.souls.reduce(countFollowing, 0);
    text(c, `${following} te suivent`, 164, 22, 9, '#b8d0dc', 'left');
    panel(c, 440, 6, 88, 24, 'rgba(20,10,26,.8)', this.taken ? '#ff6060' : '#a8c8e0');
    text(c, `emportées ${this.taken}`, 484, 22, 9, '#ffb0b0', 'center');
    const left = Math.max(0, TIME - this.time);
    panel(c, 534, 334, 100, 22, 'rgba(20,10,26,.8)', left < 20 ? '#ff6060' : '#a8c8e0');
    text(c, `aube − ${Math.ceil(left)} s`, 584, 349, 10, '#f6e5b0', 'center', true);
  }
}

function byY(a, b){ return a.y - b.y; }
function countFollowing(n, s){ return n + (s.state === 'following' ? 1 : 0); }

// graves on a jittered grid, leaving room for the path, the start and the crypt
function placeTombs(){
  const R = mulberry(9001), out = [];
  for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 8; gx++) {
    const x = 60 + gx * 68 + (R() - .5) * 30, y = 110 + gy * 62 + (R() - .5) * 20;
    if ((x - 70) ** 2 + (y - 320) ** 2 < 70 * 70 || (x - CRYPT.x) ** 2 + (y - CRYPT.y) ** 2 < 90 * 90 || R() < .35) continue;
    out.push(new Tombstone(x, y, Math.floor(R() * 3)));
  }
  return out;
}

// the graveyard ground, fence and crypt, painted once
function paintGraveyard(){
  const c = offscreen(W, H), g = c.getContext('2d'), R = mulberry(31);
  const sky = g.createLinearGradient(0, 0, 0, 40); sky.addColorStop(0, '#0c0c22'); sky.addColorStop(1, '#1c1a34');
  g.fillStyle = sky; g.fillRect(0, 0, W, 40);
  g.fillStyle = '#e8e4c8'; g.beginPath(); g.arc(90, 18, 10, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1c1a34'; g.beginPath(); g.arc(95, 15, 9, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1a2a1a'; g.fillRect(0, 36, W, H - 36);
  for (let i = 0; i < 1600; i++) { const v = 34 + Math.floor(R() * 22); g.fillStyle = `rgb(${v - 14},${v},${v - 16})`; g.fillRect(Math.floor(R() * W), 36 + Math.floor(R() * (H - 36)), 2, 1); }
  // path from the gate to the crypt
  g.fillStyle = '#3a3428';
  for (let t = 0; t <= 1; t += .004) { const x = 40 + t * 540, y = 340 - t * 250 + Math.sin(t * 7) * 30; g.fillRect(Math.round(x) - 7, Math.round(y) - 4, 14, 8); }
  // fence
  g.fillStyle = '#0a0a10'; g.fillRect(0, 38, W, 2);
  for (let x = 4; x < W; x += 8) { g.fillRect(x, 30, 2, 12); g.fillRect(x - 1, 29, 4, 2); }
  // crypt
  const cx = CRYPT.x, cy = CRYPT.y;
  g.fillStyle = '#4a4a58'; g.fillRect(cx - 36, cy - 44, 72, 44); g.fillStyle = '#5a5a6a'; g.fillRect(cx - 40, cy - 50, 80, 8);
  g.fillStyle = '#6a6a7a'; g.beginPath(); g.moveTo(cx - 42, cy - 50); g.lineTo(cx, cy - 72); g.lineTo(cx + 42, cy - 50); g.fill();
  g.fillStyle = '#c8c8d0'; g.fillRect(cx - 1, cy - 70, 2, 12); g.fillRect(cx - 5, cy - 66, 10, 2);
  g.fillStyle = '#0a0812'; g.fillRect(cx - 12, cy - 30, 24, 30); g.fillRect(cx - 9, cy - 34, 18, 4);
  g.fillStyle = '#3a3a48'; g.fillRect(cx - 18, cy, 36, 4);
  // drifting fog patches (static)
  for (let i = 0; i < 9; i++) {
    const x = R() * W, y = 60 + R() * 280, rr = 40 + R() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(180,190,220,.10)'); gr.addColorStop(1, 'rgba(180,190,220,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  return c;
}
