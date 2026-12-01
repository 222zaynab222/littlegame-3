// Story texts shown in the game itself (the comic pages are in story/comics.js).

// the order of the four friends inside the hallway, right after the door slammed
export const ORDER = ['zawardo', 'manal', 'zay', 'moo'];

// inside, right after the door slams (before choosing who you are)
export const SLAM_LINES = [
  'Zawardo: "…It\'s just the wind. Totally the wind."',
  'Something in the dark is watching. It wants to know…',
];
// after the lights come back, only the chosen friend is left
export const ALONE_LINES = name => [
  'The front door is locked. The house will not let you leave.',
  `Find them, ${name}. Maybe the grimoire on the lectern knows something…`,
];
export const LOCKED_LINES = ['The door will not open.', 'Something on the other side is holding it shut. Not until you find your friends.'];
