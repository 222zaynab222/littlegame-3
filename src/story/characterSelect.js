import {CHARACTERS, portraitPath} from '../character/characterTypes.js';
import {sound} from '../core/sound.js';

const $ = id => document.getElementById(id);
const MARKUP = `
<div id="selectLayer" hidden>
  <div class="select-box">
    <h2>Who are you?</h2>
    <p class="select-sub">Only one of you will still be here when the lights come back.</p>
    <div class="select-cards" id="selectCards"></div>
    <div class="select-hint">← → choose · Enter or click to confirm</div>
  </div>
</div>`;

// "Who are you?" — the menu shown as the friends enter the house (styles/story.css).
// Each friend has a card with the picture, the name and a description.
export class CharacterSelect{
  constructor(onChoose){
    this.onChoose = onChoose;
    if (!$('selectLayer')) document.body.insertAdjacentHTML('beforeend', MARKUP);
    this.layer = $('selectLayer'); this.cards = $('selectCards');
    this.sel = 0; this.isOpen = false;
    CHARACTERS.forEach((c, i) => {
      const card = document.createElement('button');
      card.className = 'select-card';
      card.innerHTML = `<div class="select-pic"><img src="${portraitPath(c)}" alt="${c.name}"></div><div class="select-name">${c.name}</div><p>${c.desc}</p>`;
      card.style.setProperty('--accent', c.color);
      card.onmouseenter = () => this.select(i);
      card.onclick = () => { this.select(i); this.confirm(); };
      this.cards.appendChild(card);
    });
    this.cardEls = [...this.cards.children];
  }

  get open(){ return this.isOpen; }

  show(){ this.isOpen = true; this.layer.hidden = false; this.select(this.sel); sound.play('menuOpen'); }

  select(i){
    this.sel = i;
    this.cardEls.forEach((el, j) => el.classList.toggle('sel', j === i));
  }

  key(k, e){
    if (k === 'arrowleft' || k === 'a' || k === 'q') this.select((this.sel + CHARACTERS.length - 1) % CHARACTERS.length);
    else if (k === 'arrowright' || k === 'd') this.select((this.sel + 1) % CHARACTERS.length);
    else if ((k === 'enter' || k === ' ') && !e.repeat) { e.preventDefault(); this.confirm(); }
  }

  confirm(){
    if (!this.isOpen) return;
    this.isOpen = false; this.layer.hidden = true;
    this.onChoose(CHARACTERS[this.sel].id);
  }
}
