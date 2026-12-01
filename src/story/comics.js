import {characterById} from '../character/characterTypes.js';

// The comic pages of the story (played by story/comicBook.js).
// Balloon x / y / w are in % of the panel; tail = where the balloon points (bl, br, tl, tr = bottom-left…).
// face = expression picture assets/character/expressions/<id>_<face>.png (normal pose until it exists).

const FRIENDS = ['zawardo', 'manal', 'zay', 'moo'];

// Chapter 1 — the dare (plays when the game starts)
export const INTRO_COMIC = [
  {layout: 'cover', panels: [
    {art: {kind: 'cover', ids: FRIENDS}, title: {text: 'HAUNTED MANSION', sub: '#1 — THE DARE', badge: 'Only four went in…'}, sound: 'coverReveal'},
  ]},
  {layout: 'wide2', panels: [
    {art: {kind: 'arrival', at: .45}, caption: 'Friday night. 11:58 p.m. The old Ashgrave mansion, at the end of a road nobody takes.',
      sfx: [{text: 'VROOOM!', x: 74, y: 24, size: 2.6, rot: -10, color: '#ffd23a'}], sound: 'carArrives'},
    {art: {kind: 'group', ids: FRIENDS}, balloons: [{who: 'Manal', text: 'So… this is it? The house nobody ever comes back from?', x: 4, y: 6, w: 62, tail: 'bl'}]},
    {art: {kind: 'closeup', id: 'zawardo', face: 'smug', at: .7, colors: ['#3a2a70', '#20183e']},
      balloons: [{who: 'Zawardo', text: "Relax. Ghosts aren't real. Ten minutes inside, one photo on the stairs, and we leave.", x: 3, y: 10, w: 44, tail: 'br'}]},
  ]},
  {layout: 'four', panels: [
    {art: {kind: 'closeup', id: 'moo', face: 'scared', colors: ['#3a5aa0', '#1a2a58']},
      balloons: [{who: 'Moo', text: 'People say a WITCH, a VAMPIRE and FRANKENSTEIN live in there…', x: 4, y: 5, w: 66, tail: 'br'}],
      sfx: [{text: 'GULP', x: 70, y: 60, size: 2, rot: 12, color: '#9ae0ff'}]},
    {art: {kind: 'closeup', id: 'zay', pose: 'wave', face: 'excited', colors: ['#a03a58', '#5a1a2e']},
      balloons: [{who: 'Zay', text: "Hi, spooky house! We're coming in!", x: 46, y: 6, w: 50, tail: 'bl', shout: true}]},
    {art: {kind: 'closeup', id: 'manal', face: 'playful', colors: ['#a07020', '#583c0c']},
      balloons: [{who: 'Manal', text: 'Deal. Last one in is a ghost!', x: 4, y: 6, w: 56, tail: 'br'}]},
    {art: {kind: 'door', ids: ['zawardo', 'manal', 'zay', 'moo']}, caption: 'One by one, they step inside…',
      balloons: [{who: 'Moo', text: 'Wait for meee!', x: 56, y: 40, w: 40, tail: 'bl'}], sound: 'doorOpen'},
  ]},
  {layout: 'one', panels: [
    {art: {kind: 'slam'}, captionEnd: '…and the door slams shut behind them.',
      sfx: [{text: 'SLAM!!', x: 24, y: 22, size: 6, rot: -8, color: '#ff3040'}], sound: 'doorSlam'},
  ]},
];

// the face of the friend left alone, when the lights come back (expression pictures)
const ALONE_FACE = {zay: 'panicked', moo: 'scared', zawardo: 'scared', manal: 'scared'};

// after "Who are you?": the lights go out and the others vanish
export function aloneComic(id){
  const name = characterById(id).name;
  return [
    {layout: 'three', panels: [
      {art: {kind: 'black'}, caption: 'The lights go out.', sfx: [{text: 'CLICK.', x: 30, y: 50, size: 2.2, rot: -4, color: '#e8e8f0'}], sound: 'lightsOut'},
      {art: {kind: 'black', eyes: [[.15, 70], [.55, 50], [.75, 120]]}, sfx: [{text: 'AAAAAAH!', x: 4, y: 30, size: 2.8, rot: -12, color: '#ff3040'}], sound: 'scare'},
      {art: {kind: 'alone', id, face: ALONE_FACE[id]}, balloons: [{who: name, text: '…Guys? GUYS?!', x: 8, y: 6, w: 60, tail: 'br', shout: true}],
        captionEnd: `When the lights come back, ${name} is alone.`},
    ]},
  ];
}

/* ================= the four endings of the final chase ================= */
// Each ending is played for the friend you chose (id), at the end of the final chase
// (games/chase/finalChase.js → main.js playChaseEnding).

const THE_END = {art: {kind: 'black'}, sfx: [{text: 'THE END', x: 18, y: 38, size: 3.4, rot: -4, color: '#f6efdc'}], sound: 'doorSlam'};
const scaredFace = id => ALONE_FACE[id];
const others = id => FRIENDS.filter(f => f !== id);

