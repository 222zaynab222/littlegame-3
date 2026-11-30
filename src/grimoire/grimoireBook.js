import {GAMES} from './games.js';
import {SETTINGS} from './settings.js';
import {CHARACTERS} from '../character/characterTypes.js';
import {audio} from '../core/audio.js';
import {toast} from '../core/overlays.js';
import {mulberry} from '../scenes/hallwayRoom.js';
import {house, PAGE_COUNT} from '../house/houseState.js';

const PER_PAGE = 6;
const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
const TABS = [
  {id:"games",      label:"Games",      items:GAMES},
  {id:"characters", label:"Characters", items:CHARACTERS},
  {id:"settings",   label:"Settings",   items:SETTINGS},
];
const $ = id => document.getElementById(id);

// Book markup (styles in styles/grimoire.css)
const MARKUP = `
<div id="bookLayer" hidden>
  <div class="cover" id="cover">
    <i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i>
    <div class="sigil"><canvas id="sigil" width="22" height="22"></canvas></div>
    <h1>GRIMOIRE</h1>
    <small>of games most foul</small>
  </div>
  <div class="spread" id="spread" hidden>
    <i class="stud s1"></i><i class="stud s2"></i><i class="stud s3"></i><i class="stud s4"></i>
    <section class="page left" id="leftPage">
      <nav class="tabs" id="tabs">${TABS.map((t, i) => `<button data-tab="${i}">${t.label}</button>`).join("")}</nav>
      <ul class="list" id="gameList"></ul>
      <div class="foot">
        <button id="prevBtn">◀ prev</button><span id="pageNum">I</span><button id="nextBtn">next ▶</button>
      </div>
    </section>
    <div class="spine"></div>
    <section class="page right" id="rightPage">
      <i class="ribbon"></i>
      <div class="plate" id="dTitle"></div>
      <div class="detail-top">
        <div class="art" id="dArt"></div>
        <p class="desc" id="dDesc"></p>
      </div>
      <div class="stats" id="dStats"></div>
      <button class="play" id="playBtn">▶ Enter the game</button>
    </section>
  </div>
  <div class="hint" id="hint">E — open the book</div>
</div>`;

// The DOM grimoire from reference/hallway-prototype (purple leather cover → open book),
// with three tabs: Games (play a mini-game), Characters (who you play) and Settings.
export class GrimoireBook{
  constructor({onPlay, onClose, onCharacter, currentCharacter}){
    this.onPlay = onPlay; this.onClose = onClose; this.onCharacter = onCharacter; this.currentCharacter = currentCharacter;
    if (!$("bookLayer")) document.body.insertAdjacentHTML("beforeend", MARKUP);
    this.mode = "closed";   // closed | cover | opening | book
    this.tab = 0; this.sels = TABS.map(() => 0);
    this.layer = $("bookLayer"); this.cover = $("cover"); this.spread = $("spread");
    this.list = $("gameList"); this.hint = $("hint");
    this.tabButtons = [...$("tabs").querySelectorAll("button")];
    this.tabButtons.forEach((b, i) => b.onclick = () => this.setTab(i));
    this.cover.addEventListener("click", () => this.openSpread());
    $("prevBtn").onclick = () => this.turn(this.page - 1);
    $("nextBtn").onclick = () => this.turn(this.page + 1);
    $("playBtn").onclick = () => this.play();
    drawSigil();
  }

  get items(){ return TABS[this.tab].items; }
  get sel(){ return this.sels[this.tab]; }
  set sel(v){ this.sels[this.tab] = v; }
  get page(){ return Math.floor(this.sel / PER_PAGE); }
  get pages(){ return Math.max(1, Math.ceil(this.items.length / PER_PAGE)); }

