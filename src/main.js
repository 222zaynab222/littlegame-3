import {loadAssets} from './core/assets.js';
import {Character} from './character/character.js';
import {OutsideScene} from './scenes/outside.js';
import {HallwayScene} from './scenes/hallway.js';
import {RaceGame} from './games/race/raceGame.js';
import {TrainerScene} from './games/race/trainerScene.js';
import {CAR_TYPES} from './games/race/carTypes.js';
import {TRACKS} from './games/race/tracks.js';
import {sound} from './core/sound.js';
import {story} from './story/storyState.js';
import {ComicBook} from './story/comicBook.js';
import {INTRO_COMIC,ENDINGS} from './story/comics.js';
import {toast} from './core/overlays.js';
import {house} from './house/houseState.js';
import {STORY_GAMES,gamesWon,lockReason} from './grimoire/games.js';
import {drawCarChoice,drawMap,CAR_X0,CAR_STEP,CONTROL_BUTTONS} from './ui/menus.js';
import {BatBelfry} from './games/belfry/batBelfry.js';
import {LanternMaze} from './games/maze/lanternMaze.js';
import {WispJar} from './games/wisps/wispJar.js';
import {HungryAttic} from './games/attic/hungryAttic.js';
import {GraveyardShepherd} from './games/graveyard/graveyardShepherd.js';
import {FinalChase} from './games/chase/finalChase.js';
import {GrandStaircase} from './house/staircase/grandStaircase.js';
import {Kitchen} from './house/kitchen/kitchen.js';
import {UpperLanding} from './house/landing/upperLanding.js';
import {WitchRoom} from './house/witch/witchRoom.js';
import {VampireRoom} from './house/vampire/vampireRoom.js';
import {FrankenLab} from './house/franken/frankenLab.js';

const W=640,H=360,canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
const assets=loadAssets(),keys={},trackNames=TRACKS.map(t=>t.name);assets.carTypes=CAR_TYPES;
// the grimoire mini-games, by their id in grimoire/games.js (all share engine/miniGame.js)
const miniGames={belfry:new BatBelfry(ctx,assets),maze:new LanternMaze(ctx,assets),wisps:new WispJar(ctx,assets),attic:new HungryAttic(ctx,assets),graveyard:new GraveyardShepherd(ctx,assets),chase:new FinalChase(ctx,assets)};
const character=new Character(assets.character),outside=new OutsideScene(ctx,assets.outside,character),race=new RaceGame(ctx,assets),trainer=new TrainerScene(ctx,assets);
const hallway=new HallwayScene(ctx,canvas,character,{
  startGame(game){
    const lock=lockReason(game);if(lock){toast(`"${game.name}": ${lock}`);return}
    sound.play('gameStart');hallway.exit();
    if(game.id==='race'){screen='car';index=carIndex}else{miniGameId=game.id;miniGame=miniGames[game.id];miniGame.start();screen='game'}
  },
  exitHouse(){goOutside()},
  goTo(to,from){goTo(to,from)},
  // the friend chosen in the "Who are you?" menu: who walks around the house and plays the mini-games
  chooseCharacter(id){assets.character=assets.characters[id];character.sprites=assets.character},
  playComic(pages,done){comic.play(pages,done)}
},assets.characters);
let miniGame=null,miniGameId=null,raceControl='mouse',screen='comic',index=0,level=0,carIndex=0,raceTrack=0,elapsed=0,last=performance.now();
// the story starts with a comic (chapter 1: the dare), then the four friends are in the hallway
const comic=new ComicBook(assets);
// shortcut for testing: index.html?play=chase (or any mini-game id) skips the story and opens that game
const shortcut=new URLSearchParams(location.search).get('play');
if(shortcut&&miniGames[shortcut]){
  story.player='zay';story.chapter='search';story.locked=true;
  hallway.active=true;miniGame=miniGames[shortcut];miniGame.start();screen='game';sound.music('ambienceHouse');
}else{
  sound.music('musicComic');   // starts with the first click / key press
  comic.play(INTRO_COMIC,()=>{screen='hallway';hallway.startPrologue();sound.music('ambienceHouse')});
}

// rooms of the house you can explore (src/house/): hallway ↔ staircase ↔ kitchen,
// staircase ↔ upper floor ↔ the three monsters' bedrooms
const roomHooks={goTo(to,from){goTo(to,from)}};
const rooms={};
for(const [id,Room] of [['staircase',GrandStaircase],['kitchen',Kitchen],['landing',UpperLanding],['witchRoom',WitchRoom],['vampireRoom',VampireRoom],['frankenRoom',FrankenLab]])rooms[id]=new Room(ctx,canvas,character,roomHooks);
let room=null;
function goTo(to,from){
  if(screen==='hallway')hallway.exit();else if(room)room.exit();
  if(to==='hallway'){room=null;screen='hallway';hallway.enter(from)}else{room=rooms[to];room.enter(from);screen='room'}
}
function goHallway(){screen='hallway';hallway.enter()}
function goOutside(){hallway.exit();screen='outside';outside.placeAtDoor()}

