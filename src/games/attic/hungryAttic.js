import {MiniGame, W, H} from '../../engine/miniGame.js';
import {offscreen} from '../../engine/sprites.js';
import {Vehicle} from '../../engine/vehicle.js';
import {mulberry} from '../../scenes/hallwayRoom.js';
import {SerpentHead} from './serpentHead.js';
import {SerpentSegment} from './serpentSegment.js';
import {Ingredient, INGREDIENT_NAMES, drawIngredient} from './ingredient.js';
import {Cockroach} from './cockroach.js';
import {AtticThing} from './atticThing.js';
import {text, panel} from '../../ui/draw.js';
import {sound} from '../../core/sound.js';

const GOAL = 10, MAX_ANGER = 3, START_SEGMENTS = 5, STILL = ['eye', 'mushroom', 'candle', 'moth'];
const FLOOR_ITEMS = 6, ROACHES = 3;

// THE HUNGRY ATTIC — you are a ghost serpent. Eat what the Thing asks for to grow;
// a wrong ingredient makes it angry; cockroaches nibble your tail.
export class HungryAttic extends MiniGame{
  constructor(ctx, assets){
    super(ctx, assets, {title: 'The Hungry Attic', color: '#c0904a', rules: [
      `Eat what the Thing asks for in its bubble (${GOAL} times) to feed it.`,
      `A wrong ingredient makes it angry: ${MAX_ANGER} mistakes and it eats YOU.`,
      'Cockroaches nibble your tail… but flee your head. Arrows / WASD.',
    ]});
    this.bg = paintAttic();
  }

  setup(){
    this.head = new SerpentHead(320, 280);
    this.segments = [];
    for (let i = 0; i < START_SEGMENTS; i++) this.grow();
    this.thing = new AtticThing(320, 30);
    this.items = []; this.roaches = [];
    for (let i = 0; i < FLOOR_ITEMS; i++) this.items.push(this.spawn(STILL[i % STILL.length]));
    for (let i = 0; i < ROACHES; i++) this.roaches.push(this.spawn('roach'));
    this.fed = 0; this.anger = 0; this.roachTimer = 0;
    this.ask();
  }

  get tail(){ return this.segments.length ? this.segments[this.segments.length - 1] : this.head; }

  grow(){ this.segments.push(new SerpentSegment(this.tail)); }

  // a new ingredient somewhere free, not too close to the head
  spawn(type){
    let x, y, tries = 0;
    do { x = 30 + Math.random() * 580; y = 80 + Math.random() * 260; tries++; }
    while (tries < 30 && (x - this.head.x) ** 2 + (y - this.head.y) ** 2 < 80 * 80);
    return type === 'roach' ? new Cockroach(x, y) : new Ingredient(x, y, type);
  }

  // the Thing asks for something that is in the attic right now
  ask(){
    const present = this.items.map(i => i.type).concat(this.roaches.length ? ['roach'] : []);
    const options = present.filter(t => t !== this.thing.wants);
    this.thing.wants = options[Math.floor(Math.random() * options.length)] || 'eye';
  }

  eat(item, list, index){
    list.splice(index, 1);
    const t = this.thing, h = this.head; h.chew = 20;
    if (item.type === t.wants) {
      this.fed++; this.grow(); t.mood = 50; sound.play('pickup');
      this.popup(item.x, item.y - 8, 'Miam !', '#ffe28a');
    } else {
      this.anger++; t.mood = -50; sound.play('wrongChoice');
      this.popup(item.x, item.y - 8, `Not that! (${this.anger}/${MAX_ANGER})`, '#ff8a8a');
    }
    if (item.type !== 'roach') this.items.push(this.spawn(STILL[Math.floor(Math.random() * STILL.length)]));
    this.ask();
  }