  openCover(){
    this.mode = "cover";
    this.layer.hidden = false; this.spread.hidden = true; this.cover.hidden = false; this.cover.classList.remove("opening");
    this.hint.textContent = "E or click — open the book  ·  Esc — step away";
    audio.thud();
  }
  openSpread(){
    if (this.mode !== "cover") return;
    this.mode = "opening";
    this.cover.classList.add("opening"); audio.flip();
    setTimeout(() => this.showSpread(), 550);
  }
  showSpread(){
    this.layer.hidden = false; this.cover.hidden = true; this.spread.hidden = false; this.mode = "book";
    this.hint.textContent = `Tab or 1 2 3 — chapter  ·  ↑↓ choose  ·  ←→ turn page  ·  Enter select  ·  Esc close  ·  torn pages found: ${house.pages.size} / ${PAGE_COUNT}`;
    this.render();
  }
  hide(){ this.layer.hidden = true; this.mode = "closed"; }
  close(){ this.hide(); this.onClose(); }

  key(k, e){
    if (this.mode === "opening" || this.mode === "closed") return;
    if (k === "escape" || (k === "e" && this.mode === "book")) { this.close(); return; }
    if (this.mode === "cover"){ if (k === "e" || k === "enter" || k === " ") this.openSpread(); return; }
    if (k === "tab") { e.preventDefault(); this.setTab((this.tab + (e.shiftKey ? TABS.length - 1 : 1)) % TABS.length); return; }
    if (k === "1" || k === "2" || k === "3") { this.setTab(Number(k) - 1); return; }
    if (k === "arrowdown" || k === "s") this.select(Math.min(this.items.length-1, this.sel+1));
    else if (k === "arrowup" || k === "w" || k === "z") this.select(Math.max(0, this.sel-1));
    else if (k === "arrowright" || k === "d") this.turn(this.page+1);
    else if (k === "arrowleft" || k === "a" || k === "q") this.turn(this.page-1);
    else if (k === "enter" || k === " ") { e.preventDefault(); this.play(); }
  }

  setTab(i){
    if (i === this.tab) return;
    this.tab = i; this.flipAnim(); audio.flip(); this.render();
  }
  select(i){
    const before = this.page; this.sel = i;
    if (this.page !== before){ this.flipAnim(); audio.flip(); this.renderList(); }
    else { [...this.list.children].forEach((li,j) => li.classList.toggle("sel", before*PER_PAGE + j === this.sel)); audio.tick(); }
    this.renderDetail();
  }
  turn(p){
    if (p < 0 || p >= this.pages) return;
    this.sel = Math.min(this.items.length-1, p*PER_PAGE); this.flipAnim(); audio.flip(); this.render();
  }
  flipAnim(){ ["leftPage","rightPage"].forEach(id => { const el = $(id); el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); }); }

  render(){
    this.tabButtons.forEach((b, i) => b.classList.toggle("on", i === this.tab));
    this.renderList(); this.renderDetail();
  }

  // the small label on the right of a line of the list
  label(item, i){
    const tab = TABS[this.tab].id;
    if (tab === "characters") return item.id === this.currentCharacter() ? "✓" : "";
    if (tab === "settings") return item.value();
    return ROMAN[i] || i+1;
  }

  renderList(){
    const page = this.page;
    this.list.innerHTML = "";
    this.items.slice(page*PER_PAGE, page*PER_PAGE + PER_PAGE).forEach((item, j) => {
      const i = page*PER_PAGE + j, li = document.createElement("li");
      li.innerHTML = `<span>${item.name}</span><span class="n">${this.label(item, i)}</span>`;
      if (i === this.sel) li.classList.add("sel");
      li.onmouseenter = () => { if (this.sel !== i) this.select(i); };
      li.onclick = () => this.select(i);
      li.ondblclick = () => this.play();
      this.list.appendChild(li);
    });
    $("pageNum").textContent = `${ROMAN[page]} / ${ROMAN[this.pages-1]}`;
    $("prevBtn").disabled = page === 0;
    $("nextBtn").disabled = page >= this.pages-1;
  }

  renderDetail(){
    const item = this.items[this.sel], tab = TABS[this.tab].id;
    const art = $("dArt"), btn = $("playBtn");
    $("dTitle").textContent = item.name;
    $("dDesc").textContent = item.desc;
    art.innerHTML = ""; art.classList.toggle("portrait", tab === "characters");
    if (tab === "games") {
      art.appendChild(item.image ? Object.assign(new Image(), {src:item.image, alt:item.name}) : monster(item.name, item.color));
      const skulls = skullRow(item.fear);
      $("dStats").innerHTML = stat("Fear", skulls) + stat("Players", item.players) + stat("Time", item.time);
      btn.textContent = item.playable ? "▶ Enter the game" : "Locked…";
      btn.classList.toggle("locked", !item.playable);
    } else if (tab === "characters") {
      art.appendChild(Object.assign(new Image(), {src:`assets/character/png/${item.file}_front.png`, alt:item.name}));
      const t = item.traits;
      $("dStats").innerHTML = stat("Style", t.Style) + stat("Fear", skullRow(t.Fear)) + stat("Likes", t.Likes);
      const current = item.id === this.currentCharacter();
      btn.textContent = current ? "✓ Already chosen" : "▶ Play as " + item.name;
      btn.classList.toggle("locked", current);
    } else {
      art.appendChild(monster(item.name, "#8a6ab0"));
      $("dStats").innerHTML = stat("Now", item.value());
      btn.textContent = item.button();
      btn.classList.remove("locked");
    }
  }

  // Enter / the big button: depends on the chapter
  play(){
    const item = this.items[this.sel], tab = TABS[this.tab].id;
    if (tab === "games") { this.onPlay(item); return; }
    if (tab === "characters") {
      if (item.id === this.currentCharacter()) return;
      this.onCharacter(item.id); audio.thud(); toast(`You are now ${item.name}`);
    } else {
      const msg = item.act(); if (msg) toast(msg); audio.tick();
    }
    this.renderList(); this.renderDetail();
  }
}

