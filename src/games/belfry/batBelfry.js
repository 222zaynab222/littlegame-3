import {MiniGame, W, H} from '../../engine/miniGame.js';
import {SpatialGrid} from '../../engine/spatialGrid.js';
import {Darkness} from '../../engine/darkness.js';
import {glowSprite} from '../../engine/sprites.js';
import {Vehicle} from '../../engine/vehicle.js';
import {Bat} from './bat.js';
import {BelfryKey} from './belfryKey.js';
import {LanternBearer} from './lanternBearer.js';
import {paintBelfry} from './belfryBackground.js';
import {text, panel} from '../../ui/draw.js';
import {sound} from '../../core/sound.js';

const BAT_COUNT = 140;
const KEY_SPOTS = [[90, 90], [550, 95], [150, 280], [500, 285], [320, 250]];
const MIDNIGHT = 60;               // seconds before the bell strikes
const LIGHT = 44, FLARE_LIGHT = 120, FLARE_STEPS = 50, FLARE_COOLDOWN = 240;

// BAT BELFRY — a flock of 140 bats guards five keys in the bell tower.
// Flocking uses a SpatialGrid so each bat only checks the bats around it.
export class BatBelfry extends MiniGame{
  constructor(ctx, assets){
    super(ctx, assets, {title: 'Bat Belfry', color: '#e0b060', rules: [
      'Récupère les 5 clés gardées par les chauves-souris avant minuit.',
      'Elles fuient ta lanterne… sauf celles dont tu as volé la clé !',
      'Espace : éclat de lanterne (les disperse toutes). Flèches / ZQSD : marcher.',
    ]});
  }

  setup(){
    if (!this.bg) { this.bg = paintBelfry(W, H); this.dark = new Darkness(W, H, 'rgba(8,4,14,.66)'); }   // once
    this.player = new LanternBearer(320, 330);
    this.keys = KEY_SPOTS.map(([x, y], i) => new BelfryKey(x, y, i));
    this.bats = [];
    for (let i = 0; i < BAT_COUNT; i++) {
      const home = this.keys[i % this.keys.length];
      this.bats.push(new Bat(home.x + Math.random() * 60 - 30, home.y + Math.random() * 40 - 20, home));
    }
    this.grid = new SpatialGrid(W, H, 32);
    this.courage = 100; this.flare = 0; this.cooldown = 0; this.collected = 0; this.shield = 0;
  }

  onKey(k){
    if (k === ' ' && this.cooldown <= 0) { this.flare = FLARE_STEPS; this.cooldown = FLARE_COOLDOWN; sound.play('specialMove'); }
  }

  get light(){ return this.flare > 0 ? FLARE_LIGHT : LIGHT; }

  step(keys){
    const p = this.player, light = this.light, flare = this.flare > 0;
    this.grid.insertAll(this.bats);
    for (let i = 0; i < this.bats.length; i++) this.bats[i].applyBehaviors(this.grid, p, light, flare);
    for (let i = 0; i < this.bats.length; i++) this.bats[i].update();
    p.applyBehaviors(keys); p.update();
    for (const k of this.keys) { k.applyBehaviors(); k.update(); }

    // bites: only the bats in the cells around the player are tested (squared distances)
    const n = this.grid.query(p.x, p.y - 10, 16), near = this.grid.result;
    for (let i = 0; i < n; i++) {
      const b = near[i], dx = b.x - p.x, dy = b.y - (p.y - 10);
      if (this.shield === 0 && b.biteCooldown === 0 && dx * dx + dy * dy < 10 * 10) {
        b.biteCooldown = 90; this.shield = 30; this.courage -= b.angry ? 9 : 6;
        b.applyForce(dx * .3, dy * .3);
        if (this.courage > 0) sound.play('playerHurt');
      }
    }

    for (const k of this.keys) {
      if (k.collected) continue;
      const dx = k.x - p.x, dy = k.y - (p.y - 10);
      if (dx * dx + dy * dy < 16 * 16) {
        k.collected = true; this.collected++; sound.play('pickup');
        this.popup(k.x, k.y - 8, `clé ${this.collected}/5`, '#ffe28a');
      }
    }

    if (this.shield > 0) this.shield--;
    if (this.flare > 0) this.flare--;
    if (this.cooldown > 0) this.cooldown--;
    if (this.collected === this.keys.length) this.finish(true, `Les 5 clés en ${Math.round(this.time)} s, avec ${Math.max(0, Math.round(this.courage))} % de courage.`);
    else if (this.courage <= 0) this.finish(false, 'Les chauves-souris ont eu raison de ton courage.');
    else if (this.time >= MIDNIGHT) this.finish(false, 'Minuit a sonné… les clés restent au clocher.');
  }

  render(c){
    c.drawImage(this.bg, 0, 0);
    const p = this.player;
    for (const k of this.keys) if (!k.collected) k.show(c);
    for (let i = 0; i < this.bats.length; i++) this.bats[i].show(c);
    p.show(c, this.assets.character, this.time, this.flare > 0);
    // darkness with the lantern, the keys and the windows as light sources
    const d = this.dark; d.begin();
    d.light(p.x + 7, p.y - 14, this.light * 1.6);
    for (const k of this.keys) if (!k.collected) d.light(k.x, k.y, 34, .7);
    d.light(110, 60, 90, .5); d.light(320, 60, 90, .5); d.light(530, 60, 90, .5);
    d.draw(c);
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = glowSprite('255,190,90', Math.round(this.light)); c.globalAlpha = this.flare > 0 ? .5 : .25; c.drawImage(g, p.x + 7 - g.width / 2, p.y - 14 - g.height / 2);
    c.restore();
    if (Vehicle.debug) { this.grid.drawDebug(c); c.save(); c.strokeStyle = 'rgba(255,200,90,.6)'; c.beginPath(); c.arc(p.x, p.y - 12, this.light, 0, Math.PI * 2); c.stroke(); c.restore(); }
  }

  drawHud(c){
    panel(c, 6, 6, 92, 24, 'rgba(20,10,26,.8)', '#e0b060');
    for (const k of this.keys) { if (k.collected) k.show(c); else { c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(k.slotX - 4, k.slotY - 2, 9, 4); } }
    panel(c, 104, 6, 112, 24, 'rgba(20,10,26,.8)', '#e0b060');
    text(c, 'courage', 112, 21, 9, '#d6c6d1', 'left');
    c.fillStyle = '#3a1a2a'; c.fillRect(156, 14, 54, 8);
    c.fillStyle = this.courage > 30 ? '#e0b060' : '#ff5050'; c.fillRect(156, 14, Math.max(0, 54 * this.courage / 100), 8);
    const left = Math.max(0, MIDNIGHT - this.time), sec = Math.ceil(left);
    panel(c, 534, 6, 100, 24, 'rgba(20,10,26,.8)', left < 15 ? '#ff6060' : '#e0b060');
    text(c, `minuit − ${sec} s`, 584, 22, 10, left < 15 ? '#ff9a9a' : '#f6e5b0', 'center', true);
    const ready = this.cooldown <= 0;
    text(c, ready ? 'Espace : éclat prêt' : 'éclat en recharge…', 320, 352, 9, ready ? '#ffe28a' : '#8a7a8a');
  }
}
