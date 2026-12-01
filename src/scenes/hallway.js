import {W,H,SCONCES,CANDLE_TOP,PORTRAITS,LECTERN_X,BOOK_Y,DOOR,WIN,r,buildHallwayBackground} from './hallwayRoom.js';
import {GrimoireBook} from '../grimoire/grimoireBook.js';
import {sound} from '../core/sound.js';
import {showFade} from '../core/overlays.js';
import {Character} from '../character/character.js';
import {characterById} from '../character/characterTypes.js';
import {StoryCaption} from '../story/storyCaption.js';
import {CharacterSelect} from '../story/characterSelect.js';
import {story} from '../story/storyState.js';
import {ORDER, SLAM_LINES, ALONE_LINES, LOCKED_LINES} from '../story/prologue.js';
import {aloneComic} from '../story/comics.js';



// Depth on the hallway floor: feet between BACK_Y (against the wall, near the door/lectern)
// and FRONT_Y (closest to the camera). FLOOR_Y is the original 1:1 size from the package.
const FLOOR_Y = 326, BACK_Y = 306, FRONT_Y = 352, BASE_H = 105;
export function hallwayHeight(y){ return BASE_H * (1 + (y - FLOOR_Y) * .009); }

// Entrance hallway + grimoire, ported from reference/hallway-prototype/hallway.js.
// The project's main loop drives it (update/render) and forwards keys to onKey().
export class HallwayScene{
  // sprites = every friend's poses (for the prologue, when the four of them stand here)
  constructor(ctx, canvas, character, hooks, sprites){
    this.ctx = ctx; this.canvas = canvas; this.character = character; this.hooks = hooks; this.sprites = sprites;
    this.caption = new StoryCaption();
    this.select = new CharacterSelect(id => this.chosen(id));
    this.extras = []; this.hideCharacter = false; this.storyTimer = 0;
    const {bg, dust} = buildHallwayBackground();
    this.bg = bg; this.dust = dust;
    this.dark = document.createElement("canvas"); this.dark.width = W; this.dark.height = H; this.d = this.dark.getContext("2d");
    this.motes = [];
    this.spook = { eyesRed: 0, dim: 0, next: 12 + Math.random()*10 };
    this.t = 0;
    this.mode = "walk";   // walk | busy | book
    this.active = false;
    this.book = new GrimoireBook({
      onPlay: game => this.hooks.startGame(game),
      onClose: () => { this.mode = "walk"; this.character.setState("idle"); },
    });
    this.promptEl = document.getElementById("prompt");
    this.lastPrompt = undefined;
  }

  // from = where she comes from: outside (front door, with the slam message) or a room of the house
  enter(from = "outside"){
    const c = this.character;
    c.x = from === "staircase" ? 590 : 140; c.y = FLOOR_Y; c.dir = 1; c.facing = "front"; c.moving = false; c.idleT = 0; c.setState("idle");
    this.mode = "walk"; this.active = true;
    if (from === "outside") showFade();
  }
  /* ---------- story: the prologue inside ---------- */

  // after the comic: the four friends are inside, then "Who are you?"
  startPrologue(){
    this.enter("story");
    this.extras = ORDER.map((id, i) => { const c = new Character(this.sprites[id]); c.id = id; c.x = 150 + i * 52; c.y = FLOOR_Y; c.facing = "front"; return c; });
    this.hideCharacter = true; this.mode = "story"; this.storyTimer = .8;
  }

  // the player picked a friend in the menu: comic page (the lights go out, the others vanish)
  chosen(id){
    story.player = id; story.chapter = "search"; story.locked = true;
    this.hooks.chooseCharacter(id);
    const me = this.extras.find(c => c.id === id);
    this.character.x = me.x; this.character.y = me.y; this.character.facing = "front"; this.character.setState("idle");
    this.extras = []; this.hideCharacter = false;
    this.hooks.playComic(aloneComic(id), () => this.caption.say(ALONE_LINES(characterById(id).name), () => { this.mode = "walk"; }));
  }

  exit(){ this.active = false; this.book.hide(); this.mode = "walk"; this.showPrompt(null); }
  // back from the race menus: straight to the open book
  reopenBook(){ this.active = true; this.mode = "book"; this.character.setState("back", 99); this.book.showSpread(); }

