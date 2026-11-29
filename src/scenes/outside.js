import {panel,text} from '../ui/draw.js';

// Positions in the 640×360 canvas (the mansion image is drawn over the full canvas).
const DOOR_X = 426;          // centre of the red door
const DOOR_Y = 258;          // feet line on the top step, right in front of the door
const STEPS = [400, 456];    // x range of the porch steps (the only way up to the door)
const LAWN_Y = 276;          // where the lawn starts; above this you must be on the steps
const NEAR_Y = 352;          // closest the character can come to the camera
const X_MIN = 56, X_MAX = 588;
const FAR_H = 36, NEAR_H = 112;  // character height at the door / in the foreground

// Opening lines, shown one after another in a speech bubble when the game starts.
// pose: 'wave' or 'idle'. A line stays until the player left-clicks.
const INTRO = [
  {text:'Hi!', pose:'wave'},
  {text:'Welcome to the haunted house!', pose:'idle'},
  {text:"I'm Zay... have a haunted time. Boo!", pose:'idle'},
];
const TYPE_SPEED = 28;   // letters per second

// Perspective: the further back (closer to the door), the smaller.
export function outsideHeight(y){ return FAR_H + (y - DOOR_Y) * (NEAR_H - FAR_H) / (NEAR_Y - DOOR_Y); }

export class OutsideScene{
  constructor(ctx,image,character){this.ctx=ctx;this.image=image;this.character=character;this.bats=[{x:80,y:82,vx:18,phase:0},{x:520,y:125,vx:-24,phase:2.4},{x:350,y:66,vx:14,phase:4.7}];this.smoke=[{x:212,y:48,size:5,life:0},{x:388,y:44,size:4,life:2.2}]}

  // start of the game: on the path, close to the camera
  placeAtStart(){ const c=this.character; c.x=392; c.y=340; c.facing='front'; c.setState('idle'); this.startIntro(); }

  /* ---------- intro speech bubbles ---------- */
  startIntro(){ this.intro={i:0,t:0}; this.applyIntroPose(); }
  applyIntroPose(){ const line=INTRO[this.intro.i]; this.character.moving=false; this.character.idleT=0; this.character.setState(line.pose==='wave'?'wave':'idle',99); }
  // left click: next line
  advanceIntro(){ if(this.intro)this.nextIntroLine(); }
  nextIntroLine(){ this.intro.i++; this.intro.t=0; if(this.intro.i>=INTRO.length)this.skipIntro(); else this.applyIntroPose(); }
  skipIntro(){ this.intro=null; this.character.setState('idle'); }
  // coming back out of the house: on the top step, facing us
  placeAtDoor(){ const c=this.character; c.x=DOOR_X; c.y=DOOR_Y+10; c.facing='front'; c.moving=false; c.setState('idle'); }

  nearDoor(){ const c=this.character; return Math.abs(c.x-DOOR_X)<20 && c.y<DOOR_Y+10; }

  // returns true when the player walks into the door
  update(dt,time,keys){
    this.ambient(dt,time);
    if(this.intro){ // she stands still and talks; movement starts after the last line
      this.intro.t+=dt;
      return false;
    }
    const c=this.character, prevY=c.y, k=outsideHeight(c.y)/NEAR_H;
    const {dy}=c.move(dt,keys,120*(.25+.75*k),70*(.25+.75*k));
    c.x=Math.max(X_MIN,Math.min(X_MAX,c.x));
    c.y=Math.max(DOOR_Y,Math.min(NEAR_Y,c.y));
    if(c.y<LAWN_Y&&(c.x<STEPS[0]||c.x>STEPS[1])){ if(prevY>=LAWN_Y)c.y=LAWN_Y; else c.x=Math.max(STEPS[0],Math.min(STEPS[1],c.x)); }
    return dy<0&&c.y<=DOOR_Y+.5&&Math.abs(c.x-DOOR_X)<16;
  }
  ambient(dt,time){
    this.bats.forEach(b=>{b.x+=b.vx*dt;if(b.x<-35)b.x=675;if(b.x>675)b.x=-35;b.y+=Math.sin(time*1.3+b.phase)*1.9*dt});
    this.smoke.forEach(s=>{s.life+=dt;if(s.life>4)s.life=0});
  }

