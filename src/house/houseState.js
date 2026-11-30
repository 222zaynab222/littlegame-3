// What the player has discovered in the house, and how scary the house is allowed to be.
// (Not saved: a new visit starts a new story.)

export const house = {
  scares: 'on',          // 'on' | 'soft' | 'off'  (grimoire → Settings → Jumpscares)
  pages: new Set(),      // torn grimoire pages found in the rooms
  lastScare: -1e9,       // time (s) of the last jumpscare, so they never come back to back
};

export const SCARE_COOLDOWN = 60;   // seconds between two random jumpscares

// The torn pages: together they tell the story of the mansion.
export const PAGES = {
  clock:    {n: 'I',   text: '"Lord Ashgrave built this house in 1888, so that no guest would ever want to leave. None of them did."'},
  table:    {n: 'II',  text: '"Lady Ashgrave cooked every night for the thing in the attic. It was never full."'},
  coat:     {n: 'III', text: '"At 11:58 every clock in the house stops, and the portraits change their minds."'},
  cauldron: {n: 'IV',  text: '"Her last recipe was a book that feeds on games. Whoever reads it becomes part of the house."'},
};
export const PAGE_COUNT = Object.keys(PAGES).length;

export function nowSeconds(){ return performance.now() / 1000; }
