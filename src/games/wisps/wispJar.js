import {MiniGame, W, H} from '../../engine/miniGame.js';
import {SpatialGrid} from '../../engine/spatialGrid.js';
import {offscreen} from '../../engine/sprites.js';
import {Vehicle} from '../../engine/vehicle.js';
import {Wisp, WISP_KINDS} from './wisp.js';
import {JarCarrier} from './jarCarrier.js';
import {text, panel} from '../../ui/draw.js';
import {sound} from '../../core/sound.js';

const TIME = 60, GOAL = 20;
const MIX = [['common', 20], ['shy', 9], ['gold', 3]];

// WILL-O'-WISP JAR — catch glowing wisps in the mansion garden before the night ends.
export class WispJar extends MiniGame{
  constructor(ctx, assets){
    super(ctx, assets, {title: 'Will-o’-Wisp Jar', color: '#9ae0b0', rules: [
      `Attrape ${GOAL} points de feux follets en ${TIME} s.`,
      'Verts = 1 pt · bleus (timides, rapides) = 2 pts · dorés = 5 pts.',
      'Ils esquivent ton bocal : coince-les. Espace : élan rapide.',
    ]});
    this.grid = new SpatialGrid(W, H, 32);
  }

  // the garden: the mansion picture, darkened once into an offscreen canvas
  background(){
    if (this.bg) return this.bg;
    const img = this.assets.outside, c = offscreen(W, H), g = c.getContext('2d');
    if (img && img.complete && img.naturalWidth) { g.drawImage(img, 0, 0, W, H); this.bg = c; }
    else { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a1430'); gr.addColorStop(1, '#0e1a12'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    g.fillStyle = 'rgba(8,6,24,.62)'; g.fillRect(0, 0, W, H);
    return c;
  }

  setup(){
    this.player = new JarCarrier(320, 330);
    this.wisps = [];
    for (const [kind, n] of MIX) for (let i = 0; i < n; i++)
      this.wisps.push(new Wisp(40 + Math.random() * 560, 50 + Math.random() * 220, kind));
    this.free = this.wisps.slice();
    this.points = 0; this.caught = 0;
  }

  onKey(k){ if (k === ' ' && this.player.startDash()) sound.play('specialMove'); }

  step(keys){
    const p = this.player;
    p.applyBehaviors(keys); p.update();
    this.grid.insertAll(this.free);
    for (let i = 0; i < this.wisps.length; i++) this.wisps[i].applyBehaviors(this.grid, p);
    for (let i = 0; i < this.wisps.length; i++) this.wisps[i].update();

    const cx = p.x + 4, cy = p.y - 14;
    for (let i = this.free.length - 1; i >= 0; i--) {
      const w = this.free[i], dx = w.x - cx, dy = w.y - cy;
      if (dx * dx + dy * dy < 14 * 14) {
        w.catchBy(); this.free.splice(i, 1);
        this.points += w.k.points; this.caught++;
        sound.play('pickup'); this.popup(w.x, w.y - 6, '+' + w.k.points, w.k.core);
      }
    }
    if (this.points >= GOAL) this.finish(true, `${this.points} points en ${Math.round(this.time)} s — ${this.caught} feux follets dans le bocal.`);
    else if (this.time >= TIME) this.finish(false, `Le jour se lève : ${this.points} / ${GOAL} points seulement.`);
  }

  render(c){
    c.drawImage(this.background(), 0, 0);
    for (let i = 0; i < this.free.length; i++) this.free[i].show(c);
    this.player.show(c, this.assets.character, this.time, this.caught);
    for (let i = 0; i < this.wisps.length; i++) if (this.wisps[i].caught) this.wisps[i].show(c);
    if (Vehicle.debug) this.grid.drawDebug(c);
  }

  drawHud(c){
    panel(c, 6, 6, 150, 24, 'rgba(20,10,26,.8)', '#9ae0b0');
    text(c, `${this.points} / ${GOAL} points`, 14, 22, 11, '#e8fff0', 'left', true);
    const left = Math.max(0, TIME - this.time);
    panel(c, 544, 6, 90, 24, 'rgba(20,10,26,.8)', left < 10 ? '#ff6060' : '#9ae0b0');
    text(c, `${Math.ceil(left)} s`, 589, 22, 11, left < 10 ? '#ff9a9a' : '#f6e5b0', 'center', true);
    let x = 170;
    for (const kind in WISP_KINDS) {
      const k = WISP_KINDS[kind];
      c.fillStyle = `rgb(${k.rgb})`; c.fillRect(x, 15, 4, 4);
      text(c, `${k.points}`, x + 8, 21, 9, '#d6c6d1', 'left'); x += 26;
    }
    text(c, this.player.cooldown > 0 ? 'élan en recharge…' : 'Espace : élan', 320, 352, 9, this.player.cooldown > 0 ? '#8a7a8a' : '#c8ffd8');
  }
}
