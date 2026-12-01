import {paintPanel, expressionImage} from './comicArt.js';
import {sound} from '../core/sound.js';
import {house} from '../house/houseState.js';

const $ = id => document.getElementById(id);
const MARKUP = `<div id="comicLayer" hidden><div class="comic-page" id="comicPage"></div><div class="comic-hint">click · E · Enter — next panel</div></div>`;

// Plays story pages like a comic book (styles/comic.css): the panels of a page appear one by one
// (click / E / Enter), with speech balloons, yellow captions and sound-effect lettering.
// A page = {layout: 'cover' | 'wide2' | 'four' | 'three' | 'one', panels: [...]}
// A panel = {art: {kind, ...} | {image}, caption?, captionEnd?, balloons?: [{who, text, x, y, w, tail, shout}], sfx?: [{text, x, y, size, rot, color}], sound?, title?}
export class ComicBook{
  constructor(assets){
    this.assets = assets;
    if (!$('comicLayer')) document.body.insertAdjacentHTML('beforeend', MARKUP);
    this.layer = $('comicLayer'); this.page = $('comicPage');
    this.layer.addEventListener('click', () => { sound.start(); this.advance(); });
    this.isOpen = false;
  }

  get open(){ return this.isOpen; }

  async play(pages, onDone){
    this.pages = pages; this.onDone = onDone; this.p = -1; this.isOpen = true; this.layer.hidden = false;
    await waitForImages(this.assets);
    await this.nextPage();
  }

  async nextPage(){
    if (++this.p >= this.pages.length) { this.close(); return; }
    const page = this.pages[this.p];
    this.loading = true;                 // clicks are ignored while the page's pictures load
    await waitForFaces(page);
    this.loading = false;
    this.page.className = 'comic-page l-' + page.layout + ' turning';
    this.page.innerHTML = '';
    this.panels = page.panels.map((panel, i) => this.buildPanel(panel, i));
    // paint each drawing with the exact shape of its panel (measured once the page is laid out)
    this.page.classList.remove('turning');
    for (const {el, panel} of this.panels) if (el.artCanvas) paintPanel(el.artCanvas, panel.art || {kind: 'black'}, this.assets, (el.clientWidth || 16) / (el.clientHeight || 10));
    this.page.classList.add('turning'); void this.page.offsetWidth; this.page.classList.remove('turning');
    this.shown = 0; this.reveal();
  }

  buildPanel(panel, i){
    const el = document.createElement('div');
    el.className = 'panel p' + i;
    if (panel.art && panel.art.image) { const img = new Image(); img.src = panel.art.image; img.className = 'art'; el.appendChild(img); }
    else { const c = document.createElement('canvas'); c.className = 'art'; el.appendChild(c); el.artCanvas = c; }
    if (panel.title) el.insertAdjacentHTML('beforeend', `<div class="cover-title"><b>${panel.title.text}</b><span>${panel.title.sub}</span></div><div class="cover-badge">${panel.title.badge}</div>`);
    if (panel.caption) el.insertAdjacentHTML('beforeend', `<div class="caption">${panel.caption}</div>`);
    if (panel.captionEnd) el.insertAdjacentHTML('beforeend', `<div class="caption end">${panel.captionEnd}</div>`);
    for (const b of panel.balloons || []) {
      const d = document.createElement('div');
      d.className = 'balloon tail-' + (b.tail || 'bl') + (b.shout ? ' shout' : '');
      d.style.left = b.x + '%'; d.style.top = b.y + '%'; if (b.w) d.style.maxWidth = b.w + '%';
      d.innerHTML = (b.who ? `<i>${b.who}</i>` : '') + b.text;
      el.appendChild(d);
    }
    for (const s of panel.sfx || []) {
      const d = document.createElement('div');
      d.className = 'sfx'; d.textContent = s.text;
      d.style.left = s.x + '%'; d.style.top = s.y + '%'; d.style.fontSize = (s.size || 3) + 'em';
      d.style.transform = `rotate(${s.rot || -8}deg)`; d.style.color = s.color || '#ffd23a';
      el.appendChild(d);
    }
    this.page.appendChild(el);
    return {el, panel};
  }

  reveal(){
    const {el, panel} = this.panels[this.shown++];
    el.classList.add('shown');
    if (panel.sound) playSound(panel.sound);
  }

  advance(){
    if (!this.isOpen || this.p < 0 || this.loading) return;
    if (this.shown < this.panels.length) this.reveal();
    else { sound.play('pageTurn'); this.nextPage(); }
  }

  key(k, e){ if ((k === 'enter' || k === ' ' || k === 'e') && !e.repeat) { e.preventDefault(); this.advance(); } }

  close(){ this.isOpen = false; this.layer.hidden = true; this.page.innerHTML = ''; const done = this.onDone; this.onDone = null; if (done) done(); }
}

// sound of a panel; the scare respects the Jumpscares setting
function playSound(name){
  if (name === 'scare' && house.scares !== 'on') { if (house.scares === 'soft') sound.play('scareSoft'); return; }
  sound.play(name);
}

// expression pictures used on a page (a missing one fails fast and the normal pose is used)
function waitForFaces(page){
  const imgs = [];
  for (const p of page.panels) { const a = p.art || {}; if (a.face) imgs.push(expressionImage(a.id, a.face)); }
  const pending = imgs.filter(i => !i.complete).map(i => new Promise(res => { i.addEventListener('load', res, {once: true}); i.addEventListener('error', res, {once: true}); }));
  return Promise.race([Promise.all(pending), new Promise(res => setTimeout(res, 2000))]);
}

// the panels are painted from the game's pictures: wait until they are loaded (max 4 s)
function waitForImages(assets){
  const imgs = [assets.outside, assets.story && assets.story.car];
  for (const id in assets.characters) { const s = assets.characters[id]; imgs.push(s.front, s.back, s.walkingLeft, s.walkingRight, s.wave); }
  for (const m in assets.monsters || {}) imgs.push(...Object.values(assets.monsters[m]));
  const pending = imgs.filter(i => i && !i.complete).map(i => new Promise(res => { i.addEventListener('load', res, {once: true}); i.addEventListener('error', res, {once: true}); }));
  return Promise.race([Promise.all(pending), new Promise(res => setTimeout(res, 4000))]);
}
