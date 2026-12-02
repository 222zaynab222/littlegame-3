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

When a sketch or class changes significantly, update [README.md](../README.md) and add a note to [HANDOFF.md](./HANDOFF.md).

## 2026-11-26 — Première boucle Haunted Mansion GP

Le fichier `index.html` contient maintenant une vertical slice jouable : le personnage se déplace devant la mansion, entre par la porte, ouvre un grimoire, choisit Race Cars, un avatar, une voiture et un circuit, puis lance une course contre trois rivaux. Les cinq images de circuits et les quatre images de voitures sont chargées depuis `packages/`. Le fichier HTML de `packages/` reste réservé à la communication. Les deux autres entrées du grimoire sont des emplacements réservés aux chambres 2 et 3.

Les prochaines étapes recommandées sont de remplacer les avatars temporaires par les créatures finales, convertir le grimoire TIFF en PNG pour un chargement navigateur fiable, puis affiner la physique de course, les collisions avec le tracé et le déverrouillage des niveaux.

La scène extérieure a été agrandie en plein écran dans `index.html` et enrichie d’animations d’ambiance : halo et pulsation de la lune, halo très discret sur les fenêtres déjà éclairées de l’image, vitre de la porte volontairement assombrie, chauves-souris en mouvement, fumée qui monte des deux cheminées et branches d’arbres animées au premier plan.

Le canvas conserve maintenant son ratio 16:9 avec des bords latéraux sombres quand l’écran est plus large, afin d’éviter de déformer la mansion.

La nouvelle spritesheet `packages/main_character_me.jpeg` contient déjà les vêtements et la coupe voulus. Elle est découpée au chargement pour utiliser Standing, Walking (Left), Walking (Right) et Back View ; son fond beige est rendu transparent et la vue choisie suit la direction du personnage.

Le code a été séparé en modules JavaScript : `src/main.js` (orchestration), `src/mansion.js` (extérieur), `src/character.js` (avatar), `src/race.js` (course), `src/ui.js` (interface) et `src/assets.js` (assets). Les poses du personnage sont maintenant des fichiers PNG indépendants : front, left, right et back (`character_front.png`, `character_left.png`, `character_right.png`, `character_back.png`). `index.html` est désormais uniquement la base HTML/CSS et le point d’entrée du module principal.

Le nouveau contenu de `packages/hallway.html` a été adapté dans `src/hallway.js`. Le parcours est maintenant extérieur → couloir intérieur → pupitre/grimoire ; Échap permet de revenir au couloir puis à l’extérieur.

## 2026-11-29 — Couloir fidèle au package + perspective du personnage

- `src/hallway.js` reprend maintenant fidèlement `packages/hallway/hallway.js` : décor généré avec la même graine (`src/hallwayRoom.js`, copie du code de dessin), lumières colorées, flammes, événements effrayants, yeux rouges, son Web Audio (`src/audio.js`, M pour couper) et le grimoire HTML violet (`src/grimoireBook.js`, liste dans `src/games.js`). L'ancien grimoire dessiné sur le canvas n'est plus utilisé.
- Mise à l'échelle entière du canvas (`fit()` dans `src/main.js`) comme dans le package, pour des pixels nets.
- Perspective : dehors, le personnage rapetisse en montant vers la porte (36 px sur la marche, 112 px au premier plan, `outsideHeight()` dans `src/mansion.js`) et doit passer par les marches. Dans le couloir, Z/S ou ↑/↓ font avancer/reculer sur le plancher, avec la même logique (`hallwayHeight()`).
- Les sprites 176×391 sont rognés puis réduits proprement et mis en cache (`src/spriteCache.js`). La pose `character_waving.png` est utilisée.
- Les transitions se font à l'appui d'une touche (plus de va-et-vient en maintenant E).
- Intro au démarrage (`INTRO` dans `src/mansion.js`) : trois bulles de dialogue tapées lettre par lettre à côté de Zay — « Hi! » (elle fait coucou), « Welcome to the haunted house! », « I'm Zay... have a haunted time. Boo! ». Seul le clic gauche passe à la bulle suivante (pas de minuterie, pas de clavier). Le personnage ne bouge pas pendant l’intro.
- Plus de coucou automatique : Zay ne fait coucou que lorsqu'une scène le demande (la bulle « Hi! »).
- Couloir : près du pupitre (±40 px), elle est ramenée sur la ligne du pupitre (`FLOOR_Y`) et ne peut pas avancer/reculer, donc elle a toujours la même taille devant le grimoire.

