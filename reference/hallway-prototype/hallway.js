/* =====================================================================
   THE HALLWAY — haunted entrance hall + grimoire game menu
   Internal resolution 640x360, scaled up with crisp integer scaling.
   See HANDOFF.md for how this plugs into the rest of the game.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1) YOUR GAMES — each entry becomes one line in the grimoire.
      url   : where "Enter the game" goes
      image : optional path to your own icon (otherwise a creature is generated)
   --------------------------------------------------------------------- */
const GAMES = [
  { name:"Whispering Cellar", desc:"Follow the whispers down the stairs. Find the key before the candle burns out.", fear:4, players:"1",   time:"5 min", color:"#6a8a5a", url:"#" },
  { name:"Doll Parlour",      desc:"The dolls only move when you look away. Keep them all in sight.",                fear:5, players:"1",   time:"3 min", color:"#c27a8a", url:"#" },
  { name:"Midnight Séance",   desc:"Answer the spirit's riddles. Three wrong answers and it stays.",                 fear:3, players:"1-2", time:"6 min", color:"#7a7ad0", url:"#" },
  { name:"Hall of Mirrors",   desc:"One reflection is not yours. Find it.",                                          fear:3, players:"1",   time:"4 min", color:"#8ab0c0", url:"#" },
  { name:"The Hungry Attic",  desc:"Feed the thing in the attic the right ingredients — or become one.",             fear:4, players:"1",   time:"5 min", color:"#c0904a", url:"#" },
  { name:"Lantern Maze",      desc:"Your light shrinks with every step. Reach the exit in the dark.",                fear:2, players:"1",   time:"4 min", color:"#d0b050", url:"#" },
  { name:"Graveyard Memory",  desc:"Match the tombstones before the fog rolls back in.",                             fear:1, players:"1",   time:"3 min", color:"#9aa0a8", url:"#" },
  { name:"Ouija Typing",      desc:"Spell the spirit's words faster than it can.",                                   fear:2, players:"1",   time:"2 min", color:"#b05050", url:"#" },
];

/* ---------------------------------------------------------------------
   2) HOOKS — connect these to the rest of your game.
   --------------------------------------------------------------------- */
const HOOKS = {
  startGame(game){
    if (game.url && game.url !== "#") window.location.href = game.url;
    else toast(`"${game.name}" chosen — set its url in GAMES`);
  },
  exitHouse(){
    // e.g. window.location.href = "outside.html";
    toast("Back outside — hook this up in HOOKS.exitHouse()");
  },
};

/* ---------------------------------------------------------------------
   3) CHARACTER — 1:1 pixel sprites, anchored at bottom-centre (feet).
   --------------------------------------------------------------------- */
const SPRITE_PATH = "assets/character/";
const SPRITES = {};
["front","back","left","right","wave"].forEach(n => { const im = new Image(); im.src = SPRITE_PATH + n + ".png"; SPRITES[n] = im; });

/* ===================================================================== */
const W = 640, H = 360, PER_PAGE = 6;
const cvs = document.getElementById("game"), ctx = cvs.getContext("2d");
ctx.imageSmoothingEnabled = false;
const bg = document.createElement("canvas"); bg.width = W; bg.height = H; const g = bg.getContext("2d");
const dark = document.createElement("canvas"); dark.width = W; dark.height = H; const d = dark.getContext("2d");

/* layout (all in 640x360 pixels) */
const FLOOR_Y   = 326;              // where the character's feet are
const SCONCES   = [120, 268, 484];  // candle x positions
const CANDLE_TOP = 104;
const PORTRAITS = [{x:158, bun:false}, {x:398, bun:true}];
const LECTERN_X = 336, BOOK_Y = 206;
const DOOR = {x:16, y:92, w:84, h:172};
const WIN  = {cx:576, top:58, base:196, half:28};