  // pixel speech bubble next to the character's head, with the text typed out letter by letter
  drawBubble(time){
    const c=this.ctx,ch=this.character,h=outsideHeight(ch.y),line=INTRO[this.intro.i];
    const shown=Math.min(line.text.length,Math.floor(this.intro.t*TYPE_SPEED));
    c.font='bold 10px monospace';
    // wrap the full line once so the bubble doesn't change size while typing
    const lines=[];let cur='';
    line.text.split(' ').forEach(word=>{const test=cur?cur+' '+word:word;if(cur&&c.measureText(test).width>132){lines.push(cur);cur=word}else cur=test});lines.push(cur);
    const tw=Math.max(...lines.map(l=>c.measureText(l).width));
    const w=Math.ceil(tw)+18,bh=lines.length*13+12;
    const ax=ch.x+h*.18,ay=ch.y-h*.86;              // near the mouth
    let side=1,x=Math.round(ax+10);
    if(x+w>632){side=-1;x=Math.round(ch.x-h*.18-10-w)}
    const y=Math.round(Math.max(8,ay-bh-8)+(this.intro.t<.12?3:0)); // tiny pop when a line appears
    const ink='#1d1226',paper='#f6ecd2';
    c.fillStyle=ink;c.fillRect(x+2,y,w-4,bh);c.fillRect(x,y+2,w,bh-4);c.fillRect(x+1,y+1,w-2,bh-2);
    c.fillStyle=paper;c.fillRect(x+3,y+2,w-6,bh-4);c.fillRect(x+2,y+3,w-4,bh-6);
    c.fillStyle='#d9c9a3';c.fillRect(x+3,y+bh-4,w-6,2);            // soft shadow inside the bottom edge
    // stepped tail pointing down toward her head
    const rows=[];for(let i=0;i<4;i++){const tw2=8-i*2,rx=side>0?x+8-i*3:x+w-8-tw2+i*3;rows.push([rx,y+bh-2+i*2,tw2])}
    c.fillStyle=ink;rows.forEach(([rx,ry,tw2])=>c.fillRect(rx-2,ry,tw2+4,4));
    c.fillStyle=paper;rows.forEach(([rx,ry,tw2])=>c.fillRect(rx,ry,tw2,2));
    // text (typed out)
    c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#2a1430';
    let left=shown;
    lines.forEach((l,i)=>{if(left<=0)return;const part=l.slice(0,left);left-=l.length+1;c.fillText(part,x+9,y+16+i*13)});
    // blinking "next" arrow once the line is fully typed
    if(shown>=line.text.length&&Math.floor(time*2.5)%2===0){c.fillStyle='#9b1c2c';c.fillRect(x+w-11,y+bh-9,5,2);c.fillRect(x+w-10,y+bh-7,3,1)}
  }

  draw(time){const c=this.ctx,ch=this.character;c.drawImage(this.image,0,0,640,360);c.fillStyle='rgba(5,3,12,.35)';c.fillRect(0,0,640,360);this.moon(time);this.smoke.forEach((s,i)=>{const rise=(s.life*20)%78,sway=Math.sin(time*1.5+i)*6,alpha=Math.max(0,.34-rise/190);c.fillStyle=`rgba(184,183,192,${alpha})`;c.beginPath();c.arc(s.x+sway-rise*.1,s.y-rise,s.size+rise*.07,0,Math.PI*2);c.fill()});this.bats.forEach((b,i)=>{const wing=Math.sin(time*8+b.phase)*5;c.fillStyle='#100b18';c.fillRect(b.x-2,b.y,5,3);c.fillRect(b.x-10,b.y-2-wing,8,3);c.fillRect(b.x+3,b.y-2+wing,8,3);c.fillRect(b.x-14,b.y-5-wing,5,4);c.fillRect(b.x+9,b.y-5+wing,5,4)});this.windows(time);
    const h=outsideHeight(ch.y);
    ch.draw(c,h,{filter:`brightness(${(.62+.22*(h-FAR_H)/(NEAR_H-FAR_H)).toFixed(2)}) contrast(1.08)`,shadow:.3});
    this.trees(time);
    text(c,'HAUNTED MANSION',22,32,20,'#f7d984','left',true);text(c,'Entre si tu oses...',22,51,11,'#c8afc6','left');
    if(this.intro){this.drawBubble(time);text(c,'CLIC GAUCHE · suivant',320,352,10,'#e0c5d6');return}
    if(this.nearDoor()){const y=Math.round(ch.y-h-30);panel(c,ch.x-52,y,104,20,'rgba(15,8,20,.88)','#db9c68');text(c,'ENTRÉE · E',ch.x,y+14,10,'#ffd987','center',true)}
    text(c,'WASD / FLÈCHES · monte les marches jusqu’à la porte',320,345,11,'#e0c5d6')}
  moon(time){const c=this.ctx,pulse=.94+.06*Math.sin(time*.45),glow=c.createRadialGradient(520,55,15,520,55,85);glow.addColorStop(0,'rgba(255,236,164,.22)');glow.addColorStop(1,'rgba(255,236,164,0)');c.fillStyle=glow;c.fillRect(435,-30,170,170);c.fillStyle=`rgba(255,239,181,${pulse})`;c.beginPath();c.arc(520,55,27,0,Math.PI*2);c.fill()}
  windows(time){const c=this.ctx;[[181,158],[214,158],[425,158],[458,158],[181,214],[214,214],[425,214],[458,214],[294,137],[342,137],[294,202],[342,202]].forEach((w,i)=>{const flick=.45+.55*Math.abs(Math.sin(time*(1.5+(i%3)*.35)+i)),g=c.createRadialGradient(w[0],w[1],2,w[0],w[1],15);g.addColorStop(0,`rgba(255,205,100,${.08*flick})`);g.addColorStop(1,'rgba(255,175,70,0)');c.fillStyle=g;c.fillRect(w[0]-16,w[1]-16,32,32)});c.fillStyle='rgba(18,12,20,.72)';c.fillRect(416,228,14,10)}
  trees(time){const c=this.ctx,wind=Math.sin(time*.8)*2;c.fillStyle='rgba(8,8,18,.72)';c.fillRect(20+wind,195,7,165);c.fillRect(612-wind,185,8,175);c.strokeStyle='rgba(29,24,38,.8)';c.lineWidth=3;c.beginPath();c.moveTo(48,320);c.quadraticCurveTo(40+wind,270,75+wind,225);c.moveTo(592,320);c.quadraticCurveTo(600-wind,265,567-wind,220);c.stroke()}
}
