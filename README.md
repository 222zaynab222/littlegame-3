# Haunted Mansion — #1: The Dare

*A pixel-art horror adventure about four friends, one dare, and a house that does not let you go.*

**▶ Play online: https://222zaynab222.github.io/littlegame-3/**

---

## The story

### The dare
**Zay, Moo, Zawardo and Manal** are a group of friends. One Friday night, on a dare, they decide to venture into the haunted house at the end of a road nobody takes: the old Ashgrave mansion.

They arrive together in a little red convertible and park in front of the driveway. The house is dark except for a few windows that glow as if someone were still living inside. Standing at the start of the driveway, the four friends look up at it and have a short talk before going in:
- Manal wonders if this is really the house nobody ever comes back from.
- Zawardo laughs it off: ghosts aren't real, ten minutes inside, one photo on the stairs, and they leave.
- Moo has heard that a witch, a vampire *and* Frankenstein live in there.
- Zay waves hello to the house.

Then, one by one, they step inside…

### The door slams shut
…and the front door **slams shut behind them**. It won't open again. The house will not let them out **until they finish its games**.

Then the lights go out. There is a scream in the dark. When the lights come back, **only one of the friends is left**, the one you choose to play. The three others have **disappeared**.

**Your mission: find them.**

### The masters of the house
The mansion is controlled by **three monsters with a strong lineage**:

- **The Witch**, who rides her broom with her snowy owl. Her bedroom is full of glowing potions, herbs and a crystal ball where you might catch a glimpse of one of your friends.
- **The Vampire**, who sleeps in a coffin lined with red velvet, has no reflection in her own mirror, and keeps a glass of something red that is definitely not wine.
- **Frankenstein**, whose laboratory crackles with lightning. Something breathes under the sheet on his operating table, and a little tea party of dolls waits in the corner with one empty chair.

### The games and the grimoire
On a lectern in the entrance hallway lies a **grimoire**: a book of games. **Each monster has its own games**, designed for them.

Every time you complete one of a monster's games, you have a **monologue with the creature**, which gives you **a key**. And each time you are done with a character, you receive **a torn page of the grimoire**, which **adds itself to the book automatically** the moment you receive it.

You have to **complete the five games** to unlock the **full potential of the grimoire**. Expect **plot twists** along the way: nothing in this house is quite what it seems.