function r(c,x,y,w,h,col){ c.fillStyle = col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry(1337);

/* ======================= STATIC BACKGROUND ======================= */
function buildBackground(){
  ceiling(); wallpaper(); wainscot(); floor(); rug();
  door(); windowArch(); PORTRAITS.forEach(portrait);
  SCONCES.forEach(sconce); lectern();
  cobweb(0, 45, 1); cobweb(W-1, 45, -1);
}

function ceiling(){
  r(g,0,0,W,36,"#120c16");
  for (let x=0; x<W; x+=80){ r(g,x,0,14,36,"#1b111b"); r(g,x,0,2,36,"#24172a"); r(g,x+12,0,2,36,"#0d080f"); }
  r(g,0,36,W,4,"#4a2c1c"); r(g,0,40,W,2,"#5c3826"); r(g,0,42,W,3,"#2a180f");
  for (let x=2; x<W; x+=8) r(g,x,37,4,3,"#3b2418");
}

const MOTIF = [
  "...#...",
  "..#+#..",
  ".#.#.#.",
  "##.#.##",
  ".#+#+#.",
  "...#...",
  "..#.#..",
  ".#...#.",
];
function wallpaper(){
  r(g,0,45,W,151,"#2a1f33");
  for (let x=0; x<W; x+=20){ r(g,x+7,45,6,151,"#2f2339"); r(g,x+7,45,1,151,"#33263e"); r(g,x+12,45,1,151,"#271d30"); }
  for (let y=52,row=0; y<190; y+=28,row++){
    for (let x=(row%2)*20+3; x<W; x+=40){
      MOTIF.forEach((line,j)=>{ for (let i=0;i<7;i++){ const ch=line[i]; if (ch==="#") r(g,x+i,y+j,1,1,"#3a2b47"); else if (ch==="+") r(g,x+i,y+j,1,1,"#45344f"); } });
    }
  }
  // speckle / age
  for (let i=0;i<1800;i++) r(g,rnd()*W,45+rnd()*151,1,1, rnd()<.5 ? "#251b2d" : "#30243a");
  // water stains + drips
  stain(230,52,22,14); drip(226,60,30); drip(238,58,18);
  stain(470,48,12,22); drip(470,66,24);
  stain(80,180,26,10);
  // peeling corner of wallpaper
  for (let i=0;i<10;i++){ r(g,300+i,46,10-i,1,"#3d2f48"); r(g,300+i,47,1,1,"#18101d"); }
  // cracks
  crack(352,46,40); crack(36,120,30);
}
function stain(cx,cy,rw,rh){
  for (let y=-rh;y<=rh;y++) for (let x=-rw;x<=rw;x++){
    const v=(x/rw)**2+(y/rh)**2; if (v < 1 - rnd()*.25) r(g,cx+x,cy+y,1,1, v>.75 ? "#271c2f" : "#241a2b");
  }
}
function drip(x,y,len){ for (let i=0;i<len;i++) r(g,x,y+i,1,1,"#231929"); r(g,x-1,y+len,3,2,"#231929"); }
function crack(x,y,len){ for (let i=0;i<len;i++){ r(g,x,y,1,1,"#18101d"); x += Math.round(rnd()*2-1); y += 1; } }

function wainscot(){
  r(g,0,196,W,2,"#5c3826"); r(g,0,198,W,3,"#4a2c1c"); r(g,0,201,W,1,"#24150e");
  r(g,0,202,W,54,"#33201a");
  for (let i=0;i<160;i++){ const x=rnd()*W, y=202+rnd()*50; r(g,x,y,1,4+rnd()*8,"#2e1c16"); }
  for (let x=0; x<W; x+=64){
    r(g,x+5,210,54,40,"#2a1913");
    r(g,x+9,214,46,32,"#36221b");
    r(g,x+9,214,46,1,"#45291f"); r(g,x+9,214,1,32,"#45291f");
    r(g,x+9,245,46,1,"#1f120d"); r(g,x+54,214,1,32,"#1f120d");
  }
  r(g,0,256,W,8,"#24150e"); r(g,0,256,W,1,"#3b2418");
}

function floor(){
  const cols = ["#3a2317","#3d2519","#372115"];
  for (let y=264,i=0; y<H; y+=12,i++){
    r(g,0,y,W,12,cols[i%3]);
    r(g,0,y,W,1,"#26160e");
    for (let x=(i*37)%96; x<W; x+=96){ r(g,x,y,1,12,"#26160e"); r(g,x+1,y+1,1,11,"#45291c"); }
    for (let k=0;k<26;k++) r(g,rnd()*W,y+2+rnd()*9,4+rnd()*14,1,"#33200f");
    if (rnd()<.7){ const kx=rnd()*W; r(g,kx,y+5,4,2,"#2a180f"); r(g,kx+1,y+4,2,1,"#2a180f"); }
  }
  // shadow under the baseboard
  for (let y=0;y<6;y++) for (let x=(y%2); x<W; x+=2) if (rnd() < 1 - y/6) r(g,x,264+y,1,1,"#1d110b");
}

function rug(){
  const x0=30, x1=610, y0=290, y1=342;
  r(g,x0,y0,x1-x0,y1-y0,"#4d1520");
  r(g,x0+3,y0+3,x1-x0-6,y1-y0-6,"#5a1a26");
  r(g,x0+5,y0+5,x1-x0-10,2,"#8a6a2a"); r(g,x0+5,y1-7,x1-x0-10,2,"#8a6a2a");
  r(g,x0+5,y0+5,2,y1-y0-10,"#8a6a2a"); r(g,x1-7,y0+5,2,y1-y0-10,"#8a6a2a");
  const cy = (y0+y1)/2;
  for (let x=x0+20; x<x1-20; x+=24){
    for (let k=0;k<8;k++){ r(g,x-k,cy-8+k,1,1,"#6e2430"); r(g,x+k,cy-8+k,1,1,"#6e2430"); r(g,x-k,cy+8-k,1,1,"#6e2430"); r(g,x+k,cy+8-k,1,1,"#6e2430"); }
    r(g,x-1,cy-1,3,3,"#8a6a2a"); r(g,x+11,cy-1,2,2,"#3a0f18");
  }
  for (let i=0;i<500;i++) r(g,x0+6+rnd()*(x1-x0-12), y0+8+rnd()*(y1-y0-16), 1,1, rnd()<.5?"#521823":"#622030");
  for (let x=x0+1; x<x1; x+=4){ r(g,x,y0-4,1,4,"#7a5a3a"); r(g,x,y1,1,4,"#7a5a3a"); }
}

function door(){
  const {x,y,w,h} = DOOR;
  r(g,x-6,y-6,w+12,h+6,"#1e120c"); r(g,x-6,y-6,w+12,2,"#3b2418"); r(g,x-6,y-6,2,h+6,"#2a180f");
  r(g,x,y,w,h,"#7a1f1f");
  const mid = x + w/2;
  for (const lx of [x+6, mid+4]){
    for (const [py,ph] of [[y+10,64],[y+86,76]]){
      r(g,lx,py,w/2-10,ph,"#651919");
      r(g,lx,py,w/2-10,1,"#4e1212"); r(g,lx,py,1,ph,"#4e1212");
      r(g,lx,py+ph-1,w/2-10,1,"#8a2a2a"); r(g,lx+w/2-11,py,1,ph,"#8a2a2a");
    }
  }
  r(g,mid-1,y,2,h,"#4e1212");
  for (const kx of [mid-8, mid+5]){ r(g,kx,y+80,3,3,"#c9a24a"); r(g,kx,y+80,1,1,"#e8c870"); }
  r(g,mid+5,y+86,2,3,"#1a0a0a");
  for (let i=0;i<300;i++) r(g,x+rnd()*w,y+rnd()*h,1,1,"#6e1b1b");
  r(g,x-8,y+h,w+16,4,"#3b2418");
}

function windowArch(){
  const {cx,top,base,half} = WIN, archH = 34, glassTop = top + archH;
  const hw = (yy) => { const t = (glassTop - yy) / archH; return t <= 0 ? half : Math.max(1, Math.round(half * (1 - t*t))); };
  // frame
  for (let yy=top-6; yy<glassTop; yy++) { const w=hw(yy)+6; r(g,cx-w,yy,w*2,1,"#1e120c"); }
  r(g,cx-half-6,glassTop,(half+6)*2,base-glassTop+4,"#1e120c");
  // sky with dither
  for (let yy=top; yy<base; yy++){
    const w = yy<glassTop ? hw(yy) : half, t=(yy-top)/(base-top);
    r(g,cx-w,yy,w*2,1, t<.5 ? "#18243a" : "#1d2c42");
    if (Math.abs(t-.5)<.08) for (let xx=cx-w+(yy%2); xx<cx+w; xx+=2) r(g,xx,yy,1,1,"#1d2c42");
  }
  for (let i=0;i<14;i++){ const sx=cx-half+rnd()*half*2, sy=top+8+rnd()*40; if (sy>top+4 && Math.abs(sx-cx)<hw(sy)-1) r(g,sx,sy,1,1,"#9aa8c0"); }
  // moon
  const mx=cx+12, my=top+34;
  for (let yy=-10;yy<=10;yy++) for (let xx=-10;xx<=10;xx++){ const v=xx*xx+yy*yy; if (v<=100) r(g,mx+xx,my+yy,1,1, v>80 ? "#c8c69a" : (xx+yy>6 ? "#c2c090" : "#dcdaae")); }
  r(g,mx-4,my-3,3,3,"#c2c090"); r(g,mx+3,my+2,2,2,"#c2c090"); r(g,mx-2,my+5,2,1,"#c2c090");
  // far + near pines
  const pine = (px,py,col,maxW) => { for (let i=0; py+i<base; i++){ const w=Math.min(maxW,1+Math.floor(i/1.6)); r(g,px-w/2,py+i,w,1,col); if(i%6===5) r(g,px-w/2-1,py+i,w+2,1,col); } };
  [[cx-22,150],[cx-6,140],[cx+10,148],[cx+24,144]].forEach(([px,py])=>pine(px,py,"#13201f",14));
  [[cx-16,158],[cx+4,152],[cx+20,160]].forEach(([px,py])=>pine(px,py,"#0b1513",18));
  r(g,cx-half,base-6,half*2,6,"#0b1513");
  // mullions + sill
  r(g,cx-1,top-2,2,base-top+2,"#1e120c"); r(g,cx-half,glassTop+38,half*2,2,"#1e120c");
  r(g,cx-half-10,base,(half+10)*2,6,"#3b2418"); r(g,cx-half-10,base,(half+10)*2,1,"#5c3826");
  // curtains
  for (const [cxL,dir] of [[cx-half-20,1],[cx+half+6,-1]]){
    r(g,cxL,top-6,14,base-top+18,"#4d1520");
    for (let k=0;k<14;k+=4){ r(g,cxL+k,top-6,1,base-top+18,"#3a0f18"); r(g,cxL+k+2,top-6,1,base-top+18,"#5e1d28"); }
    r(g,cxL-1,top+90,16,3,"#8a6a2a");
  }
  r(g,cx-half-24,top-10,(half+24)*2,3,"#8a6a2a"); r(g,cx-half-27,top-11,4,5,"#c9a24a"); r(g,cx+half+23,top-11,4,5,"#c9a24a");
}

function portrait({x, bun}){
  const y = 70, w = 60, h = 78;
  r(g,x-2,y-2,w+4,h+4,"#5c4518");
  r(g,x,y,w,h,"#8a6a2a"); r(g,x,y,w,2,"#c9a24a"); r(g,x,y,2,h,"#a8884a");
  r(g,x+4,y+4,w-8,h-8,"#5c4518");
  r(g,x+6,y+6,w-12,h-12,"#1d1622");
  for (let i=0;i<120;i++) r(g,x+6+rnd()*(w-12),y+6+rnd()*(h-12),1,1,"#221a28");
  const cx = x + w/2, hy = y + 30;
  for (let yy=-12; yy<=12; yy++) for (let xx=-10; xx<=10; xx++) if ((xx/10)**2+(yy/12)**2<=1) r(g,cx+xx,hy+yy,1,1,"#0d0a10");
  if (bun) for (let yy=-5;yy<=5;yy++) for (let xx=-6;xx<=6;xx++) if (xx*xx+yy*yy<=30) r(g,cx+xx,hy-14+yy,1,1,"#0d0a10");
  r(g,cx-4,hy+10,8,6,"#0d0a10");
  for (let i=0;i<18;i++) r(g,cx-8-i,hy+16+i,16+i*2,1,"#0d0a10");
  // frame corner ornaments
  for (const [ox,oy] of [[x+1,y+1],[x+w-5,y+1],[x+1,y+h-5],[x+w-5,y+h-5]]) r(g,ox,oy,4,4,"#c9a24a");
  r(g,cx-8,y+h+4,16,4,"#8a6a2a"); r(g,cx-7,y+h+5,14,1,"#5c4518");
}

function sconce(x){
  r(g,x-4,128,8,16,"#8a6a2a"); r(g,x-4,128,2,16,"#a8884a"); r(g,x+3,128,1,16,"#5c4518");
  r(g,x-2,144,4,3,"#8a6a2a");
  r(g,x-9,124,18,3,"#8a6a2a"); r(g,x-8,124,16,1,"#c9a24a"); r(g,x-6,127,12,1,"#5c4518");
  r(g,x-3,CANDLE_TOP,7,20,"#e8dcc0"); r(g,x+2,CANDLE_TOP,2,20,"#cfc2a4");
  r(g,x-3,CANDLE_TOP,7,2,"#f4ecd8"); r(g,x-3,CANDLE_TOP+2,1,5,"#f4ecd8"); r(g,x+3,CANDLE_TOP+2,1,3,"#f4ecd8");
  r(g,x,CANDLE_TOP-2,1,2,"#2a1a10");
}

function lectern(){
  const x = LECTERN_X;
  r(g,x-24,300,48,6,"#24150e"); r(g,x-18,296,36,5,"#3b2418"); r(g,x-18,296,36,1,"#5c3826");
  r(g,x-8,232,16,64,"#3b2418"); r(g,x-8,232,3,64,"#4a2f20"); r(g,x+5,232,3,64,"#2a180f");
  for (const yy of [248,278]){ r(g,x-10,yy,20,4,"#4a2c1c"); r(g,x-10,yy,20,1,"#5c3826"); r(g,x-10,yy+3,20,1,"#24150e"); }
  r(g,x-32,222,64,10,"#4a2c1c"); r(g,x-32,222,64,2,"#5c3826"); r(g,x-32,230,64,2,"#24150e");
  r(g,x-12,232,24,2,"#24150e");
}

function cobweb(x0,y0,dir){
  const c = "#4a4552";
  for (let i=0;i<36;i++){ r(g,x0+dir*i,y0,1,1,c); r(g,x0,y0+i,1,1,c); r(g,x0+dir*i,y0+Math.round(i*.5),1,1,c); r(g,x0+dir*Math.round(i*.5),y0+i,1,1,c); r(g,x0+dir*i,y0+i,1,1,c); }
  for (let k=10;k<=34;k+=8) for (let i=0;i<=k;i++) r(g,x0+dir*i,y0+k-i+((i%4)?0:1),1,1,c);
}

/* ============================ PLAYER ============================ */
const player = { x: 140, dir: 1, moving: false, walkT: 0, state: "idle", stateT: 0, idleT: 0 };
// states: idle (front) · walk (left/right) · wave · back (facing the grimoire)

function setState(s, dur = 0){ player.state = s; player.stateT = dur; }

function drawPlayer(){
  let img;
  if (player.state === "back") img = SPRITES.back;
  else if (player.state === "wave") img = SPRITES.wave;
  else if (player.moving) img = player.dir > 0 ? SPRITES.right : SPRITES.left;
  else img = SPRITES.front;
  if (!img.complete || !img.naturalWidth) return;
  const bob = player.moving ? (Math.floor(player.walkT * 7) % 2) : 0;
  const x = Math.round(player.x - img.naturalWidth / 2), y = Math.round(FLOOR_Y - img.naturalHeight - bob);
  // soft pixel shadow
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.fillRect(Math.round(player.x-16), FLOOR_Y-2, 32, 3);
  ctx.fillRect(Math.round(player.x-11), FLOOR_Y+1, 22, 1);
  ctx.drawImage(img, x, y);
}

/* ===================== PARTICLES & SPOOKY EVENTS ===================== */
const dust  = Array.from({length:90}, () => ({x:rnd()*W, y:48+rnd()*250, vx:(rnd()-.5)*6, vy:(rnd()-.5)*4}));
const motes = [];
const spook = { eyesRed: 0, dim: 0, next: 12 + Math.random()*10 };

/* ============================ INPUT ============================ */
const keys = {};
let mode = "walk";   // walk | cover | book
let sel = 0;
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  audio.start();
  if (k === "m") { audio.toggle(); return; }
  if (mode === "walk") { keys[k] = true; if (k === "e" && !e.repeat) interact(); }
  else bookKey(k, e);
});
addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