  near(){
    const x = this.character.x;
    if (Math.abs(x - LECTERN_X) < 40) return "book";
    if (x < DOOR.x + DOOR.w + 12) return "door";
    if (x > 596) return "stairs";
    return null;
  }
  interact(){
    const n = this.near(), c = this.character;
    if (n === "book"){
      c.x += (LECTERN_X - c.x) * .5; c.y = FLOOR_Y; c.setState("back", 99); this.mode = "busy";
      setTimeout(() => { if (this.active && this.mode === "busy"){ this.mode = "book"; this.book.openCover(); } }, 420);
    } else if (n === "door") {
      if (story.locked) { sound.play('doorLocked'); this.mode = "story"; this.caption.say(LOCKED_LINES, () => { this.mode = "walk"; }); }
      else this.hooks.exitHouse();
    }
    else if (n === "stairs") { sound.play('doorOpen'); this.hooks.goTo("staircase", "hallway"); }
  }

  // returns true when the key was used by the hallway (main.js then ignores it)
  onKey(k, e){
    if (this.select.open){ this.select.key(k, e); return true; }
    if (this.caption.open){ if ((k === "e" || k === "enter" || k === " ") && !e.repeat) this.caption.advance(); return true; }
    if (this.mode === "story") return true;
    if (this.mode === "walk"){
      if ((k === "e" || k === "enter") && !e.repeat){ this.interact(); return true; }
      return false;
    }
    this.book.key(k, e);
    return true;
  }
  click(){ if (this.caption.open) this.caption.advance(); else if (this.mode === "walk" && this.near() === "book") this.interact(); }

  update(dt, keys){
    const c = this.character;
    this.t += dt;
    this.caption.update(dt);
    if (this.storyTimer > 0 && (this.storyTimer -= dt) <= 0) this.caption.say(SLAM_LINES, () => this.select.show());
    if (this.mode === "walk"){
      const atBook = Math.abs(c.x - LECTERN_X) < 40;
      // at the lectern she stands on its line, so she's always the same size there
      c.move(dt, keys, 96 * hallwayHeight(c.y) / BASE_H, atBook ? 0 : 46);
      c.x = Math.max(30, Math.min(610, c.x));
      if (Math.abs(c.x - LECTERN_X) < 40) c.y += (FLOOR_Y - c.y) * Math.min(1, dt * 10);
      c.y = Math.max(BACK_Y, Math.min(FRONT_Y, c.y));
    } else c.moving = false;

    this.dust.forEach(p => { p.x += p.vx*dt; p.y += p.vy*dt; if (p.x<0) p.x=W; if (p.x>W) p.x=0; if (p.y<48) p.y=298; if (p.y>298) p.y=48; });
    if (Math.random() < dt*14) this.motes.push({x:LECTERN_X-16+Math.random()*32, y:BOOK_Y, life:1});
    this.motes.forEach(m => { m.y -= 22*dt; m.x += Math.sin(this.t*3 + m.y*.2) * .3; m.life -= dt*.7; });
    for (let i = this.motes.length-1; i >= 0; i--) if (this.motes[i].life <= 0) this.motes.splice(i, 1);

    const s = this.spook;
    s.next -= dt; s.eyesRed = Math.max(0, s.eyesRed - dt); s.dim = Math.max(0, s.dim - dt);
    if (s.next <= 0){ s.eyesRed = 2.2; s.dim = 1.4; s.next = 15 + Math.random()*20; sound.play('creepyAmbience'); }

    this.showPrompt(this.mode === "walk" && !this.caption.open ? this.near() : null);
  }

  /* lights: x, y, radius, strength — add more here to light new props */
  getLights(by){
    const t = this.t, c = this.character, dim = this.spook.dim > 0 ? .6 : 1, L = [];
    SCONCES.forEach((x,i) => L.push({x, y:CANDLE_TOP-6, r:(88 + Math.sin(t*9+i*2)*4 + Math.random()*3) * dim, a:.95}));
    L.push({x:LECTERN_X, y:by+4, r:68 + Math.sin(t*2)*6, a:.9});
    L.push({x:WIN.cx, y:WIN.top+60, r:76, a:.55});
    const k = hallwayHeight(c.y) / BASE_H;
    L.push({x:c.x, y:c.y - 56*k, r:54*k, a:.55});    // soft light around the character
    return L;
  }