While you explore the house (the hallway, the grand staircase, the kitchen, the upstairs corridor and the three monsters' bedrooms), you can also find **boosts**, one kind against each monster:
- **garlic** against the Vampire;
- **water** against the Witch;
- **fire** against Frankenstein.

You will need them.

### The final chase
Once you have collected **all the missing pages of the grimoire**, one last game opens: the way to your friends. It is a **chase**. All three monsters come after you at once, and you have to run through the house to escape them.

There are **four endings**:

- **The escape.** You manage to escape. You find your friends in the **attic**, quickly **save them**, and the four of you get out of the house together.
- **Caught by the Vampire.** You become **her blood bank**. She hangs you up to a **blood extraction machine** and you are slowly **drained of your blood**.
- **Caught by the Witch.** She makes you **drink a potion** that turns you into a **human bat**, then **throws you into her cauldron**: you are the missing ingredient of her potion recipe.
- **Caught by Frankenstein.** He makes you **his human puppet**. He **experiments on you** and turns you into a **human doll**. Now you sit on his lap, impassive and perfectly still, drinking **fake tea** at his **fake doll-house tea table** with the other dolls.

The beginning and the endings of the story are told like a **comic book**: panels that appear one by one, speech balloons, captions and big sound effects.

---

## The four friends
At the start, you choose who you are. Only that friend will still be there when the lights come back.

| | |
|---|---|
| **Zay** | Organised the whole trip. Brave, curious, always the first to say yes to a dare. |
| **Moo** | Bunny ears, sunshine hoodie and the loudest scream of the group. Scared of everything… but never stays behind. |
| **Zawardo** | The skeptic. Keeps saying "ghosts aren't real"… usually while hiding behind someone. |
| **Manal** | Calm, cool and sharp-eyed. If something is hidden in this house, Manal will find it. |

---

## How to play

**Play online:** https://222zaynab222.github.io/littlegame-3/ (hosted with GitHub Pages).

**Or start it on your computer:** in the project folder, run

```
python3 serve.py
```

and open **http://localhost:8000** (it opens by itself). After changing the code, reload with Cmd+Shift+R.

**Controls**
| | |
|---|---|
| Walk | Arrows, WASD or ZQSD |
| Interact (doors, objects, the grimoire) | E, or click |
| Next panel / next line | Click, E or Enter |
| Back | Esc |
| Sound on/off | M |
| In the mini-games | Enter to start · P pause · R restart · G debug view |
| In the final chase | ← → run · ↑ / Space jump · 1 garlic · 2 water · 3 fire |
| In Race Cars | choose on the car screen: **Mouse** (easy: your car follows the cursor) or **Keyboard** (precise: arrows / WASD) |

In the grimoire's **Settings** you can turn the sound off and choose how scary the house is: **Jumpscares On / Soft / Off**.

---

## What is in the game today

- **The comic intro**: the arrival in the red convertible, the dare, the door slamming shut.
- **"Who are you?"**: choose your friend. Then the lights go out and the others vanish.
- **The house to explore**:
  - the hallway with the grimoire, the grand staircase and the kitchen;
  - animated stairs up to the corridor of the **Witch's**, the **Vampire's** and **Frankenstein's** bedrooms;
  - objects to examine, boosts to find, jumpscares.
- **The grimoire's five games**: Bat Belfry, Lantern Maze, Will-o'-Wisp Jar, The Hungry Attic, Graveyard Shepherd. The grimoire marks each game you win (✓) and counts them (x/5).
- **The Final Chase**: **locked until you have won all five games**. A side-scrolling run to the attic with the three monsters on your heels, each chasing you in its own way. It leads to one of the **four comic endings**.
- **Bonus game, Race Cars**: not part of the story, just for fun. Pick one of four cars (Silver Ghost, Pumpkin Rush, Bubblegum Boo, Cherry Bow) and race rivals that taught themselves to drive on five tracks: **win a level to unlock the next one**. Drive with the mouse (easy) or the keyboard (precise); the race ends when you or all the other cars have done 3 laps.
- **Sounds and music**: a music box for the comic, a creaking ambience for the house, and effects for every door, scare and game.

**Still to come**:
- the monsters' monologues, keys and torn pages after each game;
- the plot twists;
- saving your progress.

---

## For developers

Plain JavaScript (ES modules) on a 640×360 canvas, no framework. Everything that moves is a `Vehicle` driven by Craig Reynolds' *steering behaviors* (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/P5JS_BEST_PRACTICES.md](docs/P5JS_BEST_PRACTICES.md)). The development history is in [docs/HANDOFF.md](docs/HANDOFF.md).

```
index.html                 entry point: styles + src/main.js
serve.py                   local server (no cache, parallel requests)
styles/                    page, theme, hallway overlays, grimoire, story menu, comic pages
src/
  main.js                  game loop, screens, keyboard / mouse
  core/                    assets loading, sounds (sound.js), shared overlays
  character/               the friends: movement, poses, perspective, list of the four friends
  scenes/                  outside and the entrance hallway
  house/                   rooms to explore (staircase, kitchen, upstairs, the three bedrooms),
                           boosts, jumpscares
  story/                   story state, comic book player and pages (intro + 4 endings),
                           "Who are you?" menu, story captions
  grimoire/                the grimoire book, its list of games, its settings
  engine/                  Vehicle + steering behaviors, mini-game base, spatial grid, neural network
  games/                   race (Race Cars + the Garage), belfry, maze, wisps, attic, graveyard,
                           chase (The Final Chase)
  ui/                      small drawing helpers and the Race Cars menus
assets/
  character/               game/ the four friends' poses, png/ the three monsters,
                           expressions/ the comic faces
  outside/ tracks/ story/  the mansion, the race tracks, the comic's car
  cars/                    the four Race Cars (side view, car choice screen)
  sounds/                  generated sound effects, and new/ the music and sounds you chose
tools/
  make_sounds.py           generates every sound:  python3 tools/make_sounds.py
  prepare_expression.py    turns a character picture into a clean transparent PNG
docs/                      architecture, p5.js best practices, development history
```
