import {offscreen} from '../../engine/sprites.js';
import {mulberry} from '../../scenes/hallwayRoom.js';

// The belfry floor seen from above, painted once on an offscreen canvas (frontloading):
// planks, stone walls, moonlight from the windows, the bell rope.
export function paintBelfry(W, H){
  const c = offscreen(W, H), g = c.getContext('2d'), R = mulberry(1212);
  g.fillStyle = '#2a1a1c'; g.fillRect(0, 0, W, H);
  for (let y = 24; y < H; y += 12) {                       // planks
    let x = -Math.floor(R() * 60);
    while (x < W) {
      const w = 50 + Math.floor(R() * 70), v = 34 + Math.floor(R() * 12);
      g.fillStyle = `rgb(${v + 14},${v},${v - 6})`; g.fillRect(x, y, w - 1, 11);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + 10, w - 1, 1);
      if (R() < .3) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 4 + Math.floor(R() * (w - 10)), y + 4, 2, 2); }
      x += w;
    }
  }
  // stone walls
  for (let x = 0; x < W; x += 16) for (let r = 0; r < 2; r++) {
    const v = 60 + Math.floor(R() * 20); g.fillStyle = `rgb(${v},${v - 6},${v + 4})`;
    g.fillRect(x + (r ? 8 : 0), r * 12, 15, 11);
  }
  g.fillStyle = '#140c14'; g.fillRect(0, 22, W, 3); g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H); g.fillRect(0, H - 4, W, 4);
  // moonlight from three windows
  [[110, 0], [320, 0], [530, 0]].forEach(([wx]) => {
    g.fillStyle = '#9ab0d8'; g.fillRect(wx - 10, 4, 20, 16); g.fillStyle = '#20263a'; g.fillRect(wx - 1, 4, 2, 16); g.fillRect(wx - 10, 11, 20, 2);
    const grad = g.createLinearGradient(0, 24, 0, 200); grad.addColorStop(0, 'rgba(150,180,240,.22)'); grad.addColorStop(1, 'rgba(150,180,240,0)');
    g.fillStyle = grad; g.beginPath(); g.moveTo(wx - 10, 24); g.lineTo(wx + 10, 24); g.lineTo(wx + 40, 200); g.lineTo(wx - 40, 200); g.fill();
  });
  // trapdoor and the bell rope in the middle
  g.fillStyle = '#1a1012'; g.fillRect(296, 160, 48, 40); g.fillStyle = '#3c2a22'; g.fillRect(298, 162, 44, 36);
  g.fillStyle = '#1a1012'; for (let i = 0; i < 4; i++) g.fillRect(298, 166 + i * 9, 44, 1);
  g.fillStyle = '#8a6a40'; g.fillRect(319, 24, 2, 150); g.fillStyle = '#5a4020'; for (let y = 28; y < 174; y += 4) g.fillRect(319, y, 2, 1);
  g.fillStyle = '#b08850'; g.fillRect(317, 172, 6, 8);
  return c;
}
