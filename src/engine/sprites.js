// Pre-rendered sprites (docs/P5JS_BEST_PRACTICES.md §2.5): glows and darkness are drawn
// once on offscreen canvases and then only copied with drawImage() every frame.

const glowCache = new Map();

export function offscreen(w, h){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return c;
}

// soft round glow of a colour ("r,g,b"), cached by colour and radius
export function glowSprite(rgb, radius){
  const key = rgb + '|' + radius;
  let c = glowCache.get(key);
  if (c) return c;
  c = offscreen(radius * 2, radius * 2);
  const g = c.getContext('2d'), grad = g.createRadialGradient(radius, radius, 0, radius, radius, radius);
  grad.addColorStop(0, `rgba(${rgb},.9)`); grad.addColorStop(.25, `rgba(${rgb},.45)`); grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad; g.fillRect(0, 0, radius * 2, radius * 2);
  glowCache.set(key, c);
  return c;
}
