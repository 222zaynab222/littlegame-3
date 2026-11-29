// Entries of the grimoire. `playable: true` games start when "Enter the game" is pressed;
// the others are the placeholders from the hallway prototype and show "locked".
export const GAMES = [
  { id:"race", playable:true, name:"Race Cars", desc:"Three ghostly rivals, five cursed tracks. Win a race to unlock the next one.", fear:2, players:"1", time:"3 min", color:"#d95a50" },
  { name:"Whispering Cellar", desc:"Follow the whispers down the stairs. Find the key before the candle burns out.", fear:4, players:"1",   time:"5 min", color:"#6a8a5a" },
  { name:"Doll Parlour",      desc:"The dolls only move when you look away. Keep them all in sight.",                fear:5, players:"1",   time:"3 min", color:"#c27a8a" },
  { name:"Midnight Séance",   desc:"Answer the spirit's riddles. Three wrong answers and it stays.",                 fear:3, players:"1-2", time:"6 min", color:"#7a7ad0" },
  { name:"Hall of Mirrors",   desc:"One reflection is not yours. Find it.",                                          fear:3, players:"1",   time:"4 min", color:"#8ab0c0" },
  { name:"The Hungry Attic",  desc:"Feed the thing in the attic the right ingredients — or become one.",             fear:4, players:"1",   time:"5 min", color:"#c0904a" },
  { name:"Lantern Maze",      desc:"Your light shrinks with every step. Reach the exit in the dark.",                fear:2, players:"1",   time:"4 min", color:"#d0b050" },
  { name:"Graveyard Memory",  desc:"Match the tombstones before the fog rolls back in.",                             fear:1, players:"1",   time:"3 min", color:"#9aa0a8" },
  { name:"Ouija Typing",      desc:"Spell the spirit's words faster than it can.",                                   fear:2, players:"1",   time:"2 min", color:"#b05050" },
];
