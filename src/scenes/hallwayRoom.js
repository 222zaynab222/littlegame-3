// Static hallway room — drawing code copied unchanged from reference/hallway-prototype/hallway.js
// (the version made with Claude), so the room looks exactly the same.
export const W = 640, H = 360;
export const SCONCES   = [120, 268, 484];  // candle x positions
export const CANDLE_TOP = 104;
export const PORTRAITS = [{x:158, bun:false}, {x:398, bun:true}];
export const LECTERN_X = 336, BOOK_Y = 206;
export const DOOR = {x:16, y:92, w:84, h:172};
export const WIN  = {cx:576, top:58, base:196, half:28};

export function r(c,x,y,w,h,col){ c.fillStyle = col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
export function mulberry(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

let g, rnd;

// Returns the cached room canvas and the dust particles.
// The original created the dust before the room with the same seeded random,
// so we keep that order: otherwise every texture would come out different.
export function buildHallwayBackground(){
  rnd = mulberry(1337);
  const dust = Array.from({length:90}, () => ({x:rnd()*W, y:48+rnd()*250, vx:(rnd()-.5)*6, vy:(rnd()-.5)*4}));
  const bg = document.createElement("canvas"); bg.width = W; bg.height = H; g = bg.getContext("2d");
  buildBackground();
  return {bg, dust};
}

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
