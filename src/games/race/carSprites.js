// Top-down pixel cars (16×9, facing right), drawn once per colour set and cached.
const cache = new Map();

export function carSprite(colors){
  const key = JSON.stringify(colors);
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = 16; c.height = 9;
  const g = c.getContext('2d');
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // wheels
  r(2, 0, 3, 1, '#141018'); r(11, 0, 3, 1, '#141018'); r(2, 8, 3, 1, '#141018'); r(11, 8, 3, 1, '#141018');
  // body with outline and rounded nose
  r(1, 1, 13, 7, colors.dark);
  r(14, 2, 1, 5, colors.dark); r(15, 3, 1, 3, colors.dark);
  r(2, 2, 12, 5, colors.body); r(14, 3, 1, 3, colors.body);
  // racing stripe
  r(2, 4, 13, 1, colors.accent);
  // windscreen, roof, rear window
  r(9, 2, 2, 5, colors.glass); r(6, 2, 3, 5, colors.body); r(6, 4, 3, 1, colors.accent); r(4, 2, 2, 5, colors.glass);
  // spoiler and headlights
  r(0, 1, 1, 7, colors.dark); r(15, 2, 1, 1, '#fff6c8'); r(15, 6, 1, 1, '#fff6c8');
  cache.set(key, c);
  return c;
}

export function drawCar(ctx, colors, x, y, angle, alpha = 1){
  const s = carSprite(colors);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.fillStyle = 'rgba(0,0,0,.28)';           // shadow
  ctx.rotate(angle);
  ctx.fillRect(-7, -3, 15, 8);
  ctx.drawImage(s, -8, -5);
  ctx.restore();
}
