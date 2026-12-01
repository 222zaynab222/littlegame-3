import {trimSprite} from '../character/spriteCache.js';
import {buildHallwayBackground} from '../scenes/hallwayRoom.js';

// Painters for the comic panels. Each draws one picture on a small canvas with the exact shape
// of its panel (the CSS scales it up, pixelated), from the game's own pictures, with comic touches
// (speed lines, dust, bursts). Facial expressions come from pictures supplied by the author:
//   assets/character/expressions/<friend>_<expression>.png      (e.g. moo_scared.png)
// A close-up with {face: 'scared'} uses that picture when it exists, otherwise the normal pose.
// A whole panel can also use {image: 'path.png'} instead of a painter.
export const ART_H = 200;
let ART_W = 320;

export function paintPanel(canvas, art, assets, aspect = 1.6){
  ART_W = Math.round(ART_H * aspect);
  canvas.width = ART_W; canvas.height = ART_H;
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.clearRect(0, 0, ART_W, ART_H);
  (PAINTERS[art.kind] || PAINTERS.black)(g, art, assets);
}

// expression pictures, loaded on demand and cached (a missing file falls back to the normal pose)
const expressions = new Map();
export function expressionImage(id, face){
  const key = id + '_' + face;
  if (!expressions.has(key)) { const img = new Image(); img.src = `assets/character/expressions/${key}.png`; expressions.set(key, img); }
  return expressions.get(key);
}
const loaded = img => img && img.complete && img.naturalWidth > 0;

