import {RoomScene} from '../roomScene.js';
import {CauldronBubble} from './cauldronBubble.js';
import {FlyingPlate} from './flyingPlate.js';
import {paintKitchen, drawJar, KDOOR, WINDOW, SHELF_X, SHELF_W, SHELF_Y, JARS, TABLE, HEARTH, CAULDRON, CUPBOARD} from './kitchenPainting.js';
import {r, flame} from '../paint.js';
import {glowSprite} from '../../engine/sprites.js';
import {sound} from '../../core/sound.js';

const SURFACE = CAULDRON.y - 10;

// THE KITCHEN — where Lady Ashgrave cooked for the thing in the attic. Storm outside,
// a cauldron still bubbling, jars that look back at you, and a cupboard you shouldn't open.
export class Kitchen extends RoomScene{
  constructor(ctx, canvas, character, hooks){
    super(ctx, canvas, character, hooks, {
      id: 'kitchen', name: 'The Kitchen', bg: paintKitchen(), scareFace: 'hag',
      entries: {staircase: 64},
      spots: [
        {id: 'door', x: 48, label: '← Back to the staircase', py: KDOOR.y + 40, to: 'staircase'},
        {id: 'window', x: WINDOW.x + WINDOW.w / 2, label: 'Look out the window', py: WINDOW.y - 4, boost: 'water',
          use: (room, n) => { room.lightning = 1; sound.play('thunder'); return n === 1 ? ['Rain on the glass. Someone is standing in the garden, waving at you.', '…You came here with your friends. Where are they?', 'Rain leaks in under the window. You fill a little bottle with it.'] : ['Just rain now. And a wet handprint on the outside of the glass.']; }},
        {id: 'jars', x: SHELF_X + SHELF_W / 2, label: 'Look at the jars', py: SHELF_Y[0] - 24,
          use: (room, n) => { room.blink = 40; return n === 1 ? ['Jars of pickled… eyes.', 'One of them blinks.'] : ['They all look at the cupboard now.']; }},
        {id: 'table', x: TABLE.x + TABLE.w / 2, label: 'Read the recipe', py: TABLE.y - 16,
          use: (room, n) => n === 1 ? ['A recipe in a shaky hand: "Soup for the Thing upstairs."', '"One eye, two candles, one moth. Stir counter-clockwise. Do NOT taste."', 'At the bottom: "Monsters hate three things: garlic, water and fire."'] : ['"Do NOT taste." Underlined three times.']},
        {id: 'garlic', x: 381, label: 'Take the garlic', py: 50, boost: 'garlic',
          use: (room, n) => n === 1 ? ['A braid of garlic hangs from the beam. Someone in this house is afraid of it.'] : ['Only the string is left.']},
        {id: 'cauldron', x: CAULDRON.x, label: 'Stir the cauldron', py: HEARTH.open.y - 8, boost: 'fire', boostAfter: 2,
          use: (room, n) => n === 1 ? ['Something is still simmering. It smells like birthday cake.', 'No. Worse.'] : n === 2 ? ['You light a long taper from the fire under the cauldron.'] : ['Bubble. Bubble. It sounds like whispering your name.']},
        {id: 'cupboard', x: CUPBOARD.x + CUPBOARD.w / 2, label: 'Open the cupboard', py: CUPBOARD.y - 10, use: (room, n) => room.openCupboard(n)},
      ],
    });
    this.bubbles = []; this.plate = null;
    this.blink = 0; this.lightning = 0;
  }

  enter(from){ super.enter(from); this.bubbles.length = 0; this.plate = null; this.nextPlate = 20 + Math.random() * 20; this.nextStorm = 8 + Math.random() * 12; }

  openCupboard(n){
    if (n > 1) return ['Empty. Thankfully. (Is it?)'];
    this.say(['The cupboard door is ajar.', 'Something inside is scratching… and humming a lullaby.'], () => {
      sound.play('cupboardBang');
      if (!this.scare('hag')) this.say(['Just brooms. And a broom-shaped hole in the wall.']);
    });
    return null;
  }

