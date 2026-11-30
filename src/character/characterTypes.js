// The playable characters, chosen in the grimoire (tab "Characters"). The game always starts with Zay.
//
// crop = visible area of each picture (measured in advance: browsers don't let the game read
// pixels when it is opened as a file). normalize = every pose is drawn at the same visible height
// (needed when the poses of a character were drawn at different scales).
export const CHARACTERS = [
  {
    id: 'zay', name: 'Zay', file: 'character', normalize: false,
    desc: 'The lady of the house. Knows every creaky floorboard of the mansion.',
    traits: {Style: 'Cosy', Fear: 1, Likes: 'Haunted games'},
    color: '#c27a8a',
    crop: {
      front: {x: 9, y: 45, w: 154, h: 333}, back: {x: 10, y: 9, w: 156, h: 372}, left: {x: 14, y: 10, w: 149, h: 372},
      right: {x: 13, y: 10, w: 150, h: 371}, waving: {x: 5, y: 43, w: 148, h: 322},
    },
  },
  {
    id: 'vampire', name: 'The Vampire', file: 'vampire', normalize: true,
    desc: 'Red eyes, sharp fangs and patent-leather boots. Never seen in a mirror.',
    traits: {Style: 'Gothic', Fear: 4, Likes: 'Night walks'},
    color: '#b02030',
    crop: {
      front: {x: 38, y: 103, w: 254, h: 623}, back: {x: 164, y: 24, w: 170, h: 463}, left: {x: 135, y: 44, w: 199, h: 445},
      right: {x: 166, y: 44, w: 199, h: 445}, waving: {x: 158, y: 62, w: 180, h: 425},
    },
  },
  {
    id: 'witch', name: 'The Witch', file: 'witch', normalize: true,
    desc: 'Rides her broom everywhere, with her snowy owl as co-pilot.',
    traits: {Style: 'Enchanted', Fear: 3, Likes: 'Potions'},
    color: '#3a7a4a',
    crop: {
      front: {x: 22, y: 27, w: 446, h: 436}, back: {x: 98, y: 56, w: 304, h: 366}, left: {x: 139, y: 39, w: 254, h: 402},
      right: {x: 145, y: 41, w: 236, h: 410}, waving: {x: 22, y: 27, w: 446, h: 436},
    },
  },
];

export const characterById = id => CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
