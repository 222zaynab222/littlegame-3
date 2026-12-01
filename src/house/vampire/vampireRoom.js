import {RoomScene} from '../roomScene.js';
import {HangingBat} from './hangingBat.js';
import {paintVampireRoom, MIRROR, CANDELABRA_X, COFFIN, GOBLET_X, GOTHIC, BEAM_Y, FLAMES} from './vampireRoomPainting.js';
import {r, flame} from '../paint.js';
import {glowSprite} from '../../engine/sprites.js';
import {sound} from '../../core/sound.js';

// THE VAMPIRE'S BEDROOM — a coffin instead of a bed, a mirror that doesn't want you, bats.
export class VampireRoom extends RoomScene{
  constructor(ctx, canvas, character, hooks){
    super(ctx, canvas, character, hooks, {
      id: 'vampireRoom', name: "The Vampire's Bedroom", bg: paintVampireRoom(), scareFace: 'vampire',
      entries: {landing: 60},
      spots: [
        {id: 'door', x: 36, label: '← Back to the corridor', py: 104, to: 'landing'},
        {id: 'mirror', x: MIRROR.x + MIRROR.w / 2, label: 'Look in the mirror', py: MIRROR.y - 18, use: (room, n) => room.lookInMirror(n)},
        {id: 'candles', x: CANDELABRA_X, label: 'Look at the candles', py: 190,
          use: (room, n) => n === 1 ? ['Black candles. The flames lean toward you, like they are curious.', 'You reach out… they all go out at once, then light again.'] : ['The candles have all turned to face the coffin.']},
        {id: 'coffin', x: COFFIN.x, label: 'Look in the coffin', py: 140, use: (room, n) => room.lookInCoffin(n)},
        {id: 'goblet', x: GOBLET_X, label: 'Look at the glass', py: 196,
          lines: ['A crystal glass of something red. It is not wine.', 'There is a little label on it: "O negative. Vintage: the last guests."']},
        {id: 'window', x: GOTHIC.x + GOTHIC.w / 2, label: 'Look out the window', py: GOTHIC.y - 18, boost: 'water',
          use: (room, n) => n === 1 ? ['The moon is enormous tonight. Something with wings crosses it.', 'On the sill: a vase of holy water. Somebody hid it here, behind the curtain.'] : ['The moon is a little closer than before.']},
      ],
    });
    this.bats = [380, 404, 430, 452, 290].map((x, i) => new HangingBat(x, BEAM_Y + 1 + (i % 2)));
    this.mirrorGhost = 0; this.nextMirror = 15;
  }

  enter(from){ super.enter(from); this.nextMirror = 12 + Math.random() * 15; }

  lookInMirror(n){
    this.mirrorGhost = 1.2;
    return n === 1 ? ['You stand right in front of the mirror.', 'The room is in it. The candles are in it. You are not.'] : ['Still no reflection. But for a second, someone tall was standing behind you in it.'];
  }

  lookInCoffin(n){
    if (n === 1) return ['The coffin is empty. The red velvet pillow is still warm.', 'There is a long black hair on it… and a hairpin from one of your friends.'];
    if (n === 2) {
      this.say(['You lean closer to the pillow.', 'Behind you, the lid creaks.'], () => { sound.play('coffinLid'); if (!this.scare('vampire')) this.say(['The lid slams shut on its own. Nobody is there.']); });
      return null;
    }
    return ['You are not getting that close again.'];
  }

  step(dt){
    for (const b of this.bats) { b.applyBehaviors(this.character); b.update(); }
    if (this.mirrorGhost > 0) this.mirrorGhost -= dt;
    else if (this.t > this.nextMirror) { this.mirrorGhost = .8; this.nextMirror = this.t + 25 + Math.random() * 25; }
  }

  lights(t){
    const L = FLAMES.map(f => ({x: f.x, y: f.y, r: 70, a: .75}));
    L.push({x: GOTHIC.x + GOTHIC.w / 2, y: GOTHIC.y + 70, r: 110, a: .65, steady: true});
    L.push({x: COFFIN.x, y: 200, r: 60, a: .4});
    L.push({x: MIRROR.x + MIRROR.w / 2, y: MIRROR.y + 50, r: 46, a: .35});
    return L;
  }

  drawBack(ctx){
    // the mirror: the room's darkness… and sometimes a pale tall figure, never you
    const M = MIRROR;
    r(ctx, M.x, M.y, M.w, M.h, '#1a1a24'); r(ctx, M.x + 3, M.y + 4, 3, M.h - 8, 'rgba(255,255,255,.12)');
    if (this.mirrorGhost > 0) { const a = Math.min(1, this.mirrorGhost) * .8; ctx.save(); ctx.globalAlpha = a; r(ctx, M.x + 14, M.y + 22, 12, 12, '#e8e0e4'); r(ctx, M.x + 13, M.y + 18, 14, 6, '#0a0608'); r(ctx, M.x + 16, M.y + 27, 2, 2, '#ff1020'); r(ctx, M.x + 22, M.y + 27, 2, 2, '#ff1020'); r(ctx, M.x + 10, M.y + 34, 20, 50, '#0a0406'); r(ctx, M.x + 8, M.y + 36, 4, 40, '#6a0a1a'); r(ctx, M.x + 28, M.y + 36, 4, 40, '#6a0a1a'); ctx.restore(); }
    for (const b of this.bats) b.show(ctx);
  }

  drawGlow(ctx, t){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = glowSprite('255,120,80', 40); for (const f of FLAMES) ctx.drawImage(g, f.x - 40, f.y - 40);
    ctx.globalAlpha = .25; const m = glowSprite('220,210,170', 60); ctx.drawImage(m, GOTHIC.x + GOTHIC.w / 2 - 60, GOTHIC.y + 70 - 60);
    ctx.restore();
    FLAMES.forEach((f, i) => flame(ctx, f.x, f.y, t, i));
  }
}
