// What the player has found in the house, and how scary the house is allowed to be.
// (Not saved yet: a new visit starts a new story.)

export const house = {
  scares: 'on',          // 'on' | 'soft' | 'off'  (grimoire → Settings → Jumpscares)
  boosts: {garlic: 0, water: 0, fire: 0},   // collected in the rooms, used in the final chase
  taken: new Set(),      // ids of the spots whose boost was already taken
  won: new Set(),        // ids of the grimoire games already won (all five → the final chase opens)
  pages: new Set(),      // torn grimoire pages (given by the monsters after their games — story, later)
  lastScare: -1e9,       // time (s) of the last jumpscare, so they never come back to back
};

export const SCARE_COOLDOWN = 60;   // seconds between two random jumpscares

// The three boosts for the final chase: potions, one against each monster (icons: boostIcons.js).
export const BOOSTS = {
  garlic: {name: 'Garlic potion', against: 'the Vampire',  color: '#f2d64a', rgb: '242,214,74'},
  water:  {name: 'Water potion',  against: 'the Witch',    color: '#4a9cff', rgb: '74,156,255'},
  fire:   {name: 'Fire potion',   against: 'Frankenstein', color: '#ff7a1c', rgb: '255,122,28'},
};
export const BOOSTS_PER_KIND = 3;     // hidden in the rooms: 3 of each

export function nowSeconds(){ return performance.now() / 1000; }
