import {trimSprite, scaledSprite} from './spriteCache.js';

// The current character (Zay by default) at mini-game size (top-down-ish view): picks the pose from the velocity of the Vehicle
// and draws it with its feet on (v.x, v.y). The scaled copy is cached by spriteCache.
export function drawMiniZay(ctx, sprites, v, height, t){
  const moving = v.vx * v.vx + v.vy * v.vy > .05;
  let img = sprites.front;
  if (moving) {
    if (Math.abs(v.vx) > Math.abs(v.vy) * .7) img = v.vx < 0 ? sprites.walkingLeft : sprites.walkingRight;
    else if (v.vy < 0) img = sprites.back;
  }
  const ref = trimSprite(sprites.normalize ? img : sprites.front);
  if (!ref) { ctx.fillStyle = '#f1c86c'; ctx.fillRect(v.x - 3, v.y - height, 6, height); return; }
  const s = scaledSprite(img, height / ref.height);
  if (!s) return;
  const bob = moving ? (Math.floor(t * 8) % 2) : 0;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(Math.round(v.x - s.width * .3), Math.round(v.y - 1), Math.round(s.width * .6), 2);
  ctx.drawImage(s, Math.round(v.x - s.width / 2), Math.round(v.y - s.height - bob));
}
