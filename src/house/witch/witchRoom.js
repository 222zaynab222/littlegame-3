import {RoomScene} from '../roomScene.js';
import {Owl} from './owl.js';
import {paintWitchRoom, SHELF, POTIONS, EMBERS_X, BED, BALL, HERBS_X, PERCH, WINDOW} from './witchRoomPainting.js';
import {r} from '../paint.js';
import {glowSprite} from '../../engine/sprites.js';
import {sound} from '../../core/sound.js';

// THE WITCH'S BEDROOM — potions, a crystal ball, her owl. She is not here… for now.
export class WitchRoom extends RoomScene{
  constructor(ctx, canvas, character, hooks){
    super(ctx, canvas, character, hooks, {
      id: 'witchRoom', name: "The Witch's Bedroom", bg: paintWitchRoom(), scareFace: 'witch',
      entries: {landing: 60},
      spots: [
        {id: 'door', x: 36, label: '← Back to the corridor', py: 104, to: 'landing'},
        {id: 'potions', x: SHELF.x + SHELF.w / 2, label: 'Read the potion labels', py: SHELF.ys[0] - 26,
          use: (room, n) => n === 1 ? ['"Bat-wing tonic". "Tears of a toad". "Liquid midnight".', 'One bottle has a fresh label: "HUMAN → BAT. Do not drink. (Unless you are the guest.)"'] : ['The "HUMAN → BAT" bottle is half empty now.']},
        {id: 'embers', x: EMBERS_X, label: 'Look at the glowing jar', py: 206, boost: 'fire',
          use: (room, n) => n === 1 ? ['A jar of everlasting embers. They never burn out.', 'The witch keeps them to light her cauldron. You take a few.'] : ['The embers glow a little less brightly.']},
        {id: 'bed', x: BED.x + BED.w / 2, label: 'Look at the bed', py: 168,
          use: (room, n) => n === 1 ? ['Her pointy hat lies on the pillow.', 'The sheets are cold. Nobody has slept here for a hundred years.'] : ['The hat has moved. It is facing you now.']},
        {id: 'ball', x: BALL.x, label: 'Look into the crystal ball', py: BALL.y - 20, use: (room, n) => room.lookIntoBall(n)},
        {id: 'herbs', x: HERBS_X, label: 'Look at the herbs', py: 56,
          use: (room, n) => n === 1 ? ['Nightshade, wolfsbane, mandrake… and an empty hook with a garlic smell.', 'Someone in this house took her garlic. The witch and the vampire do not get along.'] : ['The herbs smell like old rain.']},
        {id: 'owl', x: PERCH.x, label: 'Look at the owl', py: PERCH.y - 30,
          lines: ['The owl turns its head all the way around. Twice.', 'It is not looking at you. It is looking behind you.']},
      ],
    });
    this.owl = new Owl(PERCH, {x: BED.x + BED.w - 3, y: 116});
    this.ballFace = 0;
  }

  // the crystal ball shows one of your friends… then she sees you
  lookIntoBall(n){
    this.ballFace = 3;
    if (n === 1) return ['Purple smoke swirls in the glass…', 'One of your friends is inside, banging on the glass, shouting your name without a sound!'];
    if (n === 2) {
      this.say(['The smoke clears. A green face fills the ball.', 'She is smiling at you.'], () => { if (!this.scare('witch')) this.say(['The ball goes dark. You hear a cackle far away.']); });
      return null;
    }
    return ['Only smoke now. But the glass is warm, like someone just touched it.'];
  }

  step(dt){
    const o = this.owl; o.applyBehaviors(this.character); o.update();
    if (this.ballFace > 0) this.ballFace -= dt;
    if (Math.random() < dt * .05) sound.play('potionBubble');
  }

  lights(t){
    return [
      {x: SHELF.x + SHELF.w / 2, y: 100, r: 80, a: .7},
      {x: EMBERS_X, y: 222, r: 60 + Math.sin(t * 5) * 4, a: .8},
      {x: BALL.x, y: BALL.y, r: 70 + Math.sin(t * 2) * 6, a: .8},
      {x: WINDOW.x, y: WINDOW.y, r: 60, a: .5, steady: true},
      {x: BED.x + BED.w / 2, y: 190, r: 60, a: .35},
    ];
  }

  drawBack(ctx, t){
    // potions (each glows a little), the ember jar, the crystal ball
    for (const [x, s, rgb] of POTIONS) {
      const y = SHELF.ys[s] - 14;
      r(ctx, x + 2, y - 3, 3, 3, '#6a4a2a'); r(ctx, x, y, 7, 14, `rgba(${rgb},.75)`); r(ctx, x + 1, y + 1, 1, 10, 'rgba(255,255,255,.5)');
    }
    const ex = EMBERS_X;
    r(ctx, ex - 9, 214, 18, 22, 'rgba(200,220,255,.25)'); r(ctx, ex - 10, 211, 20, 4, '#6a4a2a');
    for (let i = 0; i < 9; i++) r(ctx, ex - 7 + (i * 5) % 14, 226 - (i % 3) * 3 + Math.round(Math.sin(t * 6 + i)), 3, 3, i % 2 ? '#ff7a2a' : '#ffc040');
    const bx = BALL.x, by = BALL.y;
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const d = x * x + y * y; if (d <= 100) r(ctx, bx + x, by + y, 1, 1, d > 80 ? 'rgba(220,200,255,.8)' : `rgba(${140 + Math.round(Math.sin(t * 2 + x * .3) * 40)},80,200,.7)`); }
    if (this.ballFace > 0) { r(ctx, bx - 4, by - 4, 8, 9, '#e8c8a0'); r(ctx, bx - 5, by - 6, 10, 3, '#3a2010'); r(ctx, bx - 3, by - 2, 2, 2, '#000'); r(ctx, bx + 1, by - 2, 2, 2, '#000'); r(ctx, bx - 1, by + 2, 2, 2, '#4a0a0a'); }
    r(ctx, bx - 4, by - 7, 3, 2, 'rgba(255,255,255,.7)');
    this.owl.show(ctx, this.character);
  }

  drawGlow(ctx, t){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .5; const e = glowSprite('255,140,40', 40); ctx.drawImage(e, EMBERS_X - 40, 222 - 40);
    ctx.globalAlpha = .45 + Math.sin(t * 2) * .1; const b = glowSprite('170,90,255', 50); ctx.drawImage(b, BALL.x - 50, BALL.y - 50);
    ctx.globalAlpha = .25;
    for (const [x, s, rgb] of POTIONS) { const g = glowSprite(rgb, 12); ctx.drawImage(g, x + 3 - 12, SHELF.ys[s] - 7 - 12); }
    ctx.restore();
  }
}
