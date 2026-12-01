import {CHARACTERS} from '../character/characterTypes.js';

export function loadImage(path,crop){const image=new Image();image.src=path;if(crop)image.crop=crop;return image}

// the five poses of one character (lightweight copies in assets/character/game/)
function loadCharacter(type){
  const path=pose=>`assets/character/game/${type.file}_${pose}.png`,c=type.crop;
  return {
    id:type.id, normalize:type.normalize,
    front:loadImage(path('front'),c.front), walkingLeft:loadImage(path('left'),c.left), walkingRight:loadImage(path('right'),c.right),
    back:loadImage(path('back'),c.back), wave:loadImage(path('waving'),c.waving)
  };
}

export function loadAssets(){
  const characters={};
  for(const type of CHARACTERS)characters[type.id]=loadCharacter(type);
  return {
    outside:loadImage('assets/outside/mansion_outside.png'),
    story:{car:loadImage('assets/story/car_convertible.png')},   // pictures used in the comic pages
    // the three monsters (comic pages and endings); trimmed on the fly when drawn
    monsters:{
      witch:{front:loadImage('assets/character/png/witch_front.png'),wave:loadImage('assets/character/png/witch_waving.png'),left:loadImage('assets/character/png/witch_left.png'),right:loadImage('assets/character/png/witch_right.png')},
      vampire:{front:loadImage('assets/character/png/vampire_front.png'),wave:loadImage('assets/character/png/vampire_waving.png'),left:loadImage('assets/character/png/vampire_left.png'),right:loadImage('assets/character/png/vampire_right.png')},
      franken:{front:loadImage('assets/character/png/frankeinstein_front.png'),wave:loadImage('assets/character/png/frankeinstein_waving.png'),left:loadImage('assets/character/png/frankeinstein_left.png'),right:loadImage('assets/character/png/frankeinstein_right.png')}
    },
    characters,
    character:characters.zay,          // the one being played (changed from the grimoire)
    tracks:[1,2,3,4,5].map(n=>loadImage(`assets/tracks/track_level${n}.png`))
  };
}
