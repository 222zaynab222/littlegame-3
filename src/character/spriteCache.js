// Character PNGs are large (176×391) with transparent padding.
// We trim the padding once, then cache high-quality downscaled copies per height,
// so the character stays sharp at every perspective size without per-frame resampling.

const trimmed = new WeakMap();
const scaled = new WeakMap();

function ready(img){ return img && img.complete && img.naturalWidth > 0; }

export function trimSprite(img){
  if (!ready(img)) return null;
  let t = trimmed.get(img);
  if (t) return t;
  if (img.crop) {   // visible area known in advance (see core/assets.js)
    const k = img.crop, out = document.createElement('canvas');
    out.width = k.w; out.height = k.h;
    out.getContext('2d').drawImage(img, k.x, k.y, k.w, k.h, 0, 0, k.w, k.h);
    trimmed.set(img, out);
    return out;
  }
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  let data = null;
  try { data = g.getImageData(0, 0, c.width, c.height).data; } catch (e) { /* file:// can block pixel reads: keep the padding */ }
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  if (data) for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    if (data[(y * c.width + x) * 4 + 3] > 8) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = c.width - 1; y1 = c.height - 1; }
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  trimmed.set(img, out);
  return out;
}

// factor = output pixels per source pixel; quantised so the cache stays small.
export function scaledSprite(img, factor){
  const src = trimSprite(img);
  if (!src) return null;
  const h = Math.max(8, Math.round(src.height * factor));
  let m = scaled.get(img);
  if (!m) { m = new Map(); scaled.set(img, m); }
  let c = m.get(h);
  if (c) return c;
  const w = Math.max(1, Math.round(src.width * h / src.height));
  // step down by halves for a clean downscale
  let cur = src;
  while (cur.height / 2 > h) {
    const t = document.createElement('canvas');
    t.width = Math.max(1, Math.round(cur.width / 2)); t.height = Math.max(1, Math.round(cur.height / 2));
    const tg = t.getContext('2d'); tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high';
    tg.drawImage(cur, 0, 0, t.width, t.height);
    cur = t;
  }
  c = document.createElement('canvas'); c.width = w; c.height = h;
  const cg = c.getContext('2d'); cg.imageSmoothingEnabled = true; cg.imageSmoothingQuality = 'high';
  cg.drawImage(cur, 0, 0, w, h);
  m.set(h, c);
  return c;
}