function near(){
  if (Math.abs(player.x - LECTERN_X) < 40) return "book";
  if (player.x < DOOR.x + DOOR.w + 12) return "door";
  return null;
}
function interact(){
  const n = near();
  if (n === "book"){ player.x += (LECTERN_X - player.x) * .5; setState("back", 99); mode = "busy"; setTimeout(openGrimoire, 420); }
  else if (n === "door") HOOKS.exitHouse();
}

/* ============================ LOOP ============================ */
let last = performance.now(), t = 0;
function loop(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
  update(dt); render();
  requestAnimationFrame(loop);
}

function update(dt){
  if (mode === "walk"){
    const dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    player.moving = dx !== 0;
    if (dx){
      player.dir = dx; player.x = Math.max(30, Math.min(610, player.x + dx * 96 * dt));
      player.walkT += dt; player.idleT = 0;
      if (player.state !== "idle") setState("idle");
    } else player.idleT += dt;
    if (player.state === "wave"){ player.stateT -= dt; if (player.stateT <= 0) setState("idle"); }
    if (player.idleT > 10 && player.state === "idle"){ setState("wave", 1.6); player.idleT = 0; }
  } else player.moving = false;

  dust.forEach(p => { p.x += p.vx*dt; p.y += p.vy*dt; if (p.x<0) p.x=W; if (p.x>W) p.x=0; if (p.y<48) p.y=298; if (p.y>298) p.y=48; });
  if (Math.random() < dt*14) motes.push({x:LECTERN_X-16+Math.random()*32, y:BOOK_Y, life:1});
  motes.forEach(m => { m.y -= 22*dt; m.x += Math.sin(t*3 + m.y*.2) * .3; m.life -= dt*.7; });
  for (let i = motes.length-1; i >= 0; i--) if (motes[i].life <= 0) motes.splice(i, 1);

  spook.next -= dt; spook.eyesRed = Math.max(0, spook.eyesRed - dt); spook.dim = Math.max(0, spook.dim - dt);
  if (spook.next <= 0){ spook.eyesRed = 2.2; spook.dim = 1.4; spook.next = 15 + Math.random()*20; audio.creak(); }

  showPrompt(mode === "walk" ? near() : null);
}

