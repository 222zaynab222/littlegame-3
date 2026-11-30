import {trimSprite,scaledSprite} from './spriteCache.js';

// The player. (x, y) is the point between the feet; each scene decides how tall
// the character is at a given y (perspective) and passes that height to draw().
export class Character{
  constructor(sprites){
    this.sprites = sprites;
    this.x = 400; this.y = 340;
    this.dir = 1; this.facing = 'front';
    this.moving = false; this.walkT = 0;
    this.state = 'idle'; this.stateT = 0; this.idleT = 0;   // idle · wave · back (reading)
  }

  setState(state, duration = 0){ this.state = state; this.stateT = duration; }

  move(dt, keys, speedX, speedY){
    const dx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0);
    const dy = speedY ? (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0) : 0;
    this.moving = Boolean(dx || dy);
    if (dx) { this.dir = dx; this.facing = dx < 0 ? 'left' : 'right'; }
    else if (dy) this.facing = dy < 0 ? 'back' : 'front';
    this.x += dx * speedX * dt;
    this.y += dy * speedY * dt;
    if (this.moving) { this.walkT += dt; this.idleT = 0; if (this.state !== 'idle') this.setState('idle'); }
    else this.idleT += dt;
    // waving only happens when a scene asks for it (e.g. the intro "Hi!"), never on its own
    if (this.state === 'wave' && this.moving) this.setState('idle');
    return {dx, dy};
  }

  sprite(){
    const s = this.sprites;
    if (this.state === 'back') return s.back;
    if (this.state === 'wave' && s.wave.complete && s.wave.naturalWidth) return s.wave;
    if (this.moving) {
      if (this.facing === 'left') return s.walkingLeft;
      if (this.facing === 'right') return s.walkingRight;
      if (this.facing === 'back') return s.back;
    }
    return s.front;
  }

  // height = on-screen height (px) of the standing front pose at the current depth
  draw(ctx, height, {filter = 'none', shadow = .35} = {}){
    const pose = this.sprite(), ref = trimSprite(this.sprites.normalize ? pose : this.sprites.front);
    if (!ref) return;
    const img = scaledSprite(pose, height / ref.height);
    if (!img) return;
    const unit = Math.max(1, Math.round(height / 105));
    const bob = this.moving ? (Math.floor(this.walkT * 7) % 2) * unit : 0;
    const fx = Math.round(this.x), fy = Math.round(this.y);
    const sw = Math.round(img.width * .62);
    ctx.fillStyle = `rgba(0,0,0,${shadow})`;
    ctx.fillRect(fx - Math.round(sw / 2), fy - 2 * unit, sw, 3 * unit);
    ctx.fillRect(fx - Math.round(sw * .35), fy + unit, Math.round(sw * .7), unit);
    ctx.save();
    ctx.filter = filter;
    ctx.drawImage(img, Math.round(fx - img.width / 2), fy - img.height - bob);
    ctx.restore();
  }
}
