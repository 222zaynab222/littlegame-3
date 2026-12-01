import {RoomScene} from '../roomScene.js';
import {Chandelier} from './chandelier.js';
import {BalconyGhost} from './balconyGhost.js';
import {paintStaircase, PORTRAIT, KITCHEN_DOOR, WINDOWS, CLOCK_X, COAT_X, CANDELABRA_FLAMES} from './staircasePainting.js';
import {r, flame} from '../paint.js';
import {glowSprite} from '../../engine/sprites.js';
import {sound} from '../../core/sound.js';

import {hallwayHeight} from '../../scenes/hallway.js';

// the path up a flight of stairs (side = -1 left, 1 right): foot of the stairs → each tread →
// along the balcony → the doorway upstairs. Zay gets smaller as she climbs (she goes away from us).
function stairsPath(side, fromX, fromY){
  const m = x => side < 0 ? x : 640 - x, sideFace = side < 0 ? 'right' : 'left';
  return [
    {x: fromX, y: fromY, h: hallwayHeight(fromY)},
    {x: m(70), y: 270, h: 90, face: 'back'},
    {x: m(70), y: 257, h: 86, face: sideFace},
    {x: m(180), y: 129, h: 56, face: sideFace, step: 18},
    {x: m(186), y: 121, h: 54, face: sideFace},
    {x: m(300), y: 121, h: 54, face: sideFace, step: 22},
    {x: 320, y: 117, h: 52, face: 'back'},
  ];
}

// THE GRAND STAIRCASE — the hall between the hallway, the kitchen and (one day) the upper floor.
export class GrandStaircase extends RoomScene{
  constructor(ctx, canvas, character, hooks){
    super(ctx, canvas, character, hooks, {
      id: 'staircase', name: 'The Grand Staircase', bg: paintStaircase(), scareFace: 'lord',
      entries: {hallway: 60, kitchen: 320, landing: 320},
      spots: [
        {id: 'hallway', x: 30, label: '← Back to the hallway', to: 'hallway'},
        {id: 'stairsL', x: 86, label: 'Go upstairs', py: 200, use: room => room.climb(-1)},
        {id: 'clock', x: CLOCK_X, label: 'Look at the clock', py: 182, boost: 'fire',
          use: (room, n) => n === 1 ? ['A grandfather clock. It stopped at 11:58.', 'Something is stuck behind the pendulum… a box of matches!'] : ['Tick… No. It still says 11:58.']},
        {id: 'portrait', x: 266, label: 'Look at the portrait', py: PORTRAIT.y, use: (room, n) => room.lookAtPortrait(n)},
        {id: 'kitchen', x: 320, label: 'Go into the kitchen', py: KITCHEN_DOOR.y - 6, to: 'kitchen'},
        {id: 'coat', x: COAT_X, label: 'Search the coat', py: 186, boost: 'garlic',
          use: (room, n) => n === 1 ? ['A long black coat and a top hat. The coat is still warm.', 'There is something in the pocket… a clove of garlic?'] : ['The coat is cold now. And it hangs on a different hook.']},
        {id: 'stairsR', x: 556, label: 'Go upstairs', py: 200, use: room => room.climb(1)},
      ],
    });
    this.chandelier = new Chandelier();
    this.ghost = null; this.nextGhost = 12; this.nextSteps = 20;
  }

  enter(from){
    super.enter(from); this.ghost = null; this.nextGhost = 10 + Math.random() * 15; this.nextSteps = 15 + Math.random() * 20;
    if (from === 'landing') {                        // coming down: the climb, backwards
      const up = stairsPath(-1, 96, 326), path = up.slice().reverse().map(p => ({x: p.x, y: p.y, h: p.h}));
      // each point describes the segment that arrives at it: direction faced, step sounds
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], b = path[i];
        b.face = b.x < a.x - 1 ? 'left' : b.x > a.x + 1 ? 'right' : 'front';
        b.step = up[up.length - i].step;
      }
      path[path.length - 1].face = 'front';
      this.fade = .8; this.playPath(path, 150);
    }
  }

  // walk up the left (-1) or right (1) flight, then go to the upper floor
  climb(side){
    const c = this.character;
    sound.play('stairsCreak');
    this.playPath(stairsPath(side, c.x, c.y), 150, () => this.leave('landing'));
    return null;
  }

  // first look: a portrait. Second look: he is not in it any more…
  lookAtPortrait(n){
    if (n === 1) return ['Lord Ashgrave, first master of the house.', 'His painted eyes look wet. And they follow you.'];
    if (n === 2) {
      this.say(['The portrait looks different.', 'His eyes are closed now. Were they closed before?'], () => {
        if (!this.scare('lord')) this.say(['…You blink. His eyes are open again.']);
      });
      return null;
    }
    return ['The portrait looks perfectly normal. Too normal.'];
  }

  step(dt){
    const ch = this.chandelier;
    if (this.scareState && this.scareState.phase === 'build') ch.push(.08);
    ch.applyBehaviors(); ch.update();
    // the lady on the balcony
    if (this.ghost) { this.ghost.applyBehaviors(); this.ghost.update(); if (this.ghost.done) { this.ghost = null; this.nextGhost = this.t + 25 + Math.random() * 25; } }
    else if (this.t > this.nextGhost) { this.ghost = new BalconyGhost(Math.random() < .5); ch.push(.6); }
    // footsteps upstairs
    if (this.t > this.nextSteps) {
      this.nextSteps = this.t + 18 + Math.random() * 25;
      for (let i = 0; i < 4; i++) setTimeout(() => { if (this.active) sound.play('footstepsUpstairs'); }, i * 380);
    }
  }

  lights(){
    const L = [];
    for (const f of CANDELABRA_FLAMES) L.push({x: f.x, y: f.y, r: 70, a: .7});
    const ch = this.chandelier; L.push({x: ch.x, y: ch.y, r: 150, a: .85});
    for (const wx of WINDOWS) L.push({x: wx, y: 86, r: 60, a: .5, steady: true});
    L.push({x: 320, y: 160, r: 40, a: .4});
    return L;
  }

  drawBack(ctx){
    // the portrait's eyes follow the player (red when she is right under it)
    const c = this.character, dx = Math.max(-1, Math.min(1, Math.round((c.x - 320) / 90)));
    const close = Math.abs(c.x - 320) < 30, col = close || (this.scareState && this.scareState.phase === 'build') ? '#ff2a3a' : '#cfc8a8';
    r(ctx, 315 + dx, 155, 2, 2, col); r(ctx, 323 + dx, 155, 2, 2, col);
    if (this.ghost) this.ghost.show(ctx);
    this.chandelier.show(ctx);
  }

  drawGlow(ctx, t){
    const ch = this.chandelier.candles();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = glowSprite('255,150,60', 40);
    for (const f of CANDELABRA_FLAMES) ctx.drawImage(g, f.x - 40, f.y - 40);
    const cg = glowSprite('255,190,110', 90); ctx.globalAlpha = .6; ctx.drawImage(cg, this.chandelier.x - 90, this.chandelier.y - 90);
    ctx.restore();
    CANDELABRA_FLAMES.forEach((f, i) => flame(ctx, f.x, f.y, t, i));
    ch.forEach((f, i) => flame(ctx, f.x, f.y, t, i + 7));
  }
}