/* lights: x, y, radius, strength — add more here to light new props */
function getLights(by){
  const dim = spook.dim > 0 ? .6 : 1, L = [];
  SCONCES.forEach((x,i) => L.push({x, y:CANDLE_TOP-6, r:(88 + Math.sin(t*9+i*2)*4 + Math.random()*3) * dim, a:.95}));
  L.push({x:LECTERN_X, y:by+4, r:68 + Math.sin(t*2)*6, a:.9});
  L.push({x:WIN.cx, y:WIN.top+60, r:76, a:.55});
  L.push({x:player.x, y:FLOOR_Y-56, r:54, a:.55});    // soft light around the character
  return L;
}

function render(){
  ctx.drawImage(bg, 0, 0);

  // portrait eyes follow the player
  PORTRAITS.forEach(p => {
    const cx = p.x + 30, dx = Math.max(-1, Math.min(1, Math.round((player.x - cx) / 80)));
    const red = spook.eyesRed > 0 || Math.abs(player.x - cx) < 26;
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

  ctx.globalAlpha = .25; dust.forEach(p => r(ctx, p.x, p.y, 1, 1, "#d8c8a0")); ctx.globalAlpha = 1;

  drawPlayer();

  // darkness with light holes
  d.globalCompositeOperation = "source-over"; d.clearRect(0,0,W,H);
  d.fillStyle = "rgba(7,4,13,0.8)"; d.fillRect(0,0,W,H);
  d.globalCompositeOperation = "destination-out";
  getLights(by).forEach(l => {
    const gr = d.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);
    gr.addColorStop(0, `rgba(0,0,0,${l.a})`); gr.addColorStop(1, "rgba(0,0,0,0)");
    d.fillStyle = gr; d.beginPath(); d.arc(l.x,l.y,l.r,0,7); d.fill();
  });
  ctx.drawImage(dark, 0, 0);

  // coloured glows
  const dim = spook.dim > 0 ? .6 : 1;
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
  motes.forEach(m => { ctx.globalAlpha = Math.max(0, m.life); r(ctx, m.x, m.y, 1, 1, "#c9a8ff"); });
  ctx.globalAlpha = 1;
}

/* ============================ PROMPT ============================ */
const promptEl = document.getElementById("prompt");
let lastPrompt;
function showPrompt(n){
  if (n !== lastPrompt){
    lastPrompt = n;
    promptEl.innerHTML = n === "book" ? "<b>E</b>Read the grimoire" : n === "door" ? "<b>E</b>Go back outside" : "";
    promptEl.classList.toggle("show", !!n);
  }
  if (n){
    const rect = cvs.getBoundingClientRect(), s = rect.width / W;
    const x = n === "book" ? LECTERN_X : DOOR.x + DOOR.w/2, y = n === "book" ? BOOK_Y - 12 : DOOR.y - 12;
    promptEl.style.left = (rect.left + x*s) + "px";
    promptEl.style.top  = (rect.top  + y*s) + "px";
  }
}

/* crisp integer scaling (falls back to fractional on small screens) */
function fit(){
  const s = Math.min(innerWidth / W, innerHeight / H);
  const k = s >= 1 ? Math.floor(s) : s;
  cvs.style.width = W*k + "px"; cvs.style.height = H*k + "px";
}
addEventListener("resize", fit); fit();

/* ============================ GRIMOIRE UI ============================ */
const layer = document.getElementById("bookLayer"), cover = document.getElementById("cover"),
      spread = document.getElementById("spread"), list = document.getElementById("gameList"),
      hint = document.getElementById("hint");
const pages = Math.max(1, Math.ceil(GAMES.length / PER_PAGE));
const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

function openGrimoire(){
  mode = "cover"; Object.keys(keys).forEach(k => keys[k] = false);
  layer.hidden = false; spread.hidden = true; cover.hidden = false; cover.classList.remove("opening");
  hint.textContent = "E or click — open the book  ·  Esc — step away";
  audio.thud();
}
function openSpread(){
  cover.classList.add("opening"); audio.flip();
  setTimeout(() => {
    cover.hidden = true; spread.hidden = false; mode = "book";
    hint.textContent = "↑↓ choose  ·  ←→ turn page  ·  Enter play  ·  Esc close";
    renderList(); renderDetail();
  }, 550);
}
function closeGrimoire(){ layer.hidden = true; mode = "walk"; setState("idle"); }
cover.addEventListener("click", openSpread);

function bookKey(k, e){
  if (mode === "busy") return;
  if (k === "escape" || (k === "e" && mode === "book")) { closeGrimoire(); return; }
  if (mode === "cover"){ if (k === "e" || k === "enter" || k === " ") openSpread(); return; }
  const page = Math.floor(sel / PER_PAGE);
  if (k === "arrowdown" || k === "s") select(Math.min(GAMES.length-1, sel+1));
  else if (k === "arrowup" || k === "w") select(Math.max(0, sel-1));
  else if (k === "arrowright" || k === "d") turn(page+1);
  else if (k === "arrowleft" || k === "a") turn(page-1);
  else if (k === "enter" || k === " ") { e.preventDefault(); play(); }
}
function select(i){
  const before = Math.floor(sel / PER_PAGE); sel = i;
  if (Math.floor(sel / PER_PAGE) !== before){ flipAnim(); audio.flip(); renderList(); }
  else { [...list.children].forEach((li,j) => li.classList.toggle("sel", before*PER_PAGE + j === sel)); audio.tick(); }
  renderDetail();
}
function turn(p){
  if (p < 0 || p >= pages) return;
  sel = Math.min(GAMES.length-1, p*PER_PAGE); flipAnim(); audio.flip(); renderList(); renderDetail();
}
function flipAnim(){ ["leftPage","rightPage"].forEach(id => { const el = document.getElementById(id); el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); }); }

