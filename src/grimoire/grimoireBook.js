import {GAMES} from './games.js';
import {audio} from '../core/audio.js';
import {mulberry} from '../scenes/hallwayRoom.js';

const PER_PAGE = 6;
const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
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
      <div class="head">~ Index ~</div>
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

// The DOM grimoire from reference/hallway-prototype (purple leather cover → open book).
export class GrimoireBook{
  constructor({onPlay, onClose}){
    this.onPlay = onPlay; this.onClose = onClose;
    if (!$("bookLayer")) document.body.insertAdjacentHTML("beforeend", MARKUP);
    this.mode = "closed";   // closed | cover | book
    this.sel = 0;
    this.pages = Math.max(1, Math.ceil(GAMES.length / PER_PAGE));
    this.layer = $("bookLayer"); this.cover = $("cover"); this.spread = $("spread");
    this.list = $("gameList"); this.hint = $("hint");
    this.cover.addEventListener("click", () => this.openSpread());
    $("prevBtn").onclick = () => this.turn(Math.floor(this.sel/PER_PAGE) - 1);
    $("nextBtn").onclick = () => this.turn(Math.floor(this.sel/PER_PAGE) + 1);
    $("playBtn").onclick = () => this.play();
    drawSigil();
  }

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
    this.hint.textContent = "↑↓ choose  ·  ←→ turn page  ·  Enter play  ·  Esc close";
    this.renderList(); this.renderDetail();
  }
  hide(){ this.layer.hidden = true; this.mode = "closed"; }
  close(){ this.hide(); this.onClose(); }

  key(k, e){
    if (this.mode === "opening" || this.mode === "closed") return;
    if (k === "escape" || (k === "e" && this.mode === "book")) { this.close(); return; }
    if (this.mode === "cover"){ if (k === "e" || k === "enter" || k === " ") this.openSpread(); return; }
    const page = Math.floor(this.sel / PER_PAGE);
    if (k === "arrowdown" || k === "s") this.select(Math.min(GAMES.length-1, this.sel+1));
    else if (k === "arrowup" || k === "w") this.select(Math.max(0, this.sel-1));
    else if (k === "arrowright" || k === "d") this.turn(page+1);
    else if (k === "arrowleft" || k === "a") this.turn(page-1);
    else if (k === "enter" || k === " ") { e.preventDefault(); this.play(); }
  }

  select(i){
    const before = Math.floor(this.sel / PER_PAGE); this.sel = i;
    if (Math.floor(this.sel / PER_PAGE) !== before){ this.flipAnim(); audio.flip(); this.renderList(); }
    else { [...this.list.children].forEach((li,j) => li.classList.toggle("sel", before*PER_PAGE + j === this.sel)); audio.tick(); }
    this.renderDetail();
  }
  turn(p){
    if (p < 0 || p >= this.pages) return;
    this.sel = Math.min(GAMES.length-1, p*PER_PAGE); this.flipAnim(); audio.flip(); this.renderList(); this.renderDetail();
  }
  flipAnim(){ ["leftPage","rightPage"].forEach(id => { const el = $(id); el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); }); }

  renderList(){
    const page = Math.floor(this.sel / PER_PAGE);
    this.list.innerHTML = "";
    GAMES.slice(page*PER_PAGE, page*PER_PAGE + PER_PAGE).forEach((gm, j) => {
      const i = page*PER_PAGE + j, li = document.createElement("li");
      li.innerHTML = `<span>${gm.name}</span><span class="n">${ROMAN[i] || i+1}</span>`;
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
    const gm = GAMES[this.sel];
    $("dTitle").textContent = gm.name;
    $("dDesc").textContent = gm.desc;
    const art = $("dArt"); art.innerHTML = "";
    if (gm.image){ const img = new Image(); img.src = gm.image; img.alt = gm.name; art.appendChild(img); }
    else art.appendChild(monster(gm.name, gm.color));
    const skulls = [1,2,3,4,5].map(n => `<span class="skull ${n <= gm.fear ? "" : "off"}">☠</span>`).join("");
    $("dStats").innerHTML =
      `<div class="stat"><span class="k">Fear</span>${skulls}</div>
       <div class="stat"><span class="k">Players</span>${gm.players}</div>
       <div class="stat"><span class="k">Time</span>${gm.time}</div>`;
    const btn = $("playBtn");
    btn.textContent = gm.playable ? "▶ Enter the game" : "Locked…";
    btn.classList.toggle("locked", !gm.playable);
  }
  play(){ this.onPlay(GAMES[this.sel]); }
}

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