  draw(){
    const ctx = this.ctx, t = this.t, c = this.character, d = this.d;
    ctx.drawImage(this.bg, 0, 0);

    // portrait eyes follow the player
    PORTRAITS.forEach(p => {
      const cx = p.x + 30, dx = Math.max(-1, Math.min(1, Math.round((c.x - cx) / 80)));
      const red = this.spook.eyesRed > 0 || Math.abs(c.x - cx) < 26;
      const col = red ? "#ff2a3a" : "#cfc8a8";
      r(ctx, cx-6+dx*2, 98, 2, 2, col); r(ctx, cx+4+dx*2, 98, 2, 2, col);
    });

    // grimoire on the lectern
    const by = BOOK_Y + Math.round(Math.sin(t*2) * 3);
    r(ctx, LECTERN_X-18, 220, 36, 2, "rgba(0,0,0,.35)");
    r(ctx, LECTERN_X-20, by, 40, 13, "#4a1a52");
    r(ctx, LECTERN_X-20, by, 40, 2, "#5a2266"); r(ctx, LECTERN_X-20, by+11, 40, 2, "#2e0f34");
    r(ctx, LECTERN_X-18, by+4, 36, 6, "#e9d9b0");
    for (let i=0;i<3;i++) r(ctx, LECTERN_X-18, by+5+i*2, 36, 1, "#cdb98a");
    for (const cx of [LECTERN_X-20, LECTERN_X+17]) r(ctx, cx, by, 3, 3, "#c9a24a");
    r(ctx, LECTERN_X-4, by, 8, 5, "#c9a24a"); r(ctx, LECTERN_X-2, by+1, 4, 2, "#e0c8ff");

    ctx.globalAlpha = .25; this.dust.forEach(p => r(ctx, p.x, p.y, 1, 1, "#d8c8a0")); ctx.globalAlpha = 1;

    for (const f of this.extras.slice().sort((a, b) => a.y - b.y)) f.draw(ctx, hallwayHeight(f.y));
    if (!this.hideCharacter) c.draw(ctx, hallwayHeight(c.y));

    // darkness with light holes
    d.globalCompositeOperation = "source-over"; d.clearRect(0,0,W,H);
    d.fillStyle = "rgba(7,4,13,0.66)"; d.fillRect(0,0,W,H);   // 0.8 in the prototype: a little lighter so the room is easier to see
    d.globalCompositeOperation = "destination-out";
    this.getLights(by).forEach(l => {
      const gr = d.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);
      gr.addColorStop(0, `rgba(0,0,0,${l.a})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      d.fillStyle = gr; d.beginPath(); d.arc(l.x,l.y,l.r,0,7); d.fill();
    });
    ctx.drawImage(this.dark, 0, 0);

    // coloured glows
    const dim = this.spook.dim > 0 ? .6 : 1;
    ctx.globalCompositeOperation = "lighter";
    const glow = (x,y,rad,col) => { const gr = ctx.createRadialGradient(x,y,0,x,y,rad); gr.addColorStop(0,col); gr.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x,y,rad,0,7); ctx.fill(); };
    SCONCES.forEach(x => glow(x, CANDLE_TOP-6, 60*dim, "rgba(255,150,60,.18)"));
    glow(LECTERN_X, by+4, 60, `rgba(150,80,255,${.22 + Math.sin(t*2)*.06})`);
    glow(WIN.cx, WIN.top+60, 60, "rgba(120,150,200,.08)");
    ctx.globalCompositeOperation = "source-over";

    // flames + motes on top so they stay bright
    SCONCES.forEach((x,i) => {
      const f = Math.round(Math.sin(t*12 + i*3)*1.2 + Math.random()*.8), y0 = CANDLE_TOP - 2;
      r(ctx, x-2, y0-9+f, 5, 8-f, "#ff8a2c");
      r(ctx, x-1, y0-12+f, 3, 6, "#ffb347");
      r(ctx, x,   y0-14+f, 1, 4, "#ffe28a");
      r(ctx, x,   y0-6,    1, 3, "#fff6d0");
    });
    this.motes.forEach(m => { ctx.globalAlpha = Math.max(0, m.life); r(ctx, m.x, m.y, 1, 1, "#c9a8ff"); });
    ctx.globalAlpha = 1;

    this.caption.draw(ctx);
  }

  showPrompt(n){
    const el = this.promptEl;
    if (n !== this.lastPrompt){
      this.lastPrompt = n;
      el.innerHTML = n === "book" ? "<b>E</b>Read the grimoire" : n === "door" ? "<b>E</b>Go back outside" : n === "stairs" ? "<b>E</b>Grand staircase →" : "";
      el.classList.toggle("show", !!n);
    }
    if (n){
      const rect = this.canvas.getBoundingClientRect(), s = rect.width / W;
      const x = n === "book" ? LECTERN_X : n === "stairs" ? 600 : DOOR.x + DOOR.w/2, y = n === "book" ? BOOK_Y - 12 : n === "stairs" ? 230 : DOOR.y - 12;
      el.style.left = (rect.left + x*s) + "px";
      el.style.top  = (rect.top  + y*s) + "px";
    }
  }
}