function renderList(){
  const page = Math.floor(sel / PER_PAGE);
  list.innerHTML = "";
  GAMES.slice(page*PER_PAGE, page*PER_PAGE + PER_PAGE).forEach((gm, j) => {
    const i = page*PER_PAGE + j, li = document.createElement("li");
    li.innerHTML = `<span>${gm.name}</span><span class="n">${ROMAN[i] || i+1}</span>`;
    if (i === sel) li.classList.add("sel");
    li.onmouseenter = () => { if (sel !== i) select(i); };
    li.onclick = () => select(i);
    li.ondblclick = play;
    list.appendChild(li);
  });
  document.getElementById("pageNum").textContent = `${ROMAN[page]} / ${ROMAN[pages-1]}`;
  document.getElementById("prevBtn").disabled = page === 0;
  document.getElementById("nextBtn").disabled = page >= pages-1;
}
function renderDetail(){
  const gm = GAMES[sel];
  document.getElementById("dTitle").textContent = gm.name;
  document.getElementById("dDesc").textContent = gm.desc;
  const art = document.getElementById("dArt"); art.innerHTML = "";
  if (gm.image){ const img = new Image(); img.src = gm.image; img.alt = gm.name; art.appendChild(img); }
  else art.appendChild(monster(gm.name, gm.color));
  const skulls = [1,2,3,4,5].map(n => `<span class="skull ${n <= gm.fear ? "" : "off"}">☠</span>`).join("");
  document.getElementById("dStats").innerHTML =
    `<div class="stat"><span class="k">Fear</span>${skulls}</div>
     <div class="stat"><span class="k">Players</span>${gm.players}</div>
     <div class="stat"><span class="k">Time</span>${gm.time}</div>`;
}
document.getElementById("prevBtn").onclick = () => turn(Math.floor(sel/PER_PAGE) - 1);
document.getElementById("nextBtn").onclick = () => turn(Math.floor(sel/PER_PAGE) + 1);
document.getElementById("playBtn").onclick = play;
function play(){ const gm = GAMES[sel]; audio.thud(); closeGrimoire(); HOOKS.startGame(gm); }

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
(function sigil(){
  const s = document.getElementById("sigil").getContext("2d");
  for (let y=0;y<22;y++) for (let x=0;x<22;x++){
    const a = (x-11)**2 + (y-11)**2, b = (x-14)**2 + (y-9)**2;
    if (a <= 81 && b > 49){ s.fillStyle = a > 64 ? "#8a6a2a" : "#c9a24a"; s.fillRect(x,y,1,1); }
  }
  s.fillStyle = "#240d29"; s.fillRect(9,9,3,3); s.fillRect(10,12,1,3);
  s.fillStyle = "#e9d9b0"; [[17,4],[19,8],[16,15],[3,3],[18,18]].forEach(([x,y]) => s.fillRect(x,y,1,1));
  s.fillStyle = "#c9a24a"; s.fillRect(17,3,1,3); s.fillRect(16,4,3,1);
})();

