import {r} from '../scenes/hallwayRoom.js';
import {BOOSTS, house} from './houseState.js';
import {text, panel} from '../ui/draw.js';

// The boosts are potions (the user's potion picture, one liquid colour per monster:
// assets/boosts/potion_<kind>.png, 20×22). Drawn centred on (x, y), `h` pixels high.
const POTIONS = {};
for (const kind of ['garlic', 'water', 'fire']) potion(kind);   // start loading them right away
function potion(kind){
  let img = POTIONS[kind];
  if (!img) { img = POTIONS[kind] = new Image(); img.src = `assets/boosts/potion_${kind}.png`; }
  return img;
}
export function drawBoostIcon(ctx, kind, x, y, h = 14){
  const img = potion(kind);
  if (img.complete && img.naturalWidth) {
    const w = Math.round(img.naturalWidth * h / img.naturalHeight);
    ctx.save(); ctx.imageSmoothingEnabled = h < img.naturalHeight;   // small: smooth, big: crisp pixels
    ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - h / 2), w, h); ctx.restore();
    return;
  }
  drawFallbackIcon(ctx, kind, x, y);
}

// little pixel icons, used until the potion pictures are loaded
function drawFallbackIcon(ctx, kind, x, y){
  x = Math.round(x); y = Math.round(y);
  if (kind === 'garlic') {
    r(ctx, x - 4, y - 2, 9, 7, '#efe6c8'); r(ctx, x - 3, y - 3, 7, 1, '#efe6c8'); r(ctx, x - 1, y - 6, 2, 4, '#c8b890');
    r(ctx, x - 1, y - 2, 1, 7, '#cfc2a0'); r(ctx, x + 2, y - 1, 1, 6, '#cfc2a0'); r(ctx, x - 3, y + 4, 7, 1, '#b8a880');
  } else if (kind === 'water') {
    r(ctx, x - 1, y - 6, 3, 2, '#8a6a4a'); r(ctx, x - 2, y - 4, 5, 2, '#c8e0ff');
    r(ctx, x - 4, y - 2, 9, 8, '#c8e0ff'); r(ctx, x - 3, y, 7, 5, '#4a90e0'); r(ctx, x - 3, y, 1, 3, '#a8d0ff');
  } else {
    r(ctx, x - 2, y - 1, 5, 6, '#ff8a2c'); r(ctx, x - 1, y - 5, 3, 6, '#ffb347'); r(ctx, x, y - 7, 1, 4, '#ffe28a');
    r(ctx, x - 3, y + 1, 7, 4, '#ff6a1c'); r(ctx, x - 1, y + 2, 3, 2, '#fff0a0');
  }
}

// little inventory panel (top right of the rooms)
export function drawBoostBar(ctx, x = 520, y = 6){
  panel(ctx, x, y, 114, 24, 'rgba(20,10,26,.8)', '#8a6a2a');
  let k = 0;
  for (const kind in BOOSTS) { drawBoostIcon(ctx, kind, x + 14 + k * 36, y + 13); text(ctx, '×' + house.boosts[kind], x + 22 + k * 36, y + 17, 9, BOOSTS[kind].color, 'left', true); k++; }
}