function stat(k, v){ return `<div class="stat"><span class="k">${k}</span>${v}</div>`; }
function skullRow(n){ return [1,2,3,4,5].map(i => `<span class="skull ${i <= n ? "" : "off"}">☠</span>`).join(""); }

/* little symmetric creature icon per game (used when no image is given) */
function monster(seedStr, color){
  let h = 2166136261; for (const ch of seedStr) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const R = mulberry(h);
  const N = 12, c = document.createElement("canvas"); c.width = c.height = N; const m = c.getContext("2d");
  const shade = shadeCol(color, -.35);
  for (let y=1; y<N-1; y++) for (let x=1; x<N/2; x++){
    const centre = 1 - Math.abs(x - N/2 + .5) / (N/2);
    if (R() < .35 + centre*.45){ m.fillStyle = y > 7 ? shade : color; m.fillRect(x,y,1,1); m.fillRect(N-1-x,y,1,1); }
  }
  const ey = 4 + Math.floor(R()*2), ex = 3 + Math.floor(R()*2);
  m.fillStyle = "#1d1622"; m.fillRect(ex-1,ey-1,3,3); m.fillRect(N-ex-2,ey-1,3,3);
  m.fillStyle = R() < .5 ? "#ff3040" : "#ffe070"; m.fillRect(ex,ey,1,1); m.fillRect(N-1-ex,ey,1,1);
  return c;
}
function shadeCol(hex, f){ const n = parseInt(hex.slice(1),16); const ch = s => Math.max(0, Math.min(255, Math.round(((n>>s)&255)*(1+f)))); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; }

/* cover sigil: crescent moon, keyhole and stars */
function drawSigil(){
  const s = $("sigil").getContext("2d");
  for (let y=0;y<22;y++) for (let x=0;x<22;x++){
    const a = (x-11)**2 + (y-11)**2, b = (x-14)**2 + (y-9)**2;
    if (a <= 81 && b > 49){ s.fillStyle = a > 64 ? "#8a6a2a" : "#c9a24a"; s.fillRect(x,y,1,1); }
  }
  s.fillStyle = "#240d29"; s.fillRect(9,9,3,3); s.fillRect(10,12,1,3);
  s.fillStyle = "#e9d9b0"; [[17,4],[19,8],[16,15],[3,3],[18,18]].forEach(([x,y]) => s.fillRect(x,y,1,1));
  s.fillStyle = "#c9a24a"; s.fillRect(17,3,1,3); s.fillRect(16,4,3,1);
}