/* ============================ SOUND ============================ */
const audio = (() => {
  let ac = null, master = null, on = true;
  function start(){
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
    const g = ac.createGain(); g.gain.value = .05; g.connect(master);
    [55, 55.6, 82.4].forEach(f => { const o = ac.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(g); o.start(); });
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .08; lg.gain.value = .03; lfo.connect(lg); lg.connect(g.gain); lfo.start();
  }
  function noise(dur, freq, vol, type = "bandpass"){
    if (!ac) return; const b = ac.createBuffer(1, ac.sampleRate*dur, ac.sampleRate), ch = b.getChannelData(0);
    for (let i=0;i<ch.length;i++) ch[i] = (Math.random()*2-1) * (1 - i/ch.length);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
    src.buffer = b; f.type = type; f.frequency.value = freq; gn.gain.value = vol; src.connect(f); f.connect(gn); gn.connect(master); src.start();
  }
  function tone(freq, dur, vol, type = "sine", slide = 0){
    if (!ac) return; const o = ac.createOscillator(), gn = ac.createGain(); o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(freq*slide, ac.currentTime + dur);
    gn.gain.setValueAtTime(vol, ac.currentTime); gn.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
    o.connect(gn); gn.connect(master); o.start(); o.stop(ac.currentTime + dur);
  }
  return {
    start,
    toggle(){ on = !on; if (master) master.gain.value = on ? .5 : 0; toast(on ? "Sound on" : "Sound off"); },
    flip(){ noise(.18, 2200, .5); },
    tick(){ tone(660, .06, .05, "square"); },
    thud(){ tone(90, .35, .4, "sine", .5); noise(.2, 300, .3, "lowpass"); },
    creak(){ tone(180, 1.1, .06, "sawtooth", .6); },
  };
})();

function toast(msg){ const el = document.getElementById("toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200); }

/* ============================ START ============================ */
buildBackground();
setTimeout(() => { if (mode === "walk" && !player.moving) setState("wave", 1.6); }, 3200);  // she waves as she arrives
requestAnimationFrame(loop);