function select(){if(screen==='car'){carIndex=index;screen='map';index=level}else if(screen==='map'){if(index>level){toast(`Level ${index+1} is locked: win level ${level+1} first`);sound.play('wrongChoice');return}raceTrack=index;race.start(index,carIndex,raceControl);screen='race'}}
// what the race / garage asks for when a key is pressed
function sceneAction(action){if(action==='exit'||action==='lost'){screen='map';index=raceTrack}else if(action==='won'){if(raceTrack===level)level=Math.min(4,level+1);index=Math.min(4,raceTrack+1);screen='map'}}
// the final chase is over: play the matching ending comic, then back to the grimoire
function playChaseEnding(){
  if(!miniGame||!miniGame.ending||miniGame.endT<1.6||comic.open)return;
  const ending=ENDINGS.find(e=>e.id===miniGame.ending);miniGame.ending=null;
  comic.play(ending.pages(story.player||'zay'),()=>gameAction('exit'));
}
// a mini-game asked to close (exit / won / lost): back to the open grimoire
// a won game counts for the grimoire (all five → the final chase opens)
function gameAction(action){if(!action)return;if(action==='won'&&miniGameId){const first=!house.won.has(miniGameId);house.won.add(miniGameId);const n=gamesWon(),total=STORY_GAMES.length;toast(!first?`"${miniGame.title}" won again!`:n===total?'All games won! The Final Chase is open…':`"${miniGame.title}" won! ${n}/${total} games — win them all to unlock the Final Chase`)}miniGame=null;screen='hallway';hallway.reopenBook()}
function back(){if(screen==='car'){screen='hallway';hallway.reopenBook()}else if(screen==='map')screen='car';else if(screen==='hallway'&&!story.locked)goOutside()}
function draw(){if(screen==='outside')outside.draw(elapsed);else if(screen==='hallway')hallway.draw();else if(screen==='car')drawCarChoice(ctx,CAR_TYPES,index,raceControl);else if(screen==='map')drawMap(ctx,index,trackNames,assets,level);else if(screen==='race')race.draw();else if(screen==='trainer')trainer.draw();else if(screen==='game')miniGame.draw();else if(screen==='room')room.draw()}
function update(dt){elapsed+=dt;if(screen==='outside'){if(outside.update(dt,elapsed,keys))goHallway()}else if(screen==='hallway')hallway.update(dt,keys);else if(screen==='race')race.update(dt,keys);else if(screen==='trainer')trainer.update(dt);else if(screen==='game'){miniGame.update(dt,keys);playChaseEnding()}else if(screen==='room')room.update(dt,keys)}
function moveSelection(direction){const count=screen==='map'?5:4;index=(index+count+direction)%count}

// Transitions happen on key *press* (not while held), so holding E can't bounce you in and out of the house.
function onKeyDown(event){
  const key=event.key.toLowerCase();
  if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(key))event.preventDefault();
  sound.start();
  if(key==='m'){if(!event.repeat)sound.toggle();return}
  if(comic.open){comic.key(key,event);return}
  if(screen==='hallway'&&hallway.onKey(key,event))return;
  if(screen==='room'&&room.onKey(key,event))return;
  keys[key]=true;
  if(screen==='game'){if(!event.repeat)gameAction(miniGame.key(key));return}
  if(screen==='race'||screen==='trainer'){if(!event.repeat)sceneAction((screen==='race'?race:trainer).key(key));return}
  if(screen==='map'&&key==='t'&&!event.repeat){trainer.start(index);raceTrack=index;screen='trainer';return}
  if(screen==='car'&&['arrowup','arrowdown','w','s'].includes(key)&&!event.repeat){raceControl=raceControl==='mouse'?'keyboard':'mouse';sound.play('pageTurn')}
  if(['car','map'].includes(screen)){if(key==='arrowleft'||key==='a')moveSelection(-1);if(key==='arrowright'||key==='d')moveSelection(1);if((key==='enter'||key===' ')&&!event.repeat)select()}
  if(event.repeat)return;
  if(screen==='outside'&&(key==='e'||key==='enter')&&outside.nearDoor())goHallway();
  if(key==='escape')back();
}
addEventListener('keydown',onKeyDown);
addEventListener('keyup',event=>{keys[event.key.toLowerCase()]=false});
addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));

// mouse driving in Race Cars: the cursor position in game pixels
canvas.addEventListener('mousemove',event=>{const rect=canvas.getBoundingClientRect();race.mouse={x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height}});
canvas.addEventListener('click',event=>{if(event.button!==0)return;canvas.focus();sound.start();const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)*W/rect.width,y=(event.clientY-rect.top)*H/rect.height;if(screen==='outside'&&outside.nearDoor())goHallway();else if(screen==='hallway')hallway.click();else if(screen==='room')room.click();else if(screen==='car'){const b=CONTROL_BUTTONS.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(b)raceControl=b.id;else if(y>80&&y<262)index=Math.max(0,Math.min(3,Math.floor((x-CAR_X0)/CAR_STEP)));else if(y>305)select()}else if(screen==='map'){if(y>70&&y<270)index=Math.max(0,Math.min(4,Math.floor((x-42)/113)));if(y>280)select()}else if(screen==='race')sceneAction(race.key('enter'));else if(screen==='game')gameAction(miniGame.click(x,y))});
document.querySelectorAll('[data-key]').forEach(button=>{const key=button.dataset.key;button.addEventListener('pointerdown',event=>{event.preventDefault();onKeyDown({key,repeat:false,preventDefault(){}})});button.addEventListener('pointerup',()=>keys[key]=false);button.addEventListener('pointerleave',()=>keys[key]=false)});

// crisp integer scaling (falls back to fractional on small screens), like the hallway package
function fit(){const s=Math.min(innerWidth/W,innerHeight/H),k=s>=1?Math.floor(s):s;canvas.style.width=W*k+'px';canvas.style.height=H*k+'px'}
addEventListener('resize',fit);fit();

function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);ctx.clearRect(0,0,W,H);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
