import {house} from '../house/houseState.js';

// Entries of the grimoire. `playable: true` games start when "Enter the game" is pressed
// (the id is the key of the game in src/main.js); the others are placeholders and show "locked".
// The five story games are open from the start; `final` (The Final Chase) opens only once all
// five are won; `bonus` (Race Cars) is an extra game outside the story.
export const GAMES = [
  { id:"belfry",    playable:true, name:"Bat Belfry",         desc:"A hundred and forty bats guard five keys in the bell tower. Steal them all before midnight.", fear:3, players:"1", time:"60 s",  color:"#e0b060" },
  { id:"maze",      playable:true, name:"Lantern Maze",       desc:"Your light shrinks with every step. Reach the exit in the dark.",                            fear:4, players:"1", time:"3 min", color:"#d0b050" },
  { id:"wisps",     playable:true, name:"Will-o'-Wisp Jar",   desc:"Catch the wisps of the garden in your jar. The blue ones are shy, the gold ones rare.",     fear:1, players:"1", time:"60 s",  color:"#9ae0b0" },
  { id:"attic",     playable:true, name:"The Hungry Attic",   desc:"Feed the thing in the attic the right ingredients — or become one.",                         fear:4, players:"1", time:"3 min", color:"#c0904a" },
  { id:"graveyard", playable:true, name:"Graveyard Shepherd", desc:"Lead the lost souls into the crypt while the reaper hunts the stragglers.",                  fear:3, players:"1", time:"2 min", color:"#a8c8e0" },
  { id:"chase",     playable:true, final:true, name:"The Final Chase",    desc:"Run to the attic with the Witch, the Vampire and Frankenstein on your heels. Your boosts are your only weapons.", fear:5, players:"1", time:"2 min", color:"#c0303a" },
  { id:"race", playable:true, name:"Race Cars", bonus:true, desc:"Bonus game, just for fun: three ghostly rivals, five cursed tracks. Win a level to unlock the next one.", fear:2, players:"1", time:"3 min", color:"#d95a50" },
  { name:"Whispering Cellar", desc:"Follow the whispers down the stairs. Find the key before the candle burns out.", fear:4, players:"1",   time:"5 min", color:"#6a8a5a" },
  { name:"Doll Parlour",      desc:"The dolls only move when you look away. Keep them all in sight.",                fear:5, players:"1",   time:"3 min", color:"#c27a8a" },
  { name:"Midnight Séance",   desc:"Answer the spirit's riddles. Three wrong answers and it stays.",                 fear:3, players:"1-2", time:"6 min", color:"#7a7ad0" },
  { name:"Hall of Mirrors",   desc:"One reflection is not yours. Find it.",                                          fear:3, players:"1",   time:"4 min", color:"#8ab0c0" },
  { name:"Ouija Typing",      desc:"Spell the spirit's words faster than it can.",                                   fear:2, players:"1",   time:"2 min", color:"#b05050" },
];

// the five story games you must win to unlock the final chase
export const STORY_GAMES = GAMES.filter(g => g.playable && !g.final && !g.bonus).map(g => g.id);
export const gamesWon = () => STORY_GAMES.filter(id => house.won.has(id)).length;
export const finalUnlocked = () => gamesWon() === STORY_GAMES.length;
// why a game can't be played right now (null = it can)
export function lockReason(game){
  if (!game.playable) return 'still locked…';
  if (game.final && !finalUnlocked()) return `win all ${STORY_GAMES.length} games to unlock it (${gamesWon()}/${STORY_GAMES.length})`;
  return null;
}
