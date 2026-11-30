import {CHARACTERS} from '../character/characterTypes.js';

export function loadImage(path,crop){const image=new Image();image.src=path;if(crop)image.crop=crop;return image}

// the five poses of one character from assets/character/png/
function loadCharacter(type){
  const path=pose=>`assets/character/png/${type.file}_${pose}.png`,c=type.crop;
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
    characters,
    character:characters.zay,          // the one being played (changed from the grimoire)
    tracks:[1,2,3,4,5].map(n=>loadImage(`assets/tracks/track_level${n}.png`))
  };
}
