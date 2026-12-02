import {MiniGame, W, H} from '../../engine/miniGame.js';
import {ChaseLevel, GROUND, LEVEL_END} from './chaseLevel.js';
import {Runner} from './runner.js';
import {FrankenChaser} from './frankenChaser.js';
import {WitchChaser} from './witchChaser.js';
import {VampireChaser} from './vampireChaser.js';
import {ThrownBoost} from './thrownBoost.js';
import {house, BOOSTS} from '../../house/houseState.js';
import {drawBoostIcon} from '../../house/boostIcons.js';
import {text, panel} from '../../ui/draw.js';
import {sound} from '../../core/sound.js';

const GRACE = 2.2;                   // seconds before the monsters can catch you
const STUN = {vampire: 260, witch: 240, franken: 220};
const BOOST_FOR = {garlic: 'vampire', water: 'witch', fire: 'franken'};
const KEYS = {'1': 'garlic', '2': 'water', '3': 'fire'};
const NAMES = {vampire: 'THE VAMPIRE', witch: 'THE WITCH', franken: 'FRANKENSTEIN'};

// THE FINAL CHASE — a side-scrolling run through the house to the attic, with the three monsters
// on your heels. Throw the boosts found in the rooms to push each monster back.
// When it ends, `ending` is 'escape' or the monster that caught you; main.js then plays that
// ending's comic (story/comics.js → ENDINGS).
export class FinalChase extends MiniGame{
  constructor(ctx, assets){
    super(ctx, assets, {title: 'The Final Chase', color: '#ff3a4a', rules: [
      'Run to the attic where your friends are trapped! The three monsters are right behind you.',
      '← → run · ↑ / Space jump · potions: 1 garlic (Vampire) · 2 water (Witch) · 3 fire (Frankenstein)',
      'Frankenstein never stops, the Witch dives from above, the Vampire appears in front of you.',
    ]});
  }

  setup(){
    this.level = new ChaseLevel(Math.floor(Math.random() * 1e6));
    this.player = new Runner(120, GROUND);
    const m = this.assets.monsters;
    this.monsters = [new FrankenChaser(-150, m.franken.right), new WitchChaser(-260, m.witch.right), new VampireChaser(-330, m.vampire.right)];
    this.thrown = [];
    // the boosts found in the house (at least one of each, so the chase can be played on its own)
    this.boosts = {};
    for (const k in BOOSTS) this.boosts[k] = Math.max(1, house.boosts[k]);
    this.ending = null; this.endT = 0; this.camX = 0;
  }

  onKey(k){
    if (k === 'arrowup' || k === 'w' || k === 'z' || k === ' ') this.player.jump();
    const kind = KEYS[k];
    if (kind && this.boosts[kind] > 0) {
      const target = this.monsters.find(m => m.who === BOOST_FOR[kind]);
      this.boosts[kind]--; sound.play('specialMove');
      this.thrown.push(new ThrownBoost(this.player.x, this.player.y - 30, kind, target));
    }
  }

  step(keys){
    const p = this.player, L = this.level;
    p.applyBehaviors(keys); p.update(L);
    if (p.y > H + 40) {                                  // fell into a pit: back on the floor, monsters gain ground
      p.x = p.safeX - 40; p.y = GROUND - 60; p.vx = 0; p.vy = 0; p.hurt = 70; sound.play('playerHurt');
      this.popup(p.x - this.camX, GROUND - 70, 'Ouch!', '#ff8a8a');
    }
    for (const m of this.monsters) { m.applyBehaviors(p, L); m.update(); }
    for (const b of this.thrown) {
      b.applyBehaviors(); b.update();
      if (b.hit) { b.life = 0; b.target.stun(STUN[b.target.who]); sound.play('boostFound'); this.popup(b.target.x - this.camX, b.target.y - b.target.h - 10, BOOSTS[b.kind].name + '!', BOOSTS[b.kind].color); }
    }
    this.thrown = this.thrown.filter(b => b.life > 0);
    L.update();
    this.camX += (Math.max(0, p.x - 220) - this.camX) * .12;

    if (p.x >= LEVEL_END) return this.end('escape');
    if (this.time > GRACE && !p.hurt) for (const m of this.monsters) if (m.touches(p)) return this.end(m.who);
  }