const PAINTERS = {
  // the car arrives on the path in front of the house (bottom of the outside picture)
  arrival(g, art, assets){
    cover(g, gameView(assets.outside), [260, 250, 380, 110]); tint(g, 'rgba(20,10,50,.3)');
    const car = assets.story && assets.story.car, h = ART_H * .72, w = car && car.naturalWidth ? h * car.naturalWidth / car.naturalHeight : h * 2.6;
    const x = ART_W * art.at - w / 2, y = ART_H * .97 - h;
    // speed lines behind the car (it drives to the left) and dust
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 9; i++) { const ly = y + h * (.15 + i * .09), len = 40 + (i * 37) % 70; g.fillRect(x + w + 6 + (i * 13) % 30, ly, len, 2); }
    g.fillStyle = 'rgba(200,190,210,.45)';
    for (let i = 0; i < 6; i++) { const r = 5 + i * 2; g.beginPath(); g.arc(x + w + 4 + i * 11, y + h - 6 - (i % 2) * 6, r, 0, 7); g.fill(); }
    // headlight beam in front
    const gr = g.createLinearGradient(x, 0, x - 120, 0); gr.addColorStop(0, 'rgba(255,235,150,.55)'); gr.addColorStop(1, 'rgba(255,235,150,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x + w * .04, y + h * .55); g.lineTo(x - 120, y + h * .1); g.lineTo(x - 120, y + h * 1.05); g.closePath(); g.fill();
    if (car && car.naturalWidth) { g.imageSmoothingEnabled = false; g.drawImage(car, x, y, w, h); g.imageSmoothingEnabled = true; }
  },
  // at the start of the driveway: the car parked, the four friends (from behind) looking up at the house
  group(g, art, assets){
    cover(g, gameView(assets.outside), [250, 110, 390, 250]); tint(g, 'rgba(10,5,30,.4)');
    moonGlow(g, ART_W * .8, 26);
    const car = assets.story && assets.story.car;
    if (car && car.naturalWidth) { const ch = ART_H * .3, cw = ch * car.naturalWidth / car.naturalHeight; g.imageSmoothingEnabled = false; g.drawImage(car, 6, ART_H - ch - 4, cw, ch); g.imageSmoothingEnabled = true; }
    const ids = art.ids, x0 = ART_W * .5, step = ART_W * .5 / ids.length;
    ids.forEach((id, i) => figure(g, assets.characters[id], art.pose || 'back', x0 + step * (i + .5), ART_H + 4, 104));
  },
  // one friend, upper body, on a comic "burst" (with the expression picture when there is one)
  closeup(g, art, assets){
    burst(g, art.colors || ['#3a1650', '#24102e']);
    const face = art.face && expressionImage(art.id, art.face), x = ART_W * (art.at || .5);
    if (loaded(face)) drawFigure(g, face, x, ART_H * 1.75, ART_H * 1.85);
    else figure(g, assets.characters[art.id], art.pose || 'front', x, ART_H * 1.75, ART_H * 1.85);
  },
  // the red door, close: the friends go in (seen from behind)
  door(g, art, assets){
    cover(g, gameView(assets.outside), [372, 196, 108, 68]); tint(g, 'rgba(20,10,40,.35)');
    (art.ids || []).forEach((id, i) => figure(g, assets.characters[id], 'back', ART_W * .38 + i * 28, ART_H + 30 - i * 6, 112));
  },
  // the door slamming: darkness, a thin line of light
  slam(g){
    g.fillStyle = '#05030a'; g.fillRect(0, 0, ART_W, ART_H);
    const gr = g.createLinearGradient(ART_W / 2 - 30, 0, ART_W / 2 + 30, 0); gr.addColorStop(0, 'rgba(255,200,120,0)'); gr.addColorStop(.5, 'rgba(255,200,120,.9)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.fillRect(ART_W / 2 - 30, 10, 60, ART_H - 20);
    g.fillStyle = '#7a1f1f'; g.fillRect(0, 0, ART_W / 2 - 3, ART_H); g.fillRect(ART_W / 2 + 3, 0, ART_W / 2, ART_H);
    g.fillStyle = '#5a1414'; for (const k of [.1, .32, .62, .84]) g.fillRect(ART_W * k, 20, ART_W * .12, ART_H - 40);
    g.fillStyle = '#c9a24a'; g.fillRect(ART_W / 2 - 14, ART_H / 2, 6, 6); g.fillRect(ART_W / 2 + 8, ART_H / 2, 6, 6);
  },
  // pitch black (optional red eyes; x as a fraction of the width)
  black(g, art){
    g.fillStyle = '#020104'; g.fillRect(0, 0, ART_W, ART_H);
    if (art.eyes) for (const [fx, y] of art.eyes) { const x = fx * ART_W; g.fillStyle = '#ff1a2a'; g.fillRect(x, y, 6, 3); g.fillRect(x + 14, y, 6, 3); g.fillStyle = 'rgba(255,30,40,.25)'; g.fillRect(x - 3, y - 3, 26, 9); }
  },
  // the chosen friend alone in the dark hallway, in a pool of light, scared
  alone(g, art, assets){
    const {bg} = buildHallwayBackground();
    cover(g, bg, [120, 40, 400, 250]);
    const gr = g.createRadialGradient(ART_W / 2, ART_H * .7, 10, ART_W / 2, ART_H * .7, 150); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.92)');
    g.fillStyle = gr; g.fillRect(0, 0, ART_W, ART_H);
    const face = art.face && expressionImage(art.id, art.face);
    if (loaded(face)) drawFigure(g, face, ART_W / 2, ART_H - 10, 120);
    else figure(g, assets.characters[art.id], 'front', ART_W / 2, ART_H - 10, 120);
  },
  // the cover: the house, the moon and four silhouettes of the same size
  cover(g, art, assets){
    cover(g, gameView(assets.outside), [120, 0, 470, 300]); tint(g, 'rgba(40,10,60,.3)');
    moonGlow(g, ART_W * .62, 40);
    art.ids.forEach((id, i) => { g.save(); g.filter = 'brightness(0)'; figure(g, assets.characters[id], 'back', ART_W * .3 + i * 46, ART_H + 6, 94); g.restore(); });
  },
};

/* ---------- helpers ---------- */

// the outside picture as the game shows it (stretched to 640×360), so crops use game coordinates
let outsideView = null;
function gameView(img){
  if (!img || !img.naturalWidth) return img;
  if (!outsideView) { outsideView = document.createElement('canvas'); outsideView.width = 640; outsideView.height = 360; outsideView.getContext('2d').drawImage(img, 0, 0, 640, 360); }
  return outsideView;
}

