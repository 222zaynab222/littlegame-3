import {RoomScene} from '../roomScene.js';
import {WaterDrop} from './waterDrop.js';
import {paintLanding, DOORS, DOOR_TOP, SCONCE_XS, BUCKET_X, PLATES} from './landingPainting.js';
import {flame} from '../paint.js';
import {glowSprite} from '../../engine/sprites.js';
import {text} from '../../ui/draw.js';
import {sound} from '../../core/sound.js';

// THE UPPER FLOOR — the corridor at the top of the grand staircase, with the three monsters' doors.
export class UpperLanding extends RoomScene{
  constructor(ctx, canvas, character, hooks){
    super(ctx, canvas, character, hooks, {
      id: 'landing', name: 'The Upper Floor', bg: paintLanding(), scareFace: 'vampire',
      entries: {staircase: 64, witchRoom: DOORS.witch, vampireRoom: DOORS.vampire, frankenRoom: DOORS.franken},
      spots: [
        {id: 'down', x: 36, label: '↓ Go downstairs', py: 260, use: room => room.goDown()},
        {id: 'witch', x: DOORS.witch, label: "The Witch's room", py: DOOR_TOP - 30, to: 'witchRoom'},
        {id: 'vampire', x: DOORS.vampire, label: "The Vampire's room", py: DOOR_TOP - 30, to: 'vampireRoom'},
        {id: 'franken', x: DOORS.franken, label: "Frankenstein's lab", py: DOOR_TOP - 30, to: 'frankenRoom'},
        {id: 'bucket', x: BUCKET_X, label: 'Look at the bucket', py: 232, boost: 'water',
          use: (room, n) => n === 1 ? ['Water drips from the ceiling into a bucket. Drip. Drip. Drip.', 'Each drop sounds like a name. One of them is yours.', 'You fill a bottle. It might be useful.'] : ['Drip. Drip. The bucket never fills up.']},
      ],
    });
    this.drops = []; this.nextDrop = 0;
  }

  enter(from){
    super.enter(from);
    this.drops.length = 0;
    if (from === 'staircase') {                   // coming up out of the stairwell
      this.fade = .8;
      this.playPath([{x: 30, y: 356, h: 70}, {x: 44, y: 340, h: 90, face: 'right', step: 14}, {x: 70, y: 326, h: 105, face: 'right'}, {x: 72, y: 326, h: 105, face: 'front'}], 70);
    }
  }

  goDown(){
    const c = this.character;
    sound.play('stairsCreak');
    this.playPath([{x: c.x, y: c.y, h: 105}, {x: 44, y: 330, h: 100, face: 'left'}, {x: 30, y: 356, h: 70, face: 'front', step: 14}], 70, () => this.leave('staircase'));
    return null;
  }

  step(){
    if (this.t > this.nextDrop) { this.drops.push(new WaterDrop(BUCKET_X, 46, 250)); this.nextDrop = this.t + 1.2 + Math.random(); }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i]; d.applyBehaviors(); d.update();
      if (d.landed) { this.drops.splice(i, 1); if (Math.abs(this.character.x - BUCKET_X) < 120) sound.play('waterDrip'); }
    }
  }

  lights(){ return SCONCE_XS.map(x => ({x, y: 100, r: 90, a: .85})); }

  drawBack(ctx){
    for (const who in DOORS) text(ctx, PLATES[who], DOORS[who], DOOR_TOP - 14, 7, '#c9a24a', 'center');
    for (const d of this.drops) d.show(ctx);
  }

  drawGlow(ctx, t){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = glowSprite('255,150,60', 56);
    for (const x of SCONCE_XS) ctx.drawImage(g, x - 56, 100 - 56);
    ctx.restore();
    SCONCE_XS.forEach((x, i) => flame(ctx, x, 104, t, i));
  }
}
