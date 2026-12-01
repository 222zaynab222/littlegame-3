import {RoomScene} from '../roomScene.js';
import {paintFrankenLab, COILS, TABLE, PANEL, SHELF, TEA} from './frankenLabPainting.js';
import {r} from '../paint.js';
import {glowSprite} from '../../engine/sprites.js';
import {sound} from '../../core/sound.js';

// FRANKENSTEIN'S LABORATORY — coils that crackle, something breathing under a sheet,
// a lever you shouldn't pull, and a tea party for dolls with very human eyes.
export class FrankenLab extends RoomScene{
  constructor(ctx, canvas, character, hooks){
    super(ctx, canvas, character, hooks, {
      id: 'frankenRoom', name: "Frankenstein's Laboratory", bg: paintFrankenLab(), scareFace: 'franken',
      entries: {landing: 60},
      spots: [
        {id: 'door', x: 36, label: '← Back to the corridor', py: 104, to: 'landing'},
        {id: 'coil', x: COILS[0], label: 'Look at the coil', py: 112,
          use: room => { room.zap = .5; sound.play('electricZap'); return ['Bzzzt! A spark jumps to your finger.', 'Your hair stands straight up. It stays like that for a while.']; }},
        {id: 'table', x: TABLE.x + TABLE.w / 2, label: 'Look at the table', py: TABLE.y - 34,
          use: (room, n) => n === 1 ? ['Something lies under the sheet. It is breathing, slowly.', 'Two shoes stick out at the end. You know those shoes. They belong to one of your friends.'] : ['The sheet rises… and falls. Rises… and falls.']},
        {id: 'lever', x: PANEL.x + PANEL.w / 2, label: 'Pull the lever', py: PANEL.y - 14, use: (room, n) => room.pullLever(n)},
        {id: 'jars', x: SHELF.x + SHELF.w / 2, label: 'Look at the jars', py: SHELF.y - 40,
          lines: ['Brains in jars, with labels: "Clever", "Brave", "Very brave", "Guest #1"…', 'There are empty jars too. Four of them. With your names on.']},
        {id: 'tea', x: TEA.x, label: 'Look at the tea party', py: TEA.y - 30, boost: 'garlic',
          use: (room, n) => n === 1 ? ['A tiny tea party. Three dolls sit very straight, with very human eyes.', 'There is one empty chair. A name card on it says… yours.', 'One doll wears a garlic necklace. You borrow it. The doll does not complain.'] : ['The dolls have turned their heads toward you. You did not see them move.']},
      ],
    });
    this.zap = 0; this.dollsLook = false;
  }

  pullLever(n){
    if (n > 1) return ['The lever is stuck now. Something is holding it from the other side.'];
    this.zap = 1.2; this.dollsLook = true; sound.play('leverPull');
    this.say(['You pull the lever. The whole room hums. The coils roar with lightning!', 'Under the sheet, a huge shape sits up.'], () => { if (!this.scare('franken')) this.say(['…and lies down again. The sheet stops moving.']); });
    return null;
  }

  step(dt){ if (this.zap > 0) this.zap -= dt; }

  lights(t){
    const L = COILS.map(x => ({x, y: 132, r: 60 + (this.zap > 0 ? 90 : Math.random() * 10), a: .8}));
    L.push({x: PANEL.x + PANEL.w / 2, y: PANEL.y + 40, r: 50, a: .6});
    L.push({x: SHELF.x + SHELF.w / 2, y: SHELF.y + 10, r: 60, a: .5});
    L.push({x: TEA.x, y: TEA.y, r: 50, a: .5});
    L.push({x: TABLE.x + TABLE.w / 2, y: TABLE.y - 10, r: 70, a: .55});
    return L;
  }

  drawBack(ctx, t){
    // the shape under the sheet breathes
    const T = TABLE, breath = Math.round(Math.sin(t * 1.6) * 1.5 + (this.zap > 0 ? 6 : 0));
    r(ctx, T.x + 6, T.y - 14 - breath, T.w - 20, 14 + breath, '#e8e8ec'); r(ctx, T.x + 2, T.y - 10 - breath, 16, 10 + breath, '#e8e8ec');
    r(ctx, T.x + 6, T.y - 14 - breath, T.w - 20, 2, '#ffffff'); r(ctx, T.x + T.w - 14, T.y - 8, 6, 8, '#3a2a5a'); r(ctx, T.x + T.w - 14, T.y - 16, 6, 8, '#3a2a5a');
    // dials
    for (const [dx, k] of [[14, 1.3], [38, 2.1]]) { const a = Math.sin(t * k) * 1.2 + (this.zap > 0 ? Math.random() * 2 : 0), cx = PANEL.x + dx, cy = PANEL.y + 20; ctx.save(); ctx.strokeStyle = '#c02020'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * 6, cy - Math.cos(a) * 6); ctx.stroke(); ctx.restore(); }
    const down = this.dollsLook; r(ctx, PANEL.x + 24, PANEL.y + (down ? 46 : 26), 4, 20, '#8a8a94'); r(ctx, PANEL.x + 21, PANEL.y + (down ? 64 : 22), 10, 6, '#c02020');
    // dolls on three chairs; their eyes follow you
    const look = Math.max(-1, Math.min(1, Math.round((this.character.x - TEA.x) / 60)));
    [[-30, '#e8b8c8', '#6a3a2a'], [-14, '#f0d8c0', '#e8c060'], [30, '#d8c0a8', '#2a1a10']].forEach(([dx, dress, hair]) => {
      const x = TEA.x + dx;
      r(ctx, x - 4, TEA.y - 2, 8, 10, dress); r(ctx, x - 3, TEA.y - 9, 6, 7, '#f4e4d8'); r(ctx, x - 4, TEA.y - 11, 8, 3, hair);
      r(ctx, x - 2 + look, TEA.y - 7, 1, 1, '#2a4aa0'); r(ctx, x + 1 + look, TEA.y - 7, 1, 1, '#2a4aa0'); r(ctx, x - 1, TEA.y - 4, 2, 1, '#c05060');
    });
    r(ctx, TEA.x - 33, TEA.y - 2, 6, 1, '#efe6c8');                     // the garlic necklace (on the first doll)
  }

  drawGlow(ctx, t){
    // electric arcs between the coil tops and the ceiling
    ctx.save();
    ctx.strokeStyle = this.zap > 0 ? '#ffffff' : 'rgba(170,200,255,.8)'; ctx.lineWidth = 1;
    for (const x of COILS) {
      const arcs = this.zap > 0 ? 4 : (Math.random() < .4 ? 1 : 0);
      for (let a = 0; a < arcs; a++) { let px = x, py = 124; ctx.beginPath(); ctx.moveTo(px, py); for (let k = 0; k < 6; k++) { px += Math.random() * 20 - 10; py -= 12; ctx.lineTo(px, py); } ctx.stroke(); }
    }
    ctx.globalCompositeOperation = 'lighter';
    const g = glowSprite('150,180,255', 50); ctx.globalAlpha = this.zap > 0 ? .8 : .3 + Math.random() * .1;
    for (const x of COILS) ctx.drawImage(g, x - 50, 132 - 50);
    if (this.zap > .8) { ctx.globalAlpha = (this.zap - .8) * 1.2; ctx.fillStyle = '#d8e0ff'; ctx.fillRect(0, 0, 640, 360); }
    ctx.restore();
  }
}