  step(keys){
    const h = this.head;
    h.applyBehaviors(keys); h.update();
    for (let i = 0; i < this.segments.length; i++) { const s = this.segments[i]; s.applyBehaviors(); s.update(); }
    this.thing.applyBehaviors(); this.thing.update();
    for (let i = 0; i < this.items.length; i++) { this.items[i].applyBehaviors(); this.items[i].update(); }
    const tail = this.tail;
    for (let i = 0; i < this.roaches.length; i++) { const r = this.roaches[i]; r.applyBehaviors(h, tail, this.roaches); r.update(); }

    // eating (squared distances)
    const reach = (h.r + 5) * (h.r + 5);
    for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i], dx = it.x - h.x, dy = it.y - h.y; if (dx * dx + dy * dy < reach) this.eat(it, this.items, i); }
    for (let i = this.roaches.length - 1; i >= 0; i--) { const it = this.roaches[i], dx = it.x - h.x, dy = it.y - h.y; if (dx * dx + dy * dy < reach) this.eat(it, this.roaches, i); }

    // cockroach bites on the tail
    for (const r of this.roaches) {
      const t = this.tail; if (t === h) break;
      const dx = r.x - t.x, dy = r.y - t.y;
      if (r.biteCooldown === 0 && dx * dx + dy * dy < 7 * 7) {
        this.segments.pop(); r.biteCooldown = 150; sound.play('playerHurt');
        this.popup(t.x, t.y - 6, 'crunch', '#d8a070');
      }
    }
    if (this.roaches.length < ROACHES && ++this.roachTimer > 240) { this.roachTimer = 0; this.roaches.push(this.spawn('roach')); }

    if (this.fed >= GOAL) this.finish(true, `The Thing is full after ${Math.round(this.time)} s. Your serpent is ${this.segments.length + 1} rings long.`);
    else if (this.anger >= MAX_ANGER) this.finish(false, 'The Thing lost its patience… you became an ingredient.');
    else if (!this.segments.length) this.finish(false, 'The cockroaches nibbled your whole body.');
  }

  render(c){
    c.drawImage(this.bg, 0, 0);
    this.thing.show(c, this.anger);
    for (const it of this.items) it.show(c);
    for (const r of this.roaches) r.show(c);
    for (let i = this.segments.length - 1; i >= 0; i--) this.segments[i].show(c, i, this.segments.length);
    this.head.show(c);
    if (Vehicle.debug) { c.save(); c.strokeStyle = 'rgba(255,120,120,.5)'; c.beginPath(); c.arc(this.tail.x, this.tail.y, 7, 0, Math.PI * 2); c.stroke(); c.restore(); }
  }

  drawHud(c){
    panel(c, 6, 6, 128, 24, 'rgba(20,10,26,.8)', '#c0904a');
    text(c, `fed ${this.fed} / ${GOAL}`, 14, 22, 10, '#f6e5b0', 'left', true);
    panel(c, 506, 6, 128, 24, 'rgba(20,10,26,.8)', this.anger ? '#ff6060' : '#c0904a');
    text(c, 'anger', 514, 22, 9, '#d6c6d1', 'left');
    for (let i = 0; i < MAX_ANGER; i++) { c.fillStyle = i < this.anger ? '#ff4040' : '#3a2a3a'; c.fillRect(560 + i * 22, 13, 16, 10); }
    const wish = `The Thing wants ${INGREDIENT_NAMES[this.thing.wants]}`;
    text(c, wish, 330, 352, 10, '#ffe2a1', 'center', true);
    c.save(); c.translate(330 - wish.length * 3 - 16, 347); c.scale(2, 2);   // the wanted food, ×2
    drawIngredient(c, this.thing.wants, 0, 0, this.time * 60); c.restore();
  }
}

// attic floor seen from above, painted once
function paintAttic(){
  const c = offscreen(W, H), g = c.getContext('2d'), R = mulberry(4242);
  g.fillStyle = '#24160e'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 20) {
    let y = -Math.floor(R() * 80);
    while (y < H) {
      const h = 60 + Math.floor(R() * 90), v = 52 + Math.floor(R() * 14);
      g.fillStyle = `rgb(${v + 10},${v - 4},${v - 18})`; g.fillRect(x, y, 19, h - 1);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 19, y, 1, h); g.fillRect(x, y + h - 1, 20, 1);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 3, y + 3, 1, 1); g.fillRect(x + 15, y + h - 5, 1, 1);
      y += h;
    }
  }
  g.fillStyle = 'rgba(10,4,4,.6)'; g.fillRect(0, 0, W, 56);           // the dark eave where the Thing lives
  g.fillStyle = '#3a2414'; g.fillRect(0, 54, W, 6); g.fillStyle = '#2a180c'; g.fillRect(0, 60, W, 2);
  // boxes and a trunk in the corners
  [[8, 300, 40, 50], [50, 318, 30, 32], [586, 290, 46, 60], [560, 326, 26, 24]].forEach(([x, y, w, h]) => {
    g.fillStyle = '#5a3a1e'; g.fillRect(x, y, w, h); g.fillStyle = '#7a5230'; g.fillRect(x + 2, y + 2, w - 4, 4);
    g.fillStyle = '#3a2410'; g.fillRect(x, y + h / 2, w, 2);
  });
  // cobwebs
  g.strokeStyle = 'rgba(220,220,230,.25)'; g.lineWidth = 1;
  [[0, 62, 1], [W, 62, -1]].forEach(([x, y, s]) => {
    for (let a = 0; a < 5; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * Math.cos(a * .35) * 60, y + Math.sin(a * .35) * 60); g.stroke(); }
    for (let r = 15; r < 60; r += 14) { g.beginPath(); g.arc(x, y, r, s > 0 ? 0 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI); g.stroke(); }
  });
  // a dusty skylight pool of moonlight
  const gr = g.createRadialGradient(330, 200, 10, 330, 200, 150); gr.addColorStop(0, 'rgba(160,170,220,.14)'); gr.addColorStop(1, 'rgba(160,170,220,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  return c;
}
