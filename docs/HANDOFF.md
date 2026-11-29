# Game Handoff — Game ideas from the steering behavior sketches

This file maps the project's numbered sketches to game ideas, explains the tools each one already demonstrates, and gives a practical recommendation about neural networks. It is a planning handoff: most entries below are proposed game directions, not claims that a finished game already exists.

## Project tools

- **JavaScript ES6 + p5.js**: canvas drawing, animation loop (`setup()` / `draw()`), input, UI controls, and sound.
- **Craig Reynolds steering behaviors**: forces such as Seek, Flee, Arrival, Pursuit, Evasion, Wander, obstacle avoidance, path following, and flocking.
- **Vehicle model**: position, velocity, acceleration, `maxSpeed`, and `maxForce`; objects move through steering forces and update steps.
- **TensorFlow.js**: neural network predictions for the car projects (9 and 9b).
- **Genetic algorithms**: score a population, select better agents, copy/mutate their DNA or network weights, then run another generation.
- **Rays / sensors and checkpoints**: detect track boundaries and measure progress for autonomous racing.
- **HTML/CSS and p5 DOM controls**: menus, sliders, HUDs, debug switches, and game presentation.
- **Optional art/audio assets**: sprites, backgrounds, sound effects, and music can give a game its own theme; these do not replace steering movement.

## Game map: sketches 1–10

| # | Existing tool / sketch | Game idea | Neurons? |
| --- | --- | --- | --- |
| **1 — Seek** | Vehicles steer toward a target; the current sketch includes mouse interaction, multiple vehicles, target scenarios, and effects. | **Catch the moving stars**: guide a cute character or a group of helpers to collect targets before they escape. Add waves, a timer, and a score. | **No.** Seek is predictable and easy to tune. Use ordinary steering for player movement and target behavior. |
| **2 — Pursue / Evade** | Predictive chasing and fleeing; the full sketch also has planes, missiles, flares, impacts, and a battle scenario. | **Miffy-style sky defender**: move Miffy around the screen, dodge pursuing enemies, protect friends, and fire limited-use carrot-shaped or star-shaped projectiles at incoming targets. Another mode can have an AI enemy chase the player. | **No for the first version.** Pursuit/Evasion makes enemies feel smart without training. A neural net is optional only for enemies that learn from play. |
| **3 — Arrival** | Smooth braking at a target; the richer sketch already has a snake, food, levels, animated text, and enemy cockroaches/missiles. | **Snake snack adventure**: steer the snake toward food, grow before the timer ends, and avoid enemies and their projectiles. This is the closest existing base for a small arcade game. | **No.** Arrival makes movement smooth and controllable. Use simple rules for enemy decisions. |
| **4 — Wander** | Smooth random exploration with tunable wander parameters and debug view. | **Firefly garden / pet explorer**: explore a garden, collect glowing items, and discover areas while gentle autonomous creatures wander around. Could also be a screensaver-like exploration challenge. | **No.** Wander is specifically useful for organic-looking motion without learning. |
| **5 — Path Following** | `5-1` demonstrates scalar projection; `5-2` follows a simple path; `5-3` combines complex paths, snakes, and separation. | **Delivery route challenge**: guide a courier along a winding route, avoid traffic, and deliver items before time runs out. `5-3` can become a multi-snake convoy or train puzzle. | **Usually no.** Path following is a direct, reliable way to stay on a route. A neural net is unnecessary unless the goal is to learn to navigate varied routes. |
| **6 — Obstacle Avoidance** | Vehicles steer around obstacles, with room to place obstacles and add vehicles. | **Maze escape / obstacle course**: reach the exit while avoiding moving hazards; later add timed gates, collectibles, or a chase mode. | **No.** Avoidance plus Seek or Path Following is simpler to understand and balance. |
| **7 — Boids** | Group movement using alignment, cohesion, separation, boundaries, and obstacles; the current scene also has a predator and fish-like flock. | **Rescue the flock**: shepherd a group of small animals to a safe zone while a predator chases them; or play as the predator and catch flock members. | **No.** The group rules already create lifelike movement. Add a neural net only for a learned shepherd or predator strategy. |
| **8 — Evolutionary Steering** | Agents seek food, avoid poison, and reproduce with mutated steering genes. | **Tiny ecosystem / creature survival**: manage food and poison, watch generations adapt, and complete survival challenges. Could add player-placed resources as a strategy layer. | **Not required.** Evolution already comes from genes and fitness; neural networks would add complexity without being needed for the current behavior. |
| **9 — Genetic car racing** | One version evolves cars on a generated track using rays, a neural network, fitness, and mutation. The 9b version uses tile tracks, sensors, checkpoints, and a neural network. | **Autonomous racing league**: watch a population learn to complete tracks, compare generations, inspect cars, and unlock harder circuits. The current projects already serve as prototypes for this idea. | **Yes, for the autonomous drivers.** The network maps sensor readings to driving decisions; genetic selection and mutation improve them. For a human-controlled race mode, use keyboard steering instead. |
| **10 — Genetic missiles / rockets** | A population of rockets follows evolved DNA to reach a target while avoiding obstacles. | **Rocket rescue / target run**: evolve rockets to reach a beacon through barriers; add multiple levels, moving targets, medals, and a replay of the best route. | **No neural network in the current approach.** The rocket DNA is a sequence of forces evolved by selection and mutation. A neural net could be a separate experiment, but is not needed for this game. |

