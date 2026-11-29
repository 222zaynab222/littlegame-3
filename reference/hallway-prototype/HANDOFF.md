# HANDOFF — Hallway scene + Grimoire menu

> **For the AI assistant in VS Code:** this folder holds a finished, working scene for the
> horror-house game **littlegame**. Your job is to **integrate it into the existing project**
> without losing any of its look or behaviour (candle lighting, darkness, portrait eyes,
> grimoire UI, sounds). Read this whole file before changing anything.

---

## 1. What this scene is

The player has just walked through the front door of the haunted house (the outside scene
already exists in the project). This is the **entrance hallway**:

- Side-view pixel-art corridor drawn in code on a canvas: wallpaper, wainscot, wooden floor,
  red runner rug, the **red front door** (same door as the outside house), gothic window with
  the moon and pine trees, two portraits, three wall candles.
- The character walks left/right. In the middle stands a **lectern with a glowing purple
  grimoire**.
- Near the lectern a prompt shows **"E — Read the grimoire"**. Pressing E makes the character
  turn her back (reading pose) and opens the **grimoire**: a closed cover first, then an open
  book. The left page lists the mini-games and the right page shows the chosen game's details
  and an **Enter the game** button.
- Near the door a prompt shows **"E — Go back outside"**.

## 2. Files

```
hallway.html                  markup (canvas + prompt + grimoire overlay)
hallway.css                   all styles (prompt, toast, grimoire book UI)
hallway.js                    everything else: drawing, lighting, player, input, book logic, sound
assets/character/front.png    idle, facing camera            (1:1 pixel art, transparent)
assets/character/back.png     facing away, used while reading the grimoire
assets/character/left.png     walking left
assets/character/right.png    walking right
assets/character/wave.png     waving (plays on arrival and after ~10 s idle)
```

Character sprites are **1 art-pixel = 1 canvas pixel** (about 45–53 × 97–114 px). They were
reduced from the original high-res character PNGs so they match the scene's pixel size.
If the project already has its own 1:1 versions of the character, use those instead and keep
the same file names, or update `SPRITES` in `hallway.js`.

## 3. Key numbers (keep these consistent)

| Thing | Value | Where in `hallway.js` |
|---|---|---|
| Internal resolution | **640 × 360** | `W`, `H` |
| Scaling | integer (2× at 1280×720, 3× at 1920×1080), `image-rendering: pixelated` | `fit()` |
| Feet line (floor) | y = **326** | `FLOOR_Y` |
| Walk speed | 96 px/s, x clamped 30–610 | `update()` |
| Lectern / grimoire | x = **336**, book y ≈ 206 | `LECTERN_X`, `BOOK_Y` |
| Interaction radius | ±40 px from lectern, door when x < 112 | `near()` |
| Candles | x = 120, 268, 484 | `SCONCES` |

**Pixel density must match the outside scene.** If the outside scene renders at a different
internal resolution, do NOT stretch this canvas non-uniformly. Either:
- render the outside scene at 640×360 as well, or
- change the outside scene to use the same scale for the character (1 art-pixel = 1 canvas pixel).

The character must look the **same size and sharpness** in both scenes.

## 4. How it is drawn (render order each frame)

1. `bg` — offscreen canvas with the static room, built **once** by `buildBackground()`.
   Textures use a seeded random (`mulberry(1337)`), so the room looks identical every load.
2. Dynamic props: portrait eyes (they follow the player and turn red), floating grimoire,
   dust particles.
3. Player sprite + small pixel shadow (`drawPlayer()`).
4. **Darkness layer** (`dark` canvas): filled `rgba(7,4,13,0.8)`, then light holes are cut with
   `destination-out` radial gradients from `getLights()`.
5. **Coloured glows** with `globalCompositeOperation = "lighter"`: warm orange for candles,
   pulsing purple for the grimoire, faint blue for the moonlit window.