function cover(g, img, crop){
  if (!crop) return;
  const [sx, sy, sw, sh] = crop;
  if (!img || !(img.width || img.naturalWidth)) { g.fillStyle = '#1a1028'; g.fillRect(0, 0, ART_W, ART_H); return; }
  const k = Math.max(ART_W / sw, ART_H / sh), w = ART_W / k, h = ART_H / k;
  g.drawImage(img, sx + (sw - w) / 2, sy + (sh - h) / 2, w, h, 0, 0, ART_W, ART_H);
}
function tint(g, c){ g.fillStyle = c; g.fillRect(0, 0, ART_W, ART_H); }
function moonGlow(g, x, y){ const gr = g.createRadialGradient(x, y, 5, x, y, 70); gr.addColorStop(0, 'rgba(255,240,180,.35)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, ART_W, ART_H); }
// action lines radiating from the centre, like a comic burst
function burst(g, [a, b]){
  g.fillStyle = b; g.fillRect(0, 0, ART_W, ART_H);
  g.fillStyle = a;
  for (let i = 0; i < 24; i += 2) {
    const a0 = i / 24 * Math.PI * 2, a1 = (i + 1) / 24 * Math.PI * 2, cx = ART_W / 2, cy = ART_H * .55;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * 600, cy + Math.sin(a0) * 600); g.lineTo(cx + Math.cos(a1) * 600, cy + Math.sin(a1) * 600); g.fill();
  }
}
// a friend standing with feet at (x, footY), `height` px tall (pose: front | back | left | right | wave)
function figure(g, sprites, pose, x, footY, height){
  if (!sprites) return;
  drawFigure(g, {front: sprites.front, back: sprites.back, left: sprites.walkingLeft, right: sprites.walkingRight, wave: sprites.wave}[pose] || sprites.front, x, footY, height);
}
// any picture with transparent padding: trimmed, then drawn with its bottom at footY
function drawFigure(g, img, x, footY, height, filter){
  const t = trimSprite(img); if (!t) return null;
  const w = t.width * height / t.height;
  if (filter) { g.save(); g.filter = filter; }
  g.drawImage(t, x - w / 2, footY - height, w, height);
  if (filter) g.restore();
  return {x: x - w / 2, y: footY - height, w, h: height};
}

/* ================= the endings ================= */
// the player's picture: an expression when one exists, else a pose
function hero(assets, id, face, pose = 'front'){
  const f = face && expressionImage(id, face);
  if (loaded(f)) return f;
  const s = assets.characters[id];
  return {front: s.front, back: s.back, left: s.walkingLeft, right: s.walkingRight, wave: s.wave}[pose] || s.front;
}
const monster = (assets, who, pose = 'front') => (assets.monsters[who] || {})[pose] || (assets.monsters[who] || {}).front;
function speedLines(g, color = 'rgba(255,255,255,.5)'){
  g.fillStyle = color;
  for (let i = 0; i < 14; i++) g.fillRect((i * 53) % ART_W, 10 + i * 13, 30 + (i * 29) % 60, 2);
}
function rope(g, P){
  if (!P) return;
  g.fillStyle = '#b8894a';
  for (const k of [.42, .5, .62]) { g.fillRect(P.x - 3, P.y + P.h * k, P.w + 6, 3); g.fillStyle = k === .5 ? '#8a6030' : '#b8894a'; }
}
function cloud(g, x, y, r, c){ g.fillStyle = c; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; g.beginPath(); g.arc(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .5, r * .5, 0, 7); g.fill(); } }