## Recommended games to build

### 1. Miffy-style shooting and dodging game

Use **2-PursueEvade** as the main starting point. It already contains chasers, target evasion, missiles, flares, battle planes, explosions, sound, and scenario controls. A themed version could use a player-controlled Miffy, friendly characters to protect, cute pursuers, and gentle non-realistic projectiles. Keep player input direct; use Pursuit and Evasion for the enemies and targets. The player should dodge and shoot, while AI movement remains readable and fair.

### 2. Snake collection game

Use **3-Arrival** as the base. It already has food collection, a growing snake, level goals, a timer, enemies, and missiles. Prioritize clear controls, collision feedback, and short levels before adding more visual effects.

### 3. Autonomous racing game

Use **9 or 9b** when the central attraction is watching cars learn. Keep sensors and generation history visible as optional learning/debug information. For a conventional race where the player controls the car, disable the network and use keyboard input with obstacle avoidance or path following for rival cars.

## Choosing between steering and neurons

- Use **steering behaviors without a neural network** for movement that should be understandable, adjustable, and responsive to the player: chasing, fleeing, arriving, wandering, avoiding obstacles, following a path, and flocking.
- Use **a neural network with genetic evolution** when the game is about agents learning from repeated attempts, especially autonomous driving from sensor input.
- Neural networks are not automatically better game AI. They can be difficult to balance and explain; rule-based steering is the better default for a first playable version.
- A useful hybrid is **direct player control + steering-driven enemies**. This fits the Miffy-style action game particularly well.

## Project conventions for implementation

Before coding, read [ARCHITECTURE.md](./ARCHITECTURE.md), [P5JS_BEST_PRACTICES.md](./P5JS_BEST_PRACTICES.md), and [HANDOFF.md](./HANDOFF.md). Keep one class per file, make animated gameplay objects extend `Vehicle`, return bounded steering forces from behavior methods, and move them through `applyBehaviors()` → `applyForce()` → `update()`. Keep `show()` state inside `push()` / `pop()` and cache DOM controls outside `draw()`.

When a sketch or class changes significantly, update [README.md](./README.md) and add a note to [HANDOFF.md](./HANDOFF.md).

## 2026-11-26 — Première boucle Haunted Mansion GP

Le fichier `packages/Haunted Mansion GP – Front Yard.html` contient maintenant une vertical slice jouable : le personnage se déplace devant la mansion, entre par la porte, ouvre un grimoire, choisit Race Cars, un avatar, une voiture et un circuit, puis lance une course contre trois rivaux. Les cinq images de circuits et les quatre images de voitures sont chargées depuis `packages/`. Les deux autres entrées du grimoire sont des emplacements réservés aux chambres 2 et 3.

Les prochaines étapes recommandées sont de remplacer les avatars temporaires par les créatures finales, convertir le grimoire TIFF en PNG pour un chargement navigateur fiable, puis affiner la physique de course, les collisions avec le tracé et le déverrouillage des niveaux.