  end(result){
    this.ending = result; this.state = 'ending'; this.endT = 0;
    sound.play(result === 'escape' ? 'gameWon' : 'scare');
  }

  update(dt, keys){ super.update(dt, keys); if (this.state === 'ending') this.endT += dt; }

  // while the ending is announced, only Esc does something (main.js then plays the comic)
  key(k){ if (this.state === 'ending') return k === 'escape' ? 'exit' : null; return super.key(k); }
  click(x, y){ return this.state === 'ending' ? null : super.click(x, y); }

  get closest(){ let d = Infinity; for (const m of this.monsters) if (m.visible && !m.stunned) d = Math.min(d, Math.abs(m.x - this.player.x) + Math.abs(m.y - this.player.y) * .5); return d; }

  render(c){
    const cam = this.camX;
    this.level.draw(c, cam, this.time);
    for (const m of this.monsters) m.show(c, cam);
    this.player.show(c, this.assets.character, this.time, cam);
    for (const b of this.thrown) b.show(c, cam);
    // danger: the screen edges turn red when a monster is close
    const d = this.closest;
    if (d < 160) { const a = (1 - d / 160) * .5, g = c.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 380); g.addColorStop(0, 'rgba(160,0,20,0)'); g.addColorStop(1, `rgba(160,0,20,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (this.state === 'play' && this.time < GRACE) text(c, 'RUN!', W / 2, 150, 40 + Math.sin(this.time * 10) * 3, '#ffd23a', 'center', true);
    if (this.state === 'ending') {
      c.save(); c.fillStyle = `rgba(0,0,0,${Math.min(.8, this.endT)})`; c.fillRect(0, 0, W, H); c.restore();
      const msg = this.ending === 'escape' ? 'YOU MADE IT!' : 'CAUGHT BY ' + NAMES[this.ending] + '!';
      text(c, msg, W / 2, 180, 30, this.ending === 'escape' ? '#ffd23a' : '#ff3a4a', 'center', true);
    }
  }

  drawHud(c){
    if (this.state === 'ending') return;
    // progress to the attic, with the monsters behind you
    const x0 = 150, w = 340, prog = x => Math.max(0, Math.min(1, x / LEVEL_END));
    panel(c, x0 - 8, 6, w + 16, 22, 'rgba(20,10,26,.85)', '#ff3a4a');
    c.fillStyle = '#3a2a3a'; c.fillRect(x0, 15, w, 4);
    c.fillStyle = '#ffd23a'; c.fillRect(x0, 15, w * prog(this.player.x), 4);
    const col = {franken: '#6ac04a', witch: '#3a8a4a', vampire: '#c0303a'};
    for (const m of this.monsters) { c.fillStyle = col[m.who]; c.fillRect(x0 + w * prog(m.x) - 2, 11, 4, 12); }
    c.fillStyle = '#ffffff'; c.fillRect(x0 + w * prog(this.player.x) - 2, 10, 4, 14);
    text(c, 'ATTIC', x0 + w + 4, 21, 8, '#ffe9a0', 'left');
    // boosts and their keys
    panel(c, 6, 6, 128, 22, 'rgba(20,10,26,.85)', '#8a6a2a');
    let k = 0;
    for (const kind in BOOSTS) { const x = 18 + k * 40; drawBoostIcon(c, kind, x, 17); text(c, `${k + 1}·${this.boosts[kind]}`, x + 8, 21, 8, this.boosts[kind] ? BOOSTS[kind].color : '#5a4a5a', 'left', true); k++; }
  }
}
