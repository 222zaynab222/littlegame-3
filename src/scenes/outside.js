import {panel,text} from '../ui/draw.js';


// Positions in the 640×360 canvas (the mansion image is drawn over the full canvas).
const DOOR_X = 426;          // centre of the red door
const DOOR_Y = 258;          // feet line on the top step, right in front of the door
const STEPS = [400, 456];    // x range of the porch steps (the only way up to the door)
const LAWN_Y = 276;          // where the lawn starts; above this you must be on the steps
const NEAR_Y = 352;          // closest the character can come to the camera
const X_MIN = 56, X_MAX = 588;
const FAR_H = 36, NEAR_H = 112;  // character height at the door / in the foreground



// Perspective: the further back (closer to the door), the smaller.
export function outsideHeight(y){ return FAR_H + (y - DOOR_Y) * (NEAR_H - FAR_H) / (NEAR_Y - DOOR_Y); }

export class OutsideScene{
  // (the story starts with a comic — story/comics.js — so this scene is only for walking around outside)
  constructor(ctx,image,character){this.ctx=ctx;this.image=image;this.character=character;this.bats=[{x:80,y:82,vx:18,phase:0},{x:520,y:125,vx:-24,phase:2.4},{x:350,y:66,vx:14,phase:4.7}];this.smoke=[{x:212,y:48,size:5,life:0},{x:388,y:44,size:4,life:2.2}]}

  // coming back out of the house: on the top step, facing us
  placeAtDoor(){ const c=this.character; c.x=DOOR_X; c.y=DOOR_Y+10; c.facing='front'; c.moving=false; c.setState('idle'); }

  nearDoor(){ const c=this.character; return Math.abs(c.x-DOOR_X)<20 && c.y<DOOR_Y+10; }

  // returns true when the player walks into the door
  update(dt,time,keys){
    this.ambient(dt,time);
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

  draw(time){const c=this.ctx,ch=this.character;c.drawImage(this.image,0,0,640,360);c.fillStyle='rgba(5,3,12,.35)';c.fillRect(0,0,640,360);this.moon(time);this.smoke.forEach((s,i)=>{const rise=(s.life*20)%78,sway=Math.sin(time*1.5+i)*6,alpha=Math.max(0,.34-rise/190);c.fillStyle=`rgba(184,183,192,${alpha})`;c.beginPath();c.arc(s.x+sway-rise*.1,s.y-rise,s.size+rise*.07,0,Math.PI*2);c.fill()});this.bats.forEach((b,i)=>{const wing=Math.sin(time*8+b.phase)*5;c.fillStyle='#100b18';c.fillRect(b.x-2,b.y,5,3);c.fillRect(b.x-10,b.y-2-wing,8,3);c.fillRect(b.x+3,b.y-2+wing,8,3);c.fillRect(b.x-14,b.y-5-wing,5,4);c.fillRect(b.x+9,b.y-5+wing,5,4)});this.windows(time);
    const h=outsideHeight(ch.y);
    ch.draw(c,h,{filter:this.shade(h),shadow:.3});
    this.trees(time);
    text(c,'HAUNTED MANSION',22,32,20,'#f7d984','left',true);text(c,'Entre si tu oses...',22,51,11,'#c8afc6','left');
    if(this.nearDoor()){const y=Math.round(ch.y-h-30);panel(c,ch.x-52,y,104,20,'rgba(15,8,20,.88)','#db9c68');text(c,'ENTRÉE · E',ch.x,y+14,10,'#ffd987','center',true)}
    text(c,'WASD / FLÈCHES · monte les marches jusqu’à la porte',320,345,11,'#e0c5d6')}
  // the further from the camera, the darker (same light as the player)
  shade(h){ return `brightness(${(.62+.22*(h-FAR_H)/(NEAR_H-FAR_H)).toFixed(2)}) contrast(1.08)`; }
  moon(time){const c=this.ctx,pulse=.94+.06*Math.sin(time*.45),glow=c.createRadialGradient(520,55,15,520,55,85);glow.addColorStop(0,'rgba(255,236,164,.22)');glow.addColorStop(1,'rgba(255,236,164,0)');c.fillStyle=glow;c.fillRect(435,-30,170,170);c.fillStyle=`rgba(255,239,181,${pulse})`;c.beginPath();c.arc(520,55,27,0,Math.PI*2);c.fill()}
  windows(time){const c=this.ctx;[[181,158],[214,158],[425,158],[458,158],[181,214],[214,214],[425,214],[458,214],[294,137],[342,137],[294,202],[342,202]].forEach((w,i)=>{const flick=.45+.55*Math.abs(Math.sin(time*(1.5+(i%3)*.35)+i)),g=c.createRadialGradient(w[0],w[1],2,w[0],w[1],15);g.addColorStop(0,`rgba(255,205,100,${.08*flick})`);g.addColorStop(1,'rgba(255,175,70,0)');c.fillStyle=g;c.fillRect(w[0]-16,w[1]-16,32,32)});c.fillStyle='rgba(18,12,20,.72)';c.fillRect(416,228,14,10)}
  trees(time){const c=this.ctx,wind=Math.sin(time*.8)*2;c.fillStyle='rgba(8,8,18,.72)';c.fillRect(20+wind,195,7,165);c.fillRect(612-wind,185,8,175);c.strokeStyle='rgba(29,24,38,.8)';c.lineWidth=3;c.beginPath();c.moveTo(48,320);c.quadraticCurveTo(40+wind,270,75+wind,225);c.moveTo(592,320);c.quadraticCurveTo(600-wind,265,567-wind,220);c.stroke()}
}