## 2026-11-29 — Rangement des fichiers

- Plus de code dans `packages/` (dossier supprimé). Images → `assets/` (character, outside, cars, tracks, grimoire). Prototypes d'origine → `reference/`. Docs → `docs/` (`AGENTS.md` reste à la racine).
- Code rangé par fonction dans `src/` : `core/`, `character/`, `scenes/` (outside, hallway, hallwayRoom, race), `grimoire/`, `ui/` (draw, menus). `MansionScene` s'appelle maintenant `OutsideScene` (`src/scenes/outside.js`).
- Styles découpés dans `styles/` (base, theme, hallway, grimoire). `index.html` ne contient plus que le canvas et les liens ; le HTML du grimoire et des overlays est créé par `src/grimoire/grimoireBook.js` et `src/core/overlays.js`.
- L'ancien grimoire dessiné sur canvas (`drawGrimoire`) a été supprimé.

## 2026-11-29 — Race Cars : voitures autonomes

- `src/engine/vehicle.js` (classe `Vehicle`, comportements purs seek/flee/arrive) et `src/engine/neuralNetwork.js` (MLP tanh, mutation, croisement) servent à tous les mini-jeux.
- `src/games/race/trackMap.js` lit chaque image de piste : asphalte / vibreurs / sable par couleur, ligne d'arrivée trouvée par les pixels du damier (axe principal), puis champ de progression calculé en parcourant l'asphalte depuis la ligne (Dijkstra pondéré pour rester au centre). Ce champ donne les tours, les positions, la fitness, et un flow field (direction de la piste).
- `Car extends Vehicle` : physique vue de dessus, 7 capteurs (rayons), 3 pilotes possibles (clavier, cerveau, autopilot flow field). Les voitures perdues sont replacées au centre de la piste (`centreNear`).
- Cerveau : entrées = 7 rayons + vitesse + écart avec la direction de la piste ; sorties = volant, accélérateur. Entraîné hors navigateur (même code, JavaScriptCore) sur les 5 pistes à la fois → `assets/brains/driver.json`. Le Garage (T sur l'écran des circuits) refait l'apprentissage en direct ; S enregistre le pilote dans le navigateur (prioritaire sur le fichier), X revient au pilote d'origine.
- Les images `assets/cars/*.png` sont des vues de côté sur papier quadrillé (et `car_4.png` est une capture d'un modèle de perles d'une autre personne) : la course utilise des voitures dessinées en code aux mêmes couleurs.
- À faire : rivaux plus ou moins agressifs selon l'avatar choisi, sons de moteur, mini-carte.

- Nettoyage : suppression de `reference/front-yard-note.html` et `reference/hallway-single-file.html` (anciennes copies). Ajout de `serve.py` (serveur local sans cache : les anciens fichiers JS restaient en cache dans le navigateur).
- L'écran « CHOISIS TON AVATAR » (IMP / SPECTRE / GOLEM / SORCIÈRE, reste du tout premier prototype) est supprimé : grimoire → voiture → circuit → course. Échap sur le choix de voiture rouvre le grimoire.
- Le jeu fonctionne aussi ouvert en `file://` (aperçu VS Code) : les navigateurs y bloquent la lecture des pixels et `fetch`. Donc les pistes sont précalculées dans `src/games/race/trackData.js` (`TrackMap.fromData`, même résultat au pixel près que `TrackMap.fromPixels`), le cerveau est dans `src/games/race/driverBrain.js` (150 générations), et les zones visibles des sprites de Zay sont notées dans `src/core/assets.js` (`CROP`). `assets/brains/` n'existe plus.

## 2026-11-29 — Les 5 mini-jeux du grimoire

Tous jouables depuis le grimoire (`src/grimoire/games.js`, `id` → instance dans `src/main.js`, écran `game`). Chaque entité est une sous-classe de `Vehicle` dans son propre fichier, avec des comportements purs combinés dans `applyBehaviors()`.

- **Moteur partagé** (`src/engine/`) :
  - `vehicle.js` : tout le catalogue de Reynolds utilisé (seek, flee, arrive, pursue, evade, wander, boundaries, avoid, separate, align, cohere) + `drawDebug()`. `velocityMag()` est une méthode, pas un getter, car `Car` a son propre `speed`.
  - `miniGame.js` : base commune, à pas fixe 1/60 (5 pas max par image). États intro → play ⇄ pause (P) → won / lost (Entrée = retour au grimoire, R = rejouer). G active/désactive `Vehicle.debug` (vecteurs, rayons, grille, FPS).
  - `spatialGrid.js` : grille uniforme pour les voisins (pas de O(n²)).
  - `player.js` : `Player`, contrôlé au clavier (flèches, WASD, ZQSD).
  - `floatingText.js` : score animé.
  - `sprites.js` / `darkness.js` : lueurs et obscurité pré-rendues hors écran.
  - `src/character/miniZay.js` : Zay en petit dans les jeux.
- **Bat Belfry** (`games/belfry/`) : 140 chauves-souris en boids sur la grille spatiale.
  - Elles fuient la lanterne, mais plongent sur Zay près de leur clé, et la poursuivent une fois la clé volée.
  - Espace : éclat de lanterne. Le but : 5 clés avant minuit (60 s).
- **Lantern Maze** (`games/maze/`) : un labyrinthe différent à chaque partie (backtracker + boucles), dessiné une seule fois.
  - Les fantômes suivent des flow fields BFS : patrouille vers une case au hasard, chasse si la lumière les touche (et s'ils sont en vue).
  - L'huile baisse à chaque pas ; il y a des fioles et 3 vies.
- **Will-o'-Wisp Jar** (`games/wisps/`) : feux follets en Wander + Evasion + Separation, avec des traînées en ring buffer.
  - Les feux follets attrapés suivent le bocal (Arrival). Espace : élan.
  - Le but : 20 points en 60 s.
- **The Hungry Attic** (`games/attic/`) : serpent fantôme dont les anneaux suivent la tête (chaîne d'Arrival / Leader Following).
  - La Chose réclame un ingrédient ; 3 erreurs et c'est perdu.
  - Les cafards poursuivent la queue (la grignotent) et fuient la tête. Le but : 10 repas.
- **Graveyard Shepherd** (`games/graveyard/`) : les âmes suivent Zay (Leader Following + Separation) et évitent les tombes (Obstacle Avoidance ; `Tombstone` est un Vehicle immobile).
  - La Faucheuse poursuit l'âme la plus isolée et fuit la lanterne.
  - Le but : 12 âmes sur 18 dans la crypte en 2 min.
- **Tests** : faits hors navigateur (JavaScriptCore, canvas simulé) avec des bots. Les cinq jeux se terminent sans erreur, et les règles de victoire et de défaite se déclenchent. Il n'y a pas encore eu de test dans un vrai navigateur.
- **À faire** : ajuster la difficulté après des parties réelles (constantes en haut de chaque fichier de jeu), sauvegarder les records, et ajouter une musique par jeu.

## 2026-11-30 — Personnages au choix + grimoire en 3 chapitres

- Les poses sont maintenant dans `assets/character/png/` (et les originaux dans `jpeg/`). Les chemins de `src/core/assets.js` ont été mis à jour.
- `src/character/characterTypes.js` (`CHARACTERS`) liste Zay, la Vampire et la Sorcière, avec la zone visible mesurée de chaque pose (le mode `file://` empêche de lire les pixels).
  - `normalize: true` : chaque pose est dessinée à la même hauteur visible, car les poses de la vampire n'ont pas la même échelle (la face mesure 623 px, les autres environ 445 px).
  - `loadAssets()` charge tous les personnages dans `assets.characters`. `assets.character` est le personnage joué : `Character`, `drawMiniZay()` et les mini-jeux le lisent au moment de dessiner.
- `vampire_left.png` n'existait qu'en JPEG ; il a été créé en miroir de `vampire_right.png` (`sips -f horizontal`).
- Le grimoire a 3 chapitres (onglets) :
  - **Games** : les jeux, comme avant.
  - **Characters** : « Play as … » change le personnage. Le jeu commence toujours avec Zay, et le choix n'est pas sauvegardé.
  - **Settings** (`src/grimoire/settings.js`) : son, vue debug des mini-jeux, retour au pilote de course d'origine.
  - Tab, Maj+Tab ou 1 2 3 changent de chapitre.
- **À faire** : Moo (`assets/character/moo_*`) n'a qu'une pose en PNG transparent ; les autres sont des JPEG à fond blanc, à détourer avant de l'ajouter à `CHARACTERS`.

## 2026-11-30 — Pièces à explorer : Grand Escalier + Cuisine

- On se promène dans ces pièces, sans but de jeu (`src/house/`). Le plan : couloir (bord droit, E) ↔ Grand Escalier (porte centrale) ↔ Cuisine. Les escaliers vers l'étage sont dessinés, mais l'étage est « encore fermé ».
- `RoomScene` (`roomScene.js`) est la base des pièces :
  - marche avec la même perspective que le couloir ;
  - `spots` : objets à examiner avec E, sorties `to`, pages `page`. Les réactions changent selon le nombre de visites ;
  - boîte de message tapée lettre par lettre en haut de l'écran ;
  - obscurité avec trous de lumière (`engine/darkness.js`).
- **Jumpscares**
  - Déroulement : 1,6 s de tension (les bougies vacillent et baissent, deux battements de cœur), puis `JumpScare extends Vehicle` (un visage pixel qui fonce sur la caméra, avec tremblement, flash et cri).
  - Mode Soft : un petit fantôme traverse l'écran en disant « boo! ».
  - Réglage dans grimoire → Settings → Jumpscares (On / Soft / Off), état dans `house.scares`.
  - Il y a des jumpscares scénarisés (le portrait au 2e regard, le placard de la cuisine) et des jumpscares au hasard (60 % des visites, entre 30 et 75 s, au moins 60 s entre deux).
- **Ambiance** (tout ce qui bouge est un `Vehicle`) :
  - lustre qui se balance ;
  - dame fantôme sur le balcon ;
  - bulles du chaudron ;
  - assiette du poltergeist ;
  - pas à l'étage, orage, bocaux d'yeux qui clignent.
- **Pages déchirées** : 4 pages (horloge, manteau, recette, chaudron) racontent l'histoire des Ashgrave. Le compteur s'affiche dans le grimoire.
- **Décor** : dessin original en code, dans l'ambiance des images d'inspiration (papier peint violet, or, colonnes, double escalier, tapis rouge), sans les recopier.
- **À faire** : l'étage (bibliothèque, salon des poupées), la cave, et ce que débloquent les 4 pages.

## 2026-11-30 — L'étage, les chambres des monstres, les boosts

- Les escaliers du Grand Escalier sont animés (`RoomScene.playPath`) : Zay monte marche par marche, rapetisse en s'éloignant, traverse le balcon et passe la porte du haut. On voit l'inverse en redescendant. Quand on change de pièce, l'écran passe au noir (`leave()`).
- **L'étage** (`house/landing/`) : un couloir avec les portes des trois monstres, chacune dans le style de son occupant, la cage d'escalier qui descend, et une fuite d'eau qui goutte dans un seau (`WaterDrop` est un Vehicle).
- **Les chambres** :
  - **Sorcière** (`witch/`) : potions lumineuses, bocal de braises, lit à baldaquin avec son chapeau, boule de cristal (un ami prisonnier dedans, puis le jumpscare de la Sorcière), et sa chouette (`Owl` : Arrive vers le perchoir, s'enfuit vers le lit quand on approche).
  - **Vampire** (`vampire/`) : miroir sans reflet où une silhouette apparaît parfois, cercueil ouvert (jumpscare au 2e regard), verre de « O négatif », fenêtre gothique, chauves-souris suspendues (`HangingBat` : se pendent, s'envolent en Wander quand on passe dessous, puis reviennent en Arrive).
  - **Frankenstein** (`franken/`) : bobines Tesla avec arcs électriques, forme qui respire sous un drap (les chaussures d'un ami), levier (jumpscare), cerveaux en bocaux, dînette de poupées qui tournent les yeux vers toi (clin d'œil à une fin).
- **Les pages déchirées ne sont plus dans les pièces : on y trouve des boosts pour la course finale.** Il y en a 3 de chaque (`house.boosts`), affichés en haut à droite des pièces et dans l'aide du grimoire :
  - **ail**, contre le Vampire : manteau (escalier), tresse (cuisine), collier de la poupée (labo) ;
  - **eau**, contre la Sorcière : fenêtre (cuisine), seau (étage), eau bénite (chambre du Vampire) ;
  - **feu**, contre Frankenstein : allumettes (horloge), chaudron au 2e essai (cuisine), braises (chambre de la Sorcière).
- 3 nouveaux visages de jumpscare dessinés en pixel (`jumpScare.js`) : sorcière, vampire, Frankenstein.
- `house.pages` est gardé pour l'histoire : les monstres donneront les pages après leurs jeux.
- **À faire** :
  - la course finale « mode Mario » (forme à préciser) qui utilise les boosts ;
  - la sauvegarde ;
  - l'histoire (intro, monologues, clés, fins).

## 2026-12-01 — Début de l'histoire : les 4 amis, le prologue, le choix du personnage

- **Les 4 amis jouables** : Zay, Moo, Zawardo, Manal (`character/characterTypes.js`).
  - La Sorcière et le Vampire ne sont plus jouables : ce sont les monstres de l'histoire.
  - Le jeu charge des copies allégées des poses (`assets/character/game/`, 2,8 Mo au lieu de 37 Mo ; les originaux restent dans `png/`).
- **Prologue** (`story/`, `scenes/outside.js`) :
  1. La voiture des amis (`GetawayCar`, Vehicle + Arrive) se gare, les 4 descendent et se placent.
  2. Dialogue du défi dans des bulles au-dessus de celui ou celle qui parle (clic gauche). Un clic pendant l'arrivée la passe.
  3. Ils entrent un par un dans la maison.
- **Dans le couloir** (`scenes/hallway.js`) :
  1. La porte claque et les 4 sont là.
  2. Textes de l'histoire (`StoryCaption`), puis le menu « Who are you? » (`CharacterSelect`, `styles/story.css`) : portrait et description de chaque ami.
  3. Noir total et cri (selon le réglage des jumpscares), puis il ne reste que l'ami choisi.
  4. `story.locked` : la porte d'entrée ne s'ouvre plus, et Échap ne fait plus sortir.
- **Le grimoire** n'a plus l'onglet Characters : il reste Games + Settings.
- **`serve.py`** est maintenant multi-thread (avant, Chrome n'arrivait pas à charger les ~80 modules d'un coup).
- **À faire** :
  - les images de l'intro (voiture, arrivée) et des 4 fins ;
  - les monologues des monstres après leurs jeux (clé + page) ;
  - la course finale « mode Mario » ;
  - la sauvegarde.

## 2026-12-01 — L'histoire en bande dessinée

- **L'intro et les moments clés sont des pages de BD** (`story/comicBook.js`, `styles/comic.css`), et non plus des scènes jouées dans le jeu.
  - Les cases apparaissent une par une (clic, E ou Entrée), puis la page se tourne.
  - Chaque case peut avoir : des bulles (normales ou « cri » dentelées), des récitatifs jaunes, des onomatopées (« VROOOM! », « SLAM!! ») avec leur son, et une trame de points.
  - Polices Bangers / Comic Neue (Google Fonts), avec repli sur des polices locales hors ligne.
- **Dessins des cases** (`story/comicArt.js`) : dessinés à partir des images du jeu (maison, amis, couloir), à la forme exacte de la case. Une case peut aussi utiliser `{image: 'chemin.png'}` : il suffira d'y mettre les vrais dessins.
- **Pages** (`story/comics.js`) :
  - `INTRO_COMIC` : couverture « HAUNTED MANSION #1 — THE DARE », l'arrivée en voiture, le défi, l'entrée, « SLAM!! » ;
  - `aloneComic(id)` : « CLICK. » → « AAAAAAH! » (le son suit le réglage des jumpscares) → l'ami choisi seul.
- **Le déroulé** : BD intro → couloir (les 4 amis, 2 lignes de texte) → « Who are you? » → BD de la disparition → la porte est verrouillée, on joue.
- L'ancien prologue joué dehors a été retiré de `scenes/outside.js`.
- Le petit bip (`audio.tick`) a été supprimé partout.
- Pour tester : Chrome sans fenêtre (headless) ne dessine presque plus d'images après 2 s, donc les captures automatiques n'avancent pas dans le jeu. La logique est testée avec JavaScriptCore.

## 2026-12-01 — BD : la décapotable, les expressions

- **La voiture des amis** est la décapotable rouge envoyée par l'utilisatrice (`assets/story/car_convertible.png`). Son fond blanc a été rendu transparent par remplissage depuis les bords ; l'original est dans `car_convertible_original.png`. `getawayCar.js` (voiture dessinée en code) est supprimé.
- **Case de l'arrivée** : la pelouse et le chemin (bas de l'image de dehors), avec les traits de vitesse, la poussière et le faisceau des phares.
- **Recadrage** : l'image de dehors fait 736×736 et le jeu l'étire en 640×360. La BD recadre maintenant cette vue étirée (`gameView()`), donc les coordonnées sont celles du jeu.
- **Expressions peintes sur les visages** (`MOODS` dans `comicArt.js`, positions des yeux et de la bouche mesurées dans `FACES`) :
  - Moo terrifiée : yeux ronds, sourcils inquiets, bouche en « o », traits bleus de peur, gouttes de sueur, tremblements ;
  - Zawardo sûr de lui : paupières baissées, sourcil levé, rictus, reflet sur les lunettes ;
  - Manal : clin d'œil, grand sourire, étincelle ;
  - Zay : étincelles et traits de mouvement autour du coucou ;
  - l'ami resté seul est terrifié.
- **Même taille pour les 4 amis** : Zay est aussi « normalize » (ses poses de profil étaient 12 % plus grandes). Dans la BD et dans le couloir, ils ont tous la même hauteur.

- **Mise à jour : expressions.**
  - Les expressions peintes par le code sont retirées, à la demande de l'utilisatrice : elle fournira ses propres images.
  - Une case `closeup` avec `face: 'scared'` (etc.) utilise `assets/character/expressions/<ami>_<expression>.png` dès que le fichier existe, sinon la pose normale. La page de la disparition utilise `<ami>_scared.png`.
  - Images attendues : `zawardo_smug`, `moo_scared`, `zay_excited`, `manal_wink`, `zay_scared`, `zawardo_scared`, `manal_scared`.

## 2026-12-01 — Sons : remise à zéro

- Tous les sons générés ont été supprimés, à la demande de l'utilisatrice : le bourdon d'ambiance, les grincements, les claquements, les cris, les sons des mini-jeux. `core/audio.js` n'existe plus.
- Nouveau `core/sound.js` : le jeu appelle `sound.play('<moment>')` à chaque moment qui pourrait faire un son.
  - Les moments ont un nom clair : `doorSlam`, `pageTurn`, `pickup`, `scare`, `thunder`… La liste complète est dans le fichier.
  - Pour qu'un moment sonne, il suffit d'ajouter `moment: 'assets/sounds/fichier.mp3'` dans `SOUNDS`. Un moment sans fichier reste muet.
  - M et grimoire → Settings → Sound coupent tout.
- Les sons des cases de BD utilisent les mêmes noms (`coverReveal`, `carArrives`, `doorOpen`, `doorSlam`, `lightsOut`, `scare`). Le `scare` suit le réglage des jumpscares.

## 2026-12-01 — Sons générés, fin de partie, corrections BD

- **Sons** : `tools/make_sounds.py` (Python pur, sans numpy) synthétise les 33 effets et 2 musiques en WAV dans `assets/sounds/` (3,9 Mo).
  - Briques de base : oscillateurs, bruit blanc ou brun, filtres, enveloppes, réverbération de Schroeder.
  - Musiques en boucle : `musicComic` (boîte à musique, valse en ré mineur) pendant la BD, puis `ambienceHouse` (bourdon, vent, grincements lointains) dans la maison.
  - `core/sound.js` donne le volume de chaque son, et `sound.music()` gère la boucle, qui démarre au premier clic ou à la première touche (règle des navigateurs).
  - Pour changer un son : modifier sa fonction, puis `python3 tools/make_sounds.py <nom>`.
- **Fin des mini-jeux** (`engine/miniGame.js`) : grand « GAME OVER » (ou « YOU WIN! ») avec 2 boutons, RESTART et BACK (souris, ← → + Entrée, R, Échap). `miniGame.click(x, y)` est appelé par le clic du canvas.
- **Consignes des mini-jeux** : le texte est coupé pour tenir dans un cadre plus large.
- **BD** :
  - la voiture est plus grande sur l'allée ;
  - la 2e case montre les amis au début de l'allée, avec la voiture garée en entier ;
  - la bulle de Zawardo ne cache plus son visage (il est décalé à droite).

## 2026-12-01 — Les expressions de l'utilisatrice dans la BD

- **7 images reçues en JPEG** (1376×3058), avec le damier « transparent » peint dans l'image (clair sur certaines, noir ou gris foncé sur d'autres). Les originaux sont dans `assets/character/expressions/original/`.
- **`tools/prepare_expression.py <image>`** : réduit l'image à 760 px de haut, enlève le fond, recadre et écrit `assets/character/expressions/<nom>.png`.
  - Le fond est enlevé par remplissage depuis les bords, ce qui garde les blancs à l'intérieur du contour (yeux, vêtements).
  - Le mode clair ou foncé est détecté tout seul. Sur fond foncé, le contour noir est remis.
- **Utilisées dans la BD** :
  - `zawardo_smug`, `moo_scared`, `zay_excited`, `manal_playful` dans les gros plans ;
  - `zay_panicked`, `moo_scared`, `zawardo_scared` sur la page de la disparition (`ALONE_FACE` dans `comics.js`).
- **Manque** : `manal_scared`. Si Manal est choisie, la page « …Guys? » montre sa pose normale.
- **Pas encore utilisée** : `moo_excited`.
- **Correction** : la BD ignore les clics pendant qu'une page charge ses images (avant, un clic rapide pendant un changement de page pouvait provoquer une erreur).

## 2026-12-01 — Les 4 fins (en BD) + onglet Endings

- **`ENDINGS`** (`story/comics.js`) : 4 fins en une page de BD de 4 cases chacune, jouées avec l'ami choisi (Zay par défaut) :
  - **The Great Escape** : poursuite → les amis ligotés au grenier → départ en voiture à l'aube → un œil rouge à la fenêtre, « THE END… ? » ;
  - **The Blood Bank** (Vampire) : capture → la machine de la cave (poches, tuyaux, perso pâli par filtre) → « vintage tonight » ;
  - **Potion Ingredient** (Sorcière) : capture → potion « GLUG GLUG » → « POOF! » chauve-souris humaine → « PLOP! » dans le chaudron ;
  - **Tea Time Forever** (Frankenstein) : « FRIEND!! » → « BZZZT! » sur la table → poupée sur ses genoux, dînette.
- **Monstres** : images `png/witch_*`, `vampire_*`, `frankeinstein_*` chargées dans `assets.monsters`.
- **Nouvelles cases** (`comicArt.js`) : `run`, `grab`, `monster`, `attic`, `dawn`, `houseEye`, `bloodLab`, `potion`, `batForm`, `cauldron`, `labTable`, `teaParty`.
- **Grimoire, 3e onglet « Endings »** : un bouton « ▶ Watch this ending » par fin, pour les voir sans jouer. La BD s'affiche par-dessus le livre et le livre reste ouvert après.
- **À faire** : la course finale, qui choisira la fin selon le monstre qui t'attrape (ou l'évasion).

## 2026-12-01 — La course finale (jouable) + fins retouchées

- **The Final Chase** (`games/chase/`, en tête du grimoire) : un jeu de plateforme à défilement horizontal façon Super Mario, dans le couloir de la maison (fond en parallaxe). Le niveau est généré à chaque partie : plancher avec trous, caisses, étagères. Le grenier (trappe lumineuse) est à x = 7200.
  - `Runner extends Player` : course en steering sur x, saut par impulsion, gravité en force, collisions en boîtes (`ChaseLevel.move`).
  - Si tu tombes dans un trou, tu repars un peu en arrière (le joueur perd son avance).
- **Les trois `Chaser`** (des Vehicles). Ils accélèrent quand ils sont loin derrière (élastique), et sont étourdis par leur boost :
  - **Frankenstein** : Seek au sol, enjambe les trous, casse les caisses (qui le ralentissent). Le feu le fait fuir.
  - **La Sorcière** : vole en Arrive au-dessus et derrière. Toutes les ~7 s : élan, clignote et crie (l'avertissement), puis pique en Seek. L'eau la renvoie loin.
  - **La Vampire** : Seek derrière. Toutes les ~8 s : tourbillon de chauves-souris là où elle va apparaître, puis elle se tient DEVANT le joueur (à sauter ou à chasser avec l'ail).
- **Boosts** : touches 1 ail, 2 eau, 3 feu. `ThrownBoost` (Pursuit) vise le bon monstre. Le jeu donne au moins 1 boost de chaque, pour pouvoir jouer la course seule.
- **Fin** : « YOU MADE IT! » ou « CAUGHT BY … ! », puis `main.js` (`playChaseEnding`) joue la BD de la fin correspondante (`ENDINGS`), puis retour au grimoire.
- **Équilibrage**, testé avec des bots sur 30 parties : en courant seulement, ~50 % d'évasions ; en utilisant bien les boosts, ~80 %.
- **Fins retouchées** :
  - Évasion : les 4 amis dans la décapotable, avec leurs expressions (`moo_excited` est enfin utilisé) ;
  - Vampire : bulles déplacées hors de son visage ;
  - Frankenstein : table vue du dessus (sangles, électrodes), dînette refaite (table ronde, nappe en dentelle, chaises, poupées en porcelaine, Frankenstein à côté qui verse le thé) ;
  - Sorcière : la potion est dans sa main.
- **À faire** : débloquer la course finale seulement après les 5 pages du grimoire (pour l'instant, elle est jouable directement pour tester).

- **Mise à jour** : l'onglet « Endings » du grimoire est retiré, à la demande de l'utilisatrice. Les fins ne se voient plus qu'en finissant la course finale.
  - Il reste un raccourci de test, `index.html?play=<id>` (par ex. `?play=chase`), qui ouvre directement un mini-jeu.

## 2026-12-01 — Sons de l'utilisatrice

- `assets/sounds/new/` : 3 fichiers fournis par l'utilisatrice, branchés dans `core/sound.js` (`OWN_FILES`) à la place des sons générés :
  - `atmosphere_msuic.mp3` (2 min 41) : la musique de fond partout (BD et maison), à la place de la boîte à musique et du bourdon. Passer de la BD à la maison ne la relance pas ;
  - `door_closing.mp3` : `doorSlam` (le « SLAM!! » de la BD) et `doorLocked` (la porte d'entrée verrouillée) ;
  - `floor_creaking.mp3` : `stairsCreak` et `footstepsUpstairs` (joué une seule fois, et non plus 4 fois de suite).

## 2026-12-02 — Unlocking: the five games → the Final Chase, Race Cars levels
- `house.won` (src/house/houseState.js): ids of the grimoire games won. main.js `gameAction('won')` adds the current game (`miniGameId`) and shows a toast "x/5".
- src/grimoire/games.js: order = the 5 story games, The Final Chase (`final: true`), Race Cars (`bonus: true`), placeholders. `STORY_GAMES`, `gamesWon()`, `finalUnlocked()`, `lockReason(game)` (null = playable). main.js `startGame` refuses a locked game with the reason.
- Grimoire: list label "✓ won" / 🔒 / FINAL / bonus; the description shows the progress; the button reads "🔒 Locked (x/5)"; the hint line shows "games won x/5". `.desc` has `white-space: pre-line`.
- Race Cars: on the track map, levels after `level` (highest unlocked) are greyed with a lock; main.js `select()` refuses them. `level` already went up when the highest level was won.
- Progress is not saved yet (a reload starts again). `?play=chase` still bypasses the lock for testing.

## 2026-12-02 — New Race Cars pictures
- The user's four side-view pixel cars → assets/cars/car_{silver,orange,pink,cherry}.png (one PNG pixel per art block of 16 px, white background removed; 37 px wide). Shown ×3 on the car choice screen (src/ui/menus.js drawCarChoice, layout CAR_X0/CAR_STEP/CAR_W, also used by main.js for clicks).
- Renamed: Silver Ghost (balanced), Pumpkin Rush (fast), Bubblegum Boo (nimble), Cherry Bow (powerful); stats unchanged. In the race the cars stay the top-down sprites of carSprites.js, whose colours already match.
- Car choice and track map texts translated to English.

## 2026-12-02 — Race controls, race end, lantern out, bigger attic bubble
- Race Cars: car choice screen has a CONTROLS row (menus.js CONTROL_BUTTONS; ↑↓ or click). main.js `raceControl` → `race.start(track, car, control)`; canvas `mousemove` sets `race.mouse` (game pixels).
  - Mouse = easy: `Car.mouse(target)` seeks the cursor with an *arrive* speed (full speed beyond ~50 px, slower in sharp turns, stops on the cursor); `car.easy` makes sand much less slowing; rivals get `EASY_SLOWER` (.16) off their pace. Bot test (cursor 110 px ahead on the road centre) wins 4/5 levels.
  - Keyboard = precise: unchanged.
  - The race ends when the player OR all rivals have finished 3 laps (raceGame.update). Race texts translated to English.
- Lantern Maze: the lantern flickers under 15 oil and goes OUT at 0 (`light` = 0, only a faint 9 px glow around you, lightsOut sound, message); a flask relights it. Texts in English.
- Hungry Attic: the wish bubble is 40×36 with the food drawn ×2, kept inside the screen (flips left near the right edge); the food on the bottom line is ×2 too. Texts in English.

## 2026-12-02 — Potions, the user's new pictures, README games guide
- Boosts are now potions: the user's potion picture → assets/boosts/potion_{garlic,water,fire}.png (32×32 art grid sampled, white background removed, the red liquid recoloured: yellow garlic / blue water / orange fire; cork and glass unchanged). boostIcons.js `drawBoostIcon(ctx, kind, x, y, h = 14)` draws them (preloaded; the old pixel icons stay as fallback). Thrown potions spin (thrownBoost.js, h 22). BOOSTS names: "Garlic potion", "Water potion", "Fire potion", colours match the liquids.
- The user replaced some pictures (expressions, car_convertible, manal_front, zawardo_front). manal_front.png is now 1376×3056 (4× the others): its crop box in characterTypes.js is in that picture's pixels (normalize keeps the same height). zawardo_front crop re-measured.
- Race tracks have English names. README: new section "The games of the grimoire" (page I: the 5 games in order + the Final Chase lock; page II: Race Cars + coming soon).
