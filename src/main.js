import {loadAssets} from './core/assets.js';
import {Character} from './character/character.js';
import {OutsideScene} from './scenes/outside.js';
import {HallwayScene} from './scenes/hallway.js';
import {RaceGame} from './games/race/raceGame.js';
import {TrainerScene} from './games/race/trainerScene.js';
import {CAR_TYPES} from './games/race/carTypes.js';
import {TRACKS} from './games/race/tracks.js';
import {audio} from './core/audio.js';
import {toast} from './core/overlays.js';
import {drawCarChoice,drawMap} from './ui/menus.js';

const W=640,H=360,canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
const assets=loadAssets(),keys={},trackNames=TRACKS.map(t=>t.name);assets.carTypes=CAR_TYPES;
const character=new Character(assets.character),outside=new OutsideScene(ctx,assets.outside,character),race=new RaceGame(ctx,assets),trainer=new TrainerScene(ctx,assets);
const hallway=new HallwayScene(ctx,canvas,character,{
  startGame(game){
    if(!game.playable){toast(`"${game.name}" is still locked…`);return}
    audio.thud();hallway.exit();screen='car';index=carIndex;
  },
  exitHouse(){goOutside()}
});
let screen='outside',index=0,level=0,carIndex=0,raceTrack=0,elapsed=0,last=performance.now();
outside.placeAtStart();

function goHallway(){screen='hallway';hallway.enter()}
function goOutside(){hallway.exit();screen='outside';outside.placeAtDoor()}

function select(){if(screen==='car'){carIndex=index;screen='map';index=level}else if(screen==='map'){raceTrack=index;race.start(index,carIndex);screen='race'}}
// what the race / garage asks for when a key is pressed
function sceneAction(action){if(action==='exit'||action==='lost'){screen='map';index=raceTrack}else if(action==='won'){if(raceTrack===level)level=Math.min(4,level+1);index=Math.min(4,raceTrack+1);screen='map'}}
function back(){if(screen==='car'){screen='hallway';hallway.reopenBook()}else if(screen==='map')screen='car';else if(screen==='hallway')goOutside()}
function draw(){if(screen==='outside')outside.draw(elapsed);else if(screen==='hallway')hallway.draw();else if(screen==='car')drawCarChoice(ctx,CAR_TYPES,index);else if(screen==='map')drawMap(ctx,index,trackNames,assets);else if(screen==='race')race.draw();else if(screen==='trainer')trainer.draw()}
function update(dt){elapsed+=dt;if(screen==='outside'){if(outside.update(dt,elapsed,keys))goHallway()}else if(screen==='hallway')hallway.update(dt,keys);else if(screen==='race')race.update(dt,keys);else if(screen==='trainer')trainer.update(dt)}
function moveSelection(direction){const count=screen==='map'?5:4;index=(index+count+direction)%count}

// Transitions happen on key *press* (not while held), so holding E can't bounce you in and out of the house.
function onKeyDown(event){
  const key=event.key.toLowerCase();
  if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(key))event.preventDefault();
  audio.start();
  if(key==='m'){if(!event.repeat)audio.toggle();return}
  if(screen==='hallway'&&hallway.onKey(key,event))return;
  keys[key]=true;
  if(screen==='outside'&&outside.intro)return;   // during the intro only a left click does something
  if(screen==='race'||screen==='trainer'){if(!event.repeat)sceneAction((screen==='race'?race:trainer).key(key));return}
  if(screen==='map'&&key==='t'&&!event.repeat){trainer.start(index);raceTrack=index;screen='trainer';return}
  if(['car','map'].includes(screen)){if(key==='arrowleft'||key==='a')moveSelection(-1);if(key==='arrowright'||key==='d')moveSelection(1);if((key==='enter'||key===' ')&&!event.repeat)select()}
  if(event.repeat)return;
  if(screen==='outside'&&(key==='e'||key==='enter')&&outside.nearDoor())goHallway();
  if(key==='escape')back();
}
addEventListener('keydown',onKeyDown);
addEventListener('keyup',event=>{keys[event.key.toLowerCase()]=false});
addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));

canvas.addEventListener('click',event=>{if(event.button!==0)return;canvas.focus();audio.start();const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)*W/rect.width,y=(event.clientY-rect.top)*H/rect.height;if(screen==='outside'&&outside.intro)outside.advanceIntro();else if(screen==='outside'&&outside.nearDoor())goHallway();else if(screen==='hallway')hallway.click();else if(screen==='car'){if(y>80&&y<265)index=Math.max(0,Math.min(3,Math.floor((x-70)/130)));if(y>270)select()}else if(screen==='map'){if(y>70&&y<270)index=Math.max(0,Math.min(4,Math.floor((x-42)/113)));if(y>280)select()}else if(screen==='race')sceneAction(race.key('enter'))});
document.querySelectorAll('[data-key]').forEach(button=>{const key=button.dataset.key;button.addEventListener('pointerdown',event=>{event.preventDefault();onKeyDown({key,repeat:false,preventDefault(){}})});button.addEventListener('pointerup',()=>keys[key]=false);button.addEventListener('pointerleave',()=>keys[key]=false)});

// crisp integer scaling (falls back to fractional on small screens), like the hallway package
function fit(){const s=Math.min(innerWidth/W,innerHeight/H),k=s>=1?Math.floor(s):s;canvas.style.width=W*k+'px';canvas.style.height=H*k+'px'}
addEventListener('resize',fit);fit();

function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);ctx.clearRect(0,0,W,H);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
