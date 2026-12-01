# littlegame:3

## Haunted Mansion GP

Lancer : ouvrir `index.html` (aperçu VS Code ou navigateur), ou `python3 serve.py` pour un serveur local sans cache (http://localhost:8000). Après un changement du code, recharger avec Cmd+Shift+R.

## Organisation des fichiers

```
index.html                 point d'entrée : charge les styles et lance src/main.js
serve.py                   serveur local sans cache pour lancer le jeu
styles/
  base.css                 page, canvas, contrôles tactiles
  theme.css                couleurs, coins crantés et police (couloir + grimoire)
  hallway.css              bulle « E », fondu d'arrivée, message toast
  grimoire.css             le livre (couverture, pages, liste, détail)
src/
  main.js                  boucle de jeu, écrans, clavier / souris
  core/
    assets.js              chargement des images
    sound.js               les sons : chaque « moment » du jeu (doorSlam, pageTurn…) → assets/sounds/<moment>.wav, musiques en boucle, M pour couper
    overlays.js            éléments HTML partagés (bulle E, toast, fondu)
  character/
    character.js           Zay : déplacement, poses, dessin avec perspective
    miniZay.js             le personnage choisi en petit dans les mini-jeux
    characterTypes.js      les 4 amis jouables (Zay, Moo, Zawardo, Manal), descriptions et zones visibles
    spriteCache.js         rognage et réduction propre des sprites
  scenes/
    outside.js             extérieur : intro en bulles, lune, fenêtres, chauves-souris, porte
    hallway.js             couloir : lumières, yeux des portraits, pupitre, interaction
    hallwayRoom.js         décor statique du couloir (dessiné une seule fois)
  engine/
    vehicle.js             classe de base Vehicle (Craig Reynolds) + tous les steering behaviors
    neuralNetwork.js       petit réseau de neurones pour la neuro-évolution
    miniGame.js            base des mini-jeux : pas fixe, intro, pause, fin, debug (G), FPS
    player.js              Vehicle contrôlé au clavier (flèches / WASD / ZQSD)
    spatialGrid.js         grille spatiale pour trouver les voisins sans O(n²)
    floatingText.js        score animé (« +1 »)
    sprites.js             lueurs pré-rendues, canvas hors écran
    darkness.js            couche d'obscurité avec trous de lumière
  games/
    belfry/                Bat Belfry : 140 chauves-souris en boids gardent 5 clés
      batBelfry.js · bat.js · belfryKey.js · lanternBearer.js · belfryBackground.js
    maze/                  Lantern Maze : labyrinthe sombre, fantômes sur flow fields
      lanternMaze.js · mazeMap.js · ghost.js · mazeWalker.js · oilFlask.js
    wisps/                 Will-o'-Wisp Jar : attraper des feux follets qui esquivent
      wispJar.js · wisp.js · jarCarrier.js
    attic/                 The Hungry Attic : serpent fantôme, la Chose, les cafards
      hungryAttic.js · serpentHead.js · serpentSegment.js · ingredient.js · cockroach.js · atticThing.js
    graveyard/             Graveyard Shepherd : guider les âmes jusqu'à la crypte
    chase/                 The Final Chase : course-poursuite façon Super Mario vers le grenier, les 3 monstres aux trousses
      finalChase.js · chaseLevel.js · runner.js · chaser.js · frankenChaser.js · witchChaser.js · vampireChaser.js · thrownBoost.js
      graveyardShepherd.js · shepherd.js · lostSoul.js · reaper.js · tombstone.js
    race/                  Race Cars
      raceGame.js          la course : toi contre 3 voitures autonomes, 3 tours
      trainerScene.js      le Garage : regarder une population apprendre à conduire
      population.js        algorithme génétique (sélection, croisement, mutation)
      car.js               voiture vue de dessus (physique, capteurs, pilotes)
      trackMap.js          lecture d'une piste : route / vibreurs / sable, ligne d'arrivée, progression
      tracks.js            liste des circuits + choix du cerveau des pilotes
      trackData.js         (généré) route / vibreurs / sable et ligne d'arrivée de chaque circuit
      driverBrain.js       (généré) cerveau pré-entraîné des pilotes adverses
      carTypes.js          les 4 voitures (stats, couleurs)
      carSprites.js        voitures en pixel art vue de dessus
  house/                   pièces à explorer (pas des jeux) : objets, boosts, jumpscares
    houseState.js          réglage des jumpscares + boosts trouvés (ail, eau, feu)
    boostIcons.js          icônes des boosts et inventaire à l'écran
    roomScene.js           base d'une pièce : marche, objets (E), messages, lumières, jumpscares
    jumpScare.js           le visage qui saute à l'écran (ou le petit fantôme en mode doux)
    paint.js               outils de dessin pixel des pièces (papier peint, colonnes, tapis…)
    staircase/             le Grand Escalier : lustre, dame du balcon, portrait, horloge
    kitchen/               la Cuisine : chaudron, bocaux, assiette volante, placard, orage
    landing/               l'étage : couloir avec les portes des trois monstres, fuite d'eau
    witch/                 la chambre de la Sorcière : potions, boule de cristal, chouette
    vampire/               la chambre du Vampire : cercueil, miroir vide, chauves-souris
    franken/               le labo de Frankenstein : bobines Tesla, table d'opération, poupées
  story/                   l'histoire
    storyState.js          chapitre en cours, ami choisi, porte verrouillée
    comicBook.js           lecteur de BD : cases une par une, bulles, récitatifs, onomatopées
    comicArt.js            dessins des cases (maison, amis, gros plans, porte, noir…)
    comics.js              les pages de BD de l'histoire (intro « The Dare », disparition)
    prologue.js            textes de l'histoire affichés dans le jeu (couloir, porte verrouillée)
    characterSelect.js     menu « Who are you? » avec portrait et description de chaque ami
    storyCaption.js        boîte de texte de l'histoire (tapée lettre par lettre)
  grimoire/
    grimoireBook.js        le grimoire HTML (ouverture, pages, sélection)
    games.js               liste des jeux du grimoire
    settings.js            réglages du grimoire (son, vue debug, pilote de course)
  ui/
    draw.js                petits outils de dessin (texte, panneaux, cartes)
    menus.js               menus de Race Cars (voiture, circuit)
assets/
  character/
    png/                   poses d'origine : <perso>_front/back/left/right/waving.png (+ monstres)
    game/                  copies allégées des poses des 4 amis, chargées par le jeu
    expressions/           visages expressifs pour la BD : <ami>_<expression>.png (ex. moo_scared.png)
    jpeg/                  images d'origine (planches, versions JPEG)
  outside/                 image de la mansion
  sounds/                  sons et musiques générés par tools/make_sounds.py
  story/                   images de la BD (voiture décapotable rouge, + l'original sur fond blanc)
  tracks/                  les 5 circuits de Race Cars
  cars/                    images d'origine des voitures (vue de côté, non chargées)
  grimoire/                couverture d'origine (TIFF, non chargée par le jeu)
reference/                 prototype d'origine du couloir fait avec Claude (non chargé par le jeu)
tools/
  make_sounds.py           synthétiseur : crée tous les sons du jeu (python3 tools/make_sounds.py)
docs/                      architecture, bonnes pratiques p5.js, historique (HANDOFF)
AGENTS.md                  consignes pour les agents IA
```

## Boucle actuelle

- intro : Zay dit bonjour dans des bulles (clic gauche pour continuer) ;
- extérieur pixel art avec perspective (plus petite près de la porte), entrée par la porte rouge ;
- couloir avec lumières, portraits, son, et le grimoire sur le pupitre ;
- grimoire avec 6 jeux jouables (**Race Cars**, **Bat Belfry**, **Lantern Maze**, **Will-o'-Wisp Jar**, **The Hungry Attic**, **Graveyard Shepherd**) et des chambres encore verrouillées ;
- couloir → à droite le **Grand Escalier** → porte centrale vers la **Cuisine**, escaliers (animés) vers **l'étage** et les chambres de la **Sorcière**, du **Vampire** et de **Frankenstein** : objets à examiner (E), boosts à trouver pour la course finale (3 ail contre le Vampire, 3 eau contre la Sorcière, 3 feu contre Frankenstein), jumpscares (réglables : On / Soft / Off) ;
- grimoire en 3 chapitres : **Games**, **Characters** (choisir de jouer Zay, la Vampire ou la Sorcière ; le jeu commence toujours avec Zay) et **Settings** (son, vue debug, pilote de course) — Tab ou 1 2 3 pour changer de chapitre ;
- dans les mini-jeux : Entrée pour commencer, P pause, G mode debug (vecteurs, rayons, grille, FPS), R rejouer, Échap retour au grimoire ;
- choix d'une voiture et d'un circuit, puis course de 3 tours contre trois voitures qui conduisent seules (réseau de neurones entraîné par algorithme génétique) ;
- le Garage (touche T sur l'écran des circuits) : une population de voitures apprend à conduire en direct ; S pour que les rivaux utilisent ce nouveau pilote.