  step(dt){
    // cauldron bubbles
    if (Math.random() < .12) { this.bubbles.push(new CauldronBubble(CAULDRON.x - 14 + Math.random() * 28, SURFACE)); }
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i]; b.applyBehaviors(); b.update();
      if (b.popped) { this.bubbles[i] = this.bubbles[this.bubbles.length - 1]; this.bubbles.pop(); if (Math.random() < .15) sound.play('cauldronBubble'); }
    }
    // the poltergeist throws a plate now and then
    if (this.plate) { this.plate.applyBehaviors(); this.plate.update(); if (this.plate.justBroke) sound.play('plateShatter'); if (this.plate.done) this.plate = null; }
    else if (this.t > this.nextPlate) { this.plate = new FlyingPlate(140 + Math.random() * 200, 196, 120 + Math.random() * 400); this.nextPlate = this.t + 30 + Math.random() * 30; }
    // storm
    if (this.t > this.nextStorm) { this.lightning = 1; this.nextStorm = this.t + 15 + Math.random() * 20; setTimeout(() => { if (this.active) sound.play('thunder'); }, 600); }
    this.lightning = Math.max(0, this.lightning - dt * 2.5);
    if (this.blink > 0) this.blink--;
  }

  lights(t){
    const O = HEARTH.open, L = [
      {x: O.x + O.w / 2, y: 236, r: 130 + Math.sin(t * 7) * 6, a: .85},
      {x: CAULDRON.x, y: SURFACE, r: 60, a: .6},
      {x: TABLE.x + 64, y: TABLE.y - 16, r: 70, a: .75},
      {x: HEARTH.x + 8, y: 120, r: 40, a: .6}, {x: HEARTH.x + HEARTH.w - 10, y: 116, r: 40, a: .6},
      {x: WINDOW.x + WINDOW.w / 2, y: WINDOW.y + 36, r: 60, a: .45, steady: true},
    ];
    if (this.lightning > 0) L.push({x: WINDOW.x + 30, y: 120, r: 520 * this.lightning, a: .9, steady: true});
    return L;
  }

  drawBack(ctx, t){
    // jars (the eyes blink when you look at them, and sometimes on their own)
    const blinking = this.blink > 0 && this.blink % 20 < 8 || Math.floor(t * 10) % 97 === 0;
    for (const [x, s, kind] of JARS) drawJar(ctx, x, SHELF_Y[s], kind, kind === 'eyes' && blinking);
    // fire under the cauldron
    const O = HEARTH.open;
    for (let i = 0; i < 6; i++) { const h = 10 + Math.round(Math.sin(t * 9 + i * 1.7) * 4 + Math.random() * 3); r(ctx, O.x + 18 + i * 11, 250 - h, 7, h, i % 2 ? '#ff8a2c' : '#ffb347'); r(ctx, O.x + 20 + i * 11, 252 - h * .6, 3, h * .6, '#ffe28a'); }
    // cauldron
    const cx = CAULDRON.x, cy = CAULDRON.y;
    r(ctx, cx - 20, cy - 12, 40, 4, '#1a1a1e'); r(ctx, cx - 22, cy - 8, 44, 20, '#141418'); r(ctx, cx - 18, cy + 12, 36, 6, '#101014');
    r(ctx, cx - 20, cy - 8, 3, 18, '#2a2a30'); r(ctx, cx - 17, cy - 11, 34, 3, '#4ac83a'); r(ctx, cx - 12, cy - 11, 8, 1, '#a0ff80');
    for (const b of this.bubbles) b.show(ctx);
    if (this.plate) this.plate.show(ctx);
  }

  drawGlow(ctx, t){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fire = glowSprite('255,120,40', 90); ctx.globalAlpha = .5 + Math.sin(t * 8) * .06; ctx.drawImage(fire, HEARTH.open.x + HEARTH.open.w / 2 - 90, 236 - 90);
    const green = glowSprite('90,255,80', 44); ctx.globalAlpha = .35; ctx.drawImage(green, CAULDRON.x - 44, SURFACE - 44);
    if (this.lightning > 0) { ctx.globalAlpha = this.lightning * .5; ctx.fillStyle = '#c8d8ff'; ctx.fillRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h); }
    ctx.restore();
    flame(ctx, TABLE.x + 64, TABLE.y - 12, t, 1);
    flame(ctx, HEARTH.x + 8, 124, t, 2); flame(ctx, HEARTH.x + HEARTH.w - 10, 120, t, 3);
  }
}