export const ENDINGS = [
  {id: 'escape', name: 'The Great Escape', desc: 'You outrun all three monsters, find your friends in the attic and get everyone out before dawn.',
    pages: id => {
      const name = characterById(id).name;
      return [{layout: 'four', panels: [
        {art: {kind: 'run', id, monster: 'franken'}, caption: 'With all three monsters on your heels…', sfx: [{text: 'RUN!!', x: 62, y: 10, size: 3, rot: 8, color: '#ffd23a'}], sound: 'footstepsUpstairs'},
        {art: {kind: 'attic', others: others(id)}, caption: 'The attic. At last.', balloons: [{who: 'Your friends', text: `${name}! You came back for us!`, x: 30, y: 6, w: 60, tail: 'bl'}], sound: 'doorOpen'},
        {art: {kind: 'dawn', riders: [['zawardo', 'smug'], ['manal', 'playful'], ['zay', 'excited', 'wave'], ['moo', 'excited']]}, caption: 'Four went in. Four come out.', sfx: [{text: 'VROOOM!', x: 64, y: 22, size: 2.6, rot: -10, color: '#ffd23a'}], sound: 'carArrives'},
        {art: {kind: 'houseEye'}, captionEnd: 'THE END… ?', sound: 'creepyAmbience'},
      ]}];
    }},
  {id: 'vampire', name: 'The Blood Bank', desc: 'The Vampire catches you. In the cellar, a machine starts to hum…',
    pages: id => {
      const name = characterById(id).name;
      return [{layout: 'four', panels: [
        {art: {kind: 'grab', id, monster: 'vampire', at: .72, face: scaredFace(id), colors: ['#6a0a1a', '#2a0408']}, balloons: [{who: 'The Vampire', text: 'Got you, little snack.', x: 2, y: 4, w: 36, tail: 'br'}], sfx: [{text: 'SWOOSH!', x: 30, y: 62, size: 2.4, rot: -12, color: '#ff3040'}], sound: 'scare'},
        {art: {kind: 'bloodLab', id, face: scaredFace(id)}, caption: 'Down in the cellar, the machine starts to hum…', sfx: [{text: 'BLUB BLUB', x: 60, y: 82, size: 1.8, rot: -6, color: '#ff6070'}], sound: 'leverPull'},
        {art: {kind: 'monster', monster: 'vampire', at: .7, colors: ['#5a0a18', '#2a0408']}, balloons: [{who: 'The Vampire', text: `Mmm… ${name}, vintage tonight. My favourite.`, x: 2, y: 10, w: 38, tail: 'br'}]},
        {...THE_END, caption: `${name} became the Vampire's blood bank.`},
      ]}];
    }},
  {id: 'witch', name: 'Potion Ingredient', desc: 'The Witch catches you, and her cauldron is missing one last ingredient…',
    pages: id => {
      const c = characterById(id);
      return [{layout: 'four', panels: [
        {art: {kind: 'grab', id, monster: 'witch', face: scaredFace(id), colors: ['#2a5a2a', '#0e240e']}, balloons: [{who: 'The Witch', text: 'Caught you, dearie!', x: 46, y: 6, w: 50, tail: 'bl', shout: true}], sound: 'scare'},
        {art: {kind: 'potion'}, balloons: [{who: 'The Witch', text: 'Drink up! Every last drop.', x: 4, y: 6, w: 50, tail: 'br'}], sfx: [{text: 'GLUG GLUG', x: 50, y: 78, size: 2, rot: -6, color: '#c890ff'}], sound: 'potionBubble'},
        {art: {kind: 'batForm', color: c.color}, caption: `${c.name} is now a little human bat.`, sfx: [{text: 'POOF!', x: 6, y: 60, size: 3, rot: -10, color: '#ffffff'}], sound: 'specialMove'},
        {art: {kind: 'cauldron'}, balloons: [{who: 'The Witch', text: 'A pinch of human bat… perfect!', x: 4, y: 6, w: 54, tail: 'br'}], sfx: [{text: 'PLOP!', x: 34, y: 44, size: 2.6, rot: 8, color: '#a0ff80'}], captionEnd: 'THE END', sound: 'cauldronBubble'},
      ]}];
    }},
  {id: 'franken', name: 'Tea Time Forever', desc: 'Frankenstein catches you. He always wanted a doll of his own…',
    pages: id => {
      const name = characterById(id).name;
      return [{layout: 'four', panels: [
        {art: {kind: 'grab', id, monster: 'franken', face: scaredFace(id), colors: ['#3a5a3a', '#141e14']}, balloons: [{who: 'Frankenstein', text: 'FRIEND!!', x: 50, y: 6, w: 40, tail: 'bl', shout: true}], sound: 'scare'},
        {art: {kind: 'labTable', id, face: scaredFace(id)}, caption: 'A few experiments later…', sfx: [{text: 'BZZZT!', x: 56, y: 10, size: 2.8, rot: 8, color: '#d8e0ff'}], sound: 'electricZap'},
        {art: {kind: 'teaParty', id}, balloons: [{who: 'Frankenstein', text: 'More tea, little doll?', x: 44, y: 4, w: 40, tail: 'br'}]},
        {...THE_END, caption: `${name} sits very still, drinking pretend tea. Forever.`},
      ]}];
    }},
];