Object.assign(PAINTERS, {
  // running through the hallway, a monster right behind
  run(g, art, assets){
    const {bg} = buildHallwayBackground(); cover(g, bg, [60, 60, 520, 260]); tint(g, 'rgba(40,0,10,.45)');
    speedLines(g);
    drawFigure(g, monster(assets, art.monster, 'left'), ART_W * .72, ART_H + 6, 170);
    drawFigure(g, hero(assets, art.id, null, 'left'), ART_W * .32, ART_H + 4, 120);
  },
  // a monster grabs you
  grab(g, art, assets){
    burst(g, art.colors || ['#6a0a1a', '#2a0408']);
    drawFigure(g, monster(assets, art.monster, art.pose || 'wave'), ART_W * (art.at || .62), ART_H * 1.3, ART_H * 1.45);
    drawFigure(g, hero(assets, art.id, art.face), ART_W * .24, ART_H + 6, ART_H * .78);
  },
  // a monster close-up
  monster(g, art, assets){
    burst(g, art.colors || ['#3a1650', '#24102e']);
    drawFigure(g, monster(assets, art.monster, art.pose || 'front'), ART_W * (art.at || .5), ART_H * 1.7, ART_H * 1.8);
  },
  // the attic: your three friends tied up, you come to free them
  attic(g, art, assets){
    g.fillStyle = '#1a100a'; g.fillRect(0, 0, ART_W, ART_H);
    g.fillStyle = '#2a1a10'; for (let x = 0; x < ART_W; x += 22) g.fillRect(x, 0, 18, ART_H);
    g.fillStyle = '#3a2416'; g.fillRect(0, ART_H * .18, ART_W, 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(ART_W * .5, ART_H * .16); g.lineTo(ART_W, 0); g.fill();
    g.fillStyle = 'rgba(180,200,255,.25)'; g.beginPath(); g.moveTo(ART_W * .5, 0); g.lineTo(ART_W * .2, ART_H); g.lineTo(ART_W * .8, ART_H); g.fill();
    const others = art.others; others.forEach((id, i) => rope(g, drawFigure(g, hero(assets, id, null), ART_W * (.25 + i * .25), ART_H - 6, 118)));
  },
  // dawn: the four friends drive away in the convertible
  dawn(g, art, assets){
    cover(g, gameView(assets.outside), [0, 0, 640, 360]);
    const sky = g.createLinearGradient(0, 0, 0, ART_H); sky.addColorStop(0, 'rgba(255,140,120,.55)'); sky.addColorStop(1, 'rgba(255,210,140,.25)');
    g.fillStyle = sky; g.fillRect(0, 0, ART_W, ART_H);
    speedLines(g, 'rgba(255,255,255,.4)');
    const car = assets.story && assets.story.car; if (!car || !car.naturalWidth) return;
    const h = ART_H * .52, w = h * car.naturalWidth / car.naturalHeight, x = ART_W * .06, y = ART_H - h - 4;
    // the friends sit in the open car: drawn first, the car body hides their legs
    const seats = art.riders || [];
    seats.forEach(([id, face, pose], k) => drawFigure(g, hero(assets, id, face, pose), x + w * (.4 + k * .12), y + h * .9, h * 1.05));
    g.imageSmoothingEnabled = false; g.drawImage(car, x, y, w, h); g.imageSmoothingEnabled = true;
  },
  // the house watches you leave: red eyes in a window
  houseEye(g, art, assets){
    cover(g, gameView(assets.outside), [280, 120, 120, 70]); tint(g, 'rgba(10,0,20,.55)');
    for (const [fx, fy] of [[.46, .48], [.56, .48]]) { g.fillStyle = 'rgba(255,40,40,.35)'; g.fillRect(ART_W * fx - 6, ART_H * fy - 4, 16, 10); g.fillStyle = '#ff2030'; g.fillRect(ART_W * fx, ART_H * fy, 6, 3); }
  },
  // the vampire's cellar: the blood machine
  bloodLab(g, art, assets){
    g.fillStyle = '#140608'; g.fillRect(0, 0, ART_W, ART_H);
    g.fillStyle = '#20090c'; for (let y = 0; y < ART_H; y += 16) for (let x = (y / 16 % 2) * 14; x < ART_W; x += 28) g.fillRect(x, y, 26, 14);
    drawFigure(g, hero(assets, art.id, art.face), ART_W * .38, ART_H - 14, ART_H * .82, 'saturate(.25) brightness(1.15)');   // pale…
    g.strokeStyle = '#3a3a44'; g.lineWidth = 3; g.beginPath(); g.moveTo(ART_W * .38, 0); g.lineTo(ART_W * .38, ART_H * .1); g.stroke();
    for (let k = 0; k < 3; k++) {
      const bx = ART_W * (.66 + k * .1), by = ART_H * .2;
      g.fillStyle = '#7a0a14'; g.fillRect(bx, by, 18, 30); g.fillStyle = '#b81a28'; g.fillRect(bx, by + 30 - 10 - k * 6, 18, 10 + k * 6); g.fillStyle = '#e8e0d0'; g.fillRect(bx + 3, by + 4, 12, 5);
      g.strokeStyle = '#a01020'; g.lineWidth = 2; g.beginPath(); g.moveTo(ART_W * .46, ART_H * (.45 + k * .1)); g.quadraticCurveTo(ART_W * .56, ART_H * .9, bx + 9, by + 30); g.stroke();
    }
    g.fillStyle = '#5a5a66'; g.fillRect(ART_W * .62, ART_H * .62, ART_W * .32, ART_H * .3); g.fillStyle = '#ff3040'; g.fillRect(ART_W * .66, ART_H * .68, 6, 6); g.fillStyle = '#40ff80'; g.fillRect(ART_W * .7, ART_H * .68, 6, 6);
  },
  // the witch holds out her potion
  potion(g, art, assets){
    burst(g, ['#2a5a2a', '#123012']);
    const P = drawFigure(g, monster(assets, 'witch', 'wave'), ART_W * .4, ART_H * 1.25, ART_H * 1.35);
    if (!P) return;
    const x = P.x + P.w * .75, y = P.y + P.h * .27;                  // in her raised hand
    const gl = g.createRadialGradient(x, y, 4, x, y, 55); gl.addColorStop(0, 'rgba(180,90,255,.75)'); gl.addColorStop(1, 'rgba(180,90,255,0)'); g.fillStyle = gl; g.fillRect(x - 55, y - 55, 110, 110);
    g.fillStyle = '#6a4a2a'; g.fillRect(x - 4, y - 30, 8, 7);
    g.fillStyle = 'rgba(220,200,255,.6)'; g.fillRect(x - 6, y - 23, 12, 9);
    g.beginPath(); g.arc(x, y - 4, 15, 0, 7); g.fill(); g.fillStyle = '#a040ff'; g.beginPath(); g.arc(x, y - 1, 12, 0, 7); g.fill();
    g.fillStyle = '#e8e0c8'; g.fillRect(x - 4, y - 6, 8, 7); g.fillStyle = '#1a1010'; g.fillRect(x - 3, y - 5, 2, 2); g.fillRect(x + 1, y - 5, 2, 2);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 9, y - 10, 2, 6);
    for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(200,150,255,.7)'; g.beginPath(); g.arc(x - 6 + k * 5, y - 36 - k * 7, 2 + (k % 2), 0, 7); g.fill(); }
  },
  // POOF! a little human bat
  batForm(g, art, assets){
    burst(g, ['#4a2a6a', '#241238']);
    cloud(g, ART_W * .5, ART_H * .55, 70, 'rgba(230,220,240,.85)');
    const x = ART_W * .5, y = ART_H * .5, c = art.color || '#c27a8a';
    g.fillStyle = '#1a1020';
    g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 70, y - 30); g.lineTo(x - 55, y + 5); g.lineTo(x - 40, y - 5); g.lineTo(x - 30, y + 15); g.fill();
    g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 70, y - 30); g.lineTo(x + 55, y + 5); g.lineTo(x + 40, y - 5); g.lineTo(x + 30, y + 15); g.fill();
    g.beginPath(); g.arc(x, y + 4, 18, 0, 7); g.fill();
    g.fillRect(x - 14, y - 22, 6, 12); g.fillRect(x + 8, y - 22, 6, 12);
    g.fillStyle = '#ffffff'; g.fillRect(x - 9, y - 2, 6, 6); g.fillRect(x + 3, y - 2, 6, 6); g.fillStyle = '#000'; g.fillRect(x - 7, y, 3, 3); g.fillRect(x + 5, y, 3, 3);
    g.fillStyle = c; g.fillRect(x - 12, y + 14, 24, 5);            // a scrap of the friend's clothes
  },
  // into the cauldron
  cauldron(g, art, assets){
    g.fillStyle = '#0e1a0e'; g.fillRect(0, 0, ART_W, ART_H);
    const gl = g.createRadialGradient(ART_W * .5, ART_H * .7, 10, ART_W * .5, ART_H * .7, 160); gl.addColorStop(0, 'rgba(90,255,80,.45)'); gl.addColorStop(1, 'rgba(90,255,80,0)'); g.fillStyle = gl; g.fillRect(0, 0, ART_W, ART_H);
    drawFigure(g, monster(assets, 'witch', 'front'), ART_W * .78, ART_H + 10, ART_H * .95);
    const cx = ART_W * .42, cy = ART_H * .78;
    g.fillStyle = '#141418'; g.beginPath(); g.ellipse(cx, cy, 80, 48, 0, 0, 7); g.fill();
    g.fillStyle = '#4ac83a'; g.beginPath(); g.ellipse(cx, cy - 30, 70, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#a0ff80'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(cx - 50 + k * 20, cy - 34 - (k % 2) * 6, 4 + (k % 3), 0, 7); g.fill(); }
    g.fillStyle = '#1a1020'; g.beginPath(); g.moveTo(cx - 5, cy - 34); g.lineTo(cx - 30, cy - 50); g.lineTo(cx - 18, cy - 34); g.fill(); g.beginPath(); g.moveTo(cx + 5, cy - 34); g.lineTo(cx + 30, cy - 50); g.lineTo(cx + 18, cy - 34); g.fill();
  },
  // Frankenstein's operating table, seen from above: you lie strapped on it
  labTable(g, art, assets){
    g.fillStyle = '#121216'; g.fillRect(0, 0, ART_W, ART_H);
    for (let y = 0; y < ART_H; y += 20) for (let x = (y / 20 % 2) * 20; x < ART_W; x += 40) { g.fillStyle = '#18181e'; g.fillRect(x, y, 20, 20); }
    const tx = ART_W * .3, tw = ART_W * .4, ty = ART_H * .04, th = ART_H * .92;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(tx + 6, ty + 6, tw, th);
    const metal = g.createLinearGradient(tx, 0, tx + tw, 0); metal.addColorStop(0, '#6a6a74'); metal.addColorStop(.5, '#a8a8b4'); metal.addColorStop(1, '#6a6a74');
    g.fillStyle = metal; g.fillRect(tx, ty, tw, th); g.strokeStyle = '#3a3a44'; g.lineWidth = 3; g.strokeRect(tx, ty, tw, th);
    g.fillStyle = '#4a4a54'; for (const fx of [.08, .92]) for (let k = 0; k < 8; k++) g.fillRect(tx + tw * fx - 2, ty + 10 + k * (th - 20) / 7, 4, 4);
    const lamp = g.createRadialGradient(ART_W / 2, ART_H * .45, 10, ART_W / 2, ART_H * .45, ART_W * .45); lamp.addColorStop(0, 'rgba(255,250,220,.35)'); lamp.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = lamp; g.fillRect(0, 0, ART_W, ART_H);
    const P = drawFigure(g, hero(assets, art.id, art.face), ART_W / 2, ty + th * .97, th * .9);
    if (P) for (const k of [.36, .62, .9]) {                       // leather straps with buckles
      const yy = P.y + P.h * k;
      g.fillStyle = '#4a2a14'; g.fillRect(tx - 4, yy - 5, tw + 8, 10); g.fillStyle = '#6a4024'; g.fillRect(tx - 4, yy - 5, tw + 8, 2);
      g.fillStyle = '#c9a24a'; g.fillRect(ART_W / 2 + tw * .3, yy - 6, 8, 12); g.fillStyle = '#4a2a14'; g.fillRect(ART_W / 2 + tw * .3 + 2, yy - 3, 4, 6);
    }
    g.strokeStyle = '#2a2a30'; g.lineWidth = 2;                       // electrodes to the head
    if (P) for (const side of [-1, 1]) { g.beginPath(); g.moveTo(side < 0 ? 0 : ART_W, 0); g.quadraticCurveTo(ART_W / 2 + side * tw * .6, P.y - 10, ART_W / 2 + side * P.w * .3, P.y + P.h * .08); g.stroke(); }
    g.strokeStyle = '#d8e0ff'; g.lineWidth = 1.5;
    for (const [sx, sy] of [[.18, .2], [.82, .3], [.15, .7], [.86, .75]]) { let x = ART_W * sx, y = ART_H * sy; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (k % 2 ? 6 : -6); y += 9; g.lineTo(x, y); } g.stroke(); }
  },
  // the forever tea party: you, as a doll, at a little round table with two other dolls;
  // Frankenstein stands beside you and pours the tea
  teaParty(g, art, assets){
    // pink striped wallpaper, a window, a wooden floor
    g.fillStyle = '#f2cfdc'; g.fillRect(0, 0, ART_W, ART_H);
    g.fillStyle = '#eab8cc'; for (let x = 0; x < ART_W; x += 26) g.fillRect(x, 0, 12, ART_H * .7);
    g.fillStyle = '#7a4a3a'; g.fillRect(0, ART_H * .7, ART_W, ART_H * .3); g.fillStyle = '#6a3e30'; for (let x = 0; x < ART_W; x += 34) g.fillRect(x, ART_H * .7, 2, ART_H * .3);
    g.fillStyle = '#c89aa8'; g.fillRect(0, ART_H * .68, ART_W, 5);
    g.fillStyle = '#ffffff'; g.fillRect(ART_W * .06, ART_H * .1, 54, 44); g.fillStyle = '#2a3050'; g.fillRect(ART_W * .06 + 4, ART_H * .1 + 4, 46, 36); g.fillStyle = '#ffffff'; g.fillRect(ART_W * .06 + 26, ART_H * .1, 3, 44); g.fillRect(ART_W * .06, ART_H * .1 + 21, 54, 3);
    g.fillStyle = '#e8e4c0'; g.beginPath(); g.arc(ART_W * .06 + 40, ART_H * .1 + 14, 6, 0, 7); g.fill();
    const cx = ART_W * .44, topY = ART_H * .66, rx = ART_W * .26, ry = ART_H * .07;
    // a chair (seen from the front): backrest with spindles, cushion
    const chair = x => {
      g.fillStyle = '#8a5a3a'; g.fillRect(x - 22, ART_H * .3, 44, 6); g.fillRect(x - 22, ART_H * .3, 5, ART_H * .45); g.fillRect(x + 17, ART_H * .3, 5, ART_H * .45);
      g.fillStyle = '#a06a44'; for (let k = 0; k < 3; k++) g.fillRect(x - 10 + k * 9, ART_H * .3 + 6, 3, ART_H * .25);
      g.fillStyle = '#e888aa'; g.beginPath(); g.ellipse(x, ART_H * .6, 26, 7, 0, 0, 7); g.fill();
      g.fillStyle = '#8a5a3a'; g.fillRect(x - 22, ART_H * .6, 4, ART_H * .32); g.fillRect(x + 18, ART_H * .6, 4, ART_H * .32);
    };
    // a porcelain doll sitting on a chair: big head, curls, frilly dress (only the top shows above the table)
    const doll = (x, dress, hair) => {
      g.fillStyle = dress; g.fillRect(x - 13, ART_H * .48, 26, 30); g.fillStyle = '#ffffff'; g.fillRect(x - 13, ART_H * .48, 26, 4);
      g.fillStyle = '#f6e6dc'; g.beginPath(); g.arc(x, ART_H * .4, 13, 0, 7); g.fill();
      g.fillStyle = hair; g.beginPath(); g.arc(x, ART_H * .36, 14, Math.PI, 0); g.fill(); g.fillRect(x - 15, ART_H * .36, 6, 18); g.fillRect(x + 9, ART_H * .36, 6, 18);
      g.fillStyle = '#2a4aa0'; g.fillRect(x - 6, ART_H * .4, 4, 4); g.fillRect(x + 2, ART_H * .4, 4, 4); g.fillStyle = '#ffffff'; g.fillRect(x - 5, ART_H * .4, 1, 1); g.fillRect(x + 3, ART_H * .4, 1, 1);
      g.fillStyle = '#ff9ab0'; g.fillRect(x - 10, ART_H * .43, 4, 2); g.fillRect(x + 6, ART_H * .43, 4, 2); g.fillStyle = '#c03050'; g.fillRect(x - 2, ART_H * .45, 4, 2);
    };
    chair(cx - rx * .75); chair(cx); chair(cx + rx * .75);
    doll(cx - rx * .75, '#a8c8e8', '#e8c060');
    drawFigure(g, hero(assets, art.id, null), cx, topY + ART_H * .12, ART_H * .55, 'saturate(.55) brightness(1.12) contrast(.92)');   // you, a doll now
    doll(cx + rx * .75, '#e8d090', '#6a3a2a');
    // the table: pedestal, round top, lace tablecloth
    g.fillStyle = '#7a4a2e'; g.fillRect(cx - 6, topY, 12, ART_H * .28); g.beginPath(); g.ellipse(cx, ART_H * .96, 30, 6, 0, 0, 7); g.fill();
    g.fillStyle = '#fff8fb'; g.beginPath(); g.ellipse(cx, topY, rx, ry, 0, 0, 7); g.fill(); g.fillRect(cx - rx, topY, rx * 2, ART_H * .08);
    g.fillStyle = '#ffe0ea'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(cx - rx + 8 + k * (rx * 2 - 16) / 13, topY + ART_H * .08, 6, 0, Math.PI); g.fill(); }
    g.fillStyle = '#f0c0d0'; g.fillRect(cx - rx, topY + ART_H * .03, rx * 2, 2);
    // tea set: teapot, cups and saucers, a cake
    const cup = x => { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, topY - 1, 11, 3, 0, 0, 7); g.fill(); g.fillRect(x - 6, topY - 10, 12, 9); g.fillStyle = '#e888aa'; g.fillRect(x - 6, topY - 7, 12, 2); g.fillStyle = '#ffffff'; g.fillRect(x + 6, topY - 8, 3, 5); };
    cup(cx - rx * .55); cup(cx + rx * .1); cup(cx + rx * .6);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx - rx * .15, topY - 14, 13, 0, 7); g.fill(); g.fillRect(cx - rx * .15 - 3, topY - 31, 6, 5);
    g.fillRect(cx - rx * .15 + 12, topY - 18, 10, 4); g.fillStyle = '#e888aa'; g.fillRect(cx - rx * .15 - 13, topY - 15, 26, 3);
    g.fillStyle = '#f4d8a0'; g.fillRect(cx + rx * .32, topY - 9, 16, 8); g.fillStyle = '#ffffff'; g.fillRect(cx + rx * .32, topY - 11, 16, 3); g.fillStyle = '#e04060'; g.fillRect(cx + rx * .32 + 6, topY - 14, 4, 3);
    // Frankenstein beside the table, holding the big teapot
    const F = drawFigure(g, monster(assets, 'franken', 'front'), ART_W * .86, ART_H * 1.02, ART_H * 1.0);
    if (F) { const hx = F.x + F.w * .2, hy = F.y + F.h * .5; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(hx - 6, hy, 10, 0, 7); g.fill(); g.fillRect(hx - 24, hy - 6, 10, 3); g.fillStyle = '#e888aa'; g.fillRect(hx - 16, hy - 2, 20, 2); g.strokeStyle = 'rgba(160,110,60,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 24, hy - 5); g.quadraticCurveTo(hx - 40, hy + 10, cx + rx * .6, topY - 10); g.stroke(); }
  },
});
