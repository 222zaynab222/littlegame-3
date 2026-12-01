// Where we are in the story. (Not saved yet.)
export const story = {
  chapter: 'prologue',   // 'prologue' (arrival, dare, choice) → 'search' (find your friends)
  player: null,          // id of the friend you chose (see character/characterTypes.js)
  locked: false,         // the front door won't open once the house has taken your friends
};
