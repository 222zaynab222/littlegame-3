export function loadImage(path,crop){const image=new Image();image.src=path;if(crop)image.crop=crop;return image}

// Visible area of each character picture (the PNGs have transparent padding).
// Measured once in advance because browsers don't let the game read pixels when it is opened as a file.
const CROP={
  front:{x:9,y:45,w:154,h:333}, back:{x:10,y:9,w:156,h:372}, left:{x:14,y:10,w:149,h:372},
  right:{x:13,y:10,w:150,h:371}, waving:{x:5,y:43,w:148,h:322}
};

export function loadAssets(){
  return {
    outside:loadImage('assets/outside/mansion_outside.png'),
    character:{
      front:loadImage('assets/character/character_front.png',CROP.front),
      walkingLeft:loadImage('assets/character/character_left.png',CROP.left),
      walkingRight:loadImage('assets/character/character_right.png',CROP.right),
      back:loadImage('assets/character/character_back.png',CROP.back),
      wave:loadImage('assets/character/character_waving.png',CROP.waving)
    }
    ,tracks:[1,2,3,4,5].map(n=>loadImage(`assets/tracks/track_level${n}.png`))
  };
}