6. Candle **flames** and grimoire **magic motes**, drawn last so they stay bright.

### Adding a light
Push an entry in `getLights()`: `{x, y, r, a}` (position, radius in px, strength 0–1), and
optionally a matching `glow(x, y, radius, "rgba(r,g,b,alpha)")` call in `render()` for colour.

### Spooky events
`spook` in `hallway.js`: every 15–35 s the candles dim, the portrait eyes glow red and a creak
plays. Adjust the timing with `spook.next`.

## 5. Character states

`player.state`: `idle` (front.png) · walking (left/right.png, bobs 1 px) · `wave` · `back`.
- She waves 3.2 s after the scene starts and again after 10 s idle.
- On E at the lectern she switches to `back` and the grimoire opens 420 ms later.
- Closing the book returns her to `idle`.

There is only **one** walking frame per direction. If more frames are added later, alternate
them in `drawPlayer()` using `player.walkT`.

## 6. Grimoire (DOM overlay over the canvas)

- Data comes from the `GAMES` array at the top of `hallway.js`:
  `{ name, desc, fear (1–5), players, time, color, url, image? }`.
  The 8 entries are **placeholders**. Replace them with the real mini-games.
  Without `image`, a small symmetric pixel creature is generated from the name and `color`.
- 6 games per page, page numbers in Roman numerals, flip animation + paper sound.
- Controls: ↑/↓ or W/S choose · ←/→ or A/D turn page · Enter play · Esc or E close.
  Mouse hover/click works too, and double-click plays.
- `mode` is `"walk" | "busy" | "cover" | "book"`. While not `"walk"`, the player can't move.

## 7. Hooks to wire up (`HOOKS` in `hallway.js`)

```js
HOOKS.startGame(game)  // called when "Enter the game" is pressed. Default: goes to game.url
HOOKS.exitHouse()      // called on E at the front door. Should switch back to the outside scene
```

## 8. Integration steps (do these in order)

1. **Look at the existing project first.** Find how the outside scene is built: its canvas size,
   game loop, input handling, how the character is drawn and how scenes switch
   (separate HTML pages, or one page with a scene manager).
2. **Pick the matching approach.**
   - *Separate pages:* put this folder in the project, make the outside scene's door go to
     `hallway.html`, and make `HOOKS.exitHouse()` go back to the outside page.
   - *One page with a scene manager:* turn `hallway.js` into a scene object with
     `enter()`, `update(dt)`, `render(ctx)` and `exit()`. Keep `buildBackground()`, `render()`,
     `getLights()`, `drawPlayer()` and the grimoire functions unchanged. Move the
     `keydown`/`keyup` listeners into the project's input system, put the grimoire HTML into the
     main page, and remove the scene's own `requestAnimationFrame` so the project's loop drives it.
3. **Share the character.** If the outside scene has its own player object/sprites, reuse them
   but keep the drawing rule: bottom-centre anchor at `FLOOR_Y`, 1:1 pixels,
   `imageSmoothingEnabled = false`.
4. **Keep the lighting.** Don't remove the darkness layer or the "lighter" glows. If the project
   has a global post-processing or lighting step, run this scene's lighting before it.
5. **Font.** `--font` in `hallway.css` falls back to Courier New. If the project uses a pixel font,
   put its name first in `--font` (and load it with `@font-face`).
6. **Sound.** Generated with Web Audio (low drone, page flip, thud, creak). It starts on the first
   key press, and M toggles it. If the project has its own audio manager, route `audio.*` through it.
7. **Test:** walk both ways, check that the eyes follow, open and close the book, turn pages,
   play a game, go back out the door, and resize the window (the scaling must stay crisp).

## 9. Don't

- Don't turn on image smoothing or scale the canvas by non-integer amounts above 1×.
- Don't redraw the background every frame (it's cached in `bg` for performance).
- Don't change the grimoire's look into a copy of another game's UI. It's an original design
  (purple leather, gold crescent-moon sigil).
