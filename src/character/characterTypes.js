// The four friends of the story. One of them is chosen when they enter the house (story/characterSelect.js);
// the game always starts with the four of them arriving together.
//
// Pictures: assets/character/game/<file>_<pose>.png (lightweight copies of assets/character/png/).
// crop = visible area of each picture, measured in advance (browsers don't let the game read pixels
// when it is opened as a file). normalize = every pose is drawn at the same visible height
// (needed when the poses of a character were drawn at different scales).
export const CHARACTERS = [
  {
    id: 'zay', name: 'Zay', file: 'character', normalize: true, color: '#c27a8a',
    desc: 'Organised the whole trip. Brave, curious, always the first to say yes to a dare.',
    traits: {Courage: 4, Style: 'Brown jacket', Weakness: 'Too curious'},
    crop: {
      front: {x: 9, y: 45, w: 154, h: 333}, back: {x: 10, y: 9, w: 156, h: 372}, left: {x: 14, y: 10, w: 149, h: 372},
      right: {x: 13, y: 10, w: 150, h: 371}, waving: {x: 5, y: 43, w: 148, h: 322},
    },
  },
  {
    id: 'moo', name: 'Moo', file: 'moo', normalize: true, color: '#f0c040',
    desc: 'Bunny ears, sunshine hoodie and the loudest scream of the group. Scared of everything… but never stays behind.',
    traits: {Courage: 2, Style: 'Bunny ears', Weakness: 'Screams first'},
    crop: {
      front: {x: 10, y: 60, w: 320, h: 664}, back: {x: 162, y: 61, w: 174, h: 411}, left: {x: 138, y: 7, w: 239, h: 691},
      right: {x: 35, y: 50, w: 102, h: 297}, waving: {x: 18, y: 51, w: 133, h: 295},
    },
  },
  {
    id: 'zawardo', name: 'Zawardo', file: 'zawardo', normalize: true, color: '#6a4ab0',
    desc: 'The skeptic. Keeps saying "ghosts aren\'t real"… usually while hiding behind someone.',
    traits: {Courage: 3, Style: 'Purple hoodie', Weakness: 'Won\'t admit fear'},
    crop: {
      front: {x: 47, y: 47, w: 248, h: 691}, back: {x: 66, y: 57, w: 213, h: 573}, left: {x: 47, y: 118, w: 235, h: 457},
      right: {x: 56, y: 117, w: 238, h: 464}, waving: {x: 95, y: 252, w: 180, h: 363},
    },
  },
  {
    id: 'manal', name: 'Manal', file: 'manal', normalize: true, color: '#d8a050',
    desc: 'Calm, cool and sharp-eyed. If something is hidden in this house, Manal will find it.',
    traits: {Courage: 4, Style: 'Gold chains', Weakness: 'Trusts too fast'},
    crop: {
      front: {x: 125, y: 439, w: 1104, h: 2514}, back: {x: 39, y: 106, w: 266, h: 630}, left: {x: 22, y: 105, w: 297, h: 572},
      right: {x: 34, y: 106, w: 278, h: 569}, waving: {x: 5, y: 110, w: 305, h: 625},
    },
  },
];

export const characterById = id => CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
export const portraitPath = type => `assets/character/game/${type.file}_front.png`;
