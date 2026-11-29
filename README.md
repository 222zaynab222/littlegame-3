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
    audio.js               sons générés (Web Audio), M pour couper
    overlays.js            éléments HTML partagés (bulle E, toast, fondu)
  character/
    character.js           Zay : déplacement, poses, dessin avec perspective
    spriteCache.js         rognage et réduction propre des sprites
  scenes/
    outside.js             extérieur : intro en bulles, lune, fenêtres, chauves-souris, porte
    hallway.js             couloir : lumières, yeux des portraits, pupitre, interaction
    hallwayRoom.js         décor statique du couloir (dessiné une seule fois)
  engine/
    vehicle.js             classe de base Vehicle (Craig Reynolds) pour tout ce qui bouge
    neuralNetwork.js       petit réseau de neurones pour la neuro-évolution
  games/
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
  grimoire/
    grimoireBook.js        le grimoire HTML (ouverture, pages, sélection)
    games.js               liste des jeux du grimoire
  ui/
    draw.js                petits outils de dessin (texte, panneaux, cartes)
    menus.js               menus de Race Cars (voiture, circuit)
assets/
  character/               poses de Zay + planche d'origine
  outside/                 image de la mansion
  tracks/                  les 5 circuits de Race Cars
  cars/                    images d'origine des voitures (vue de côté, non chargées)
  grimoire/                couverture d'origine (TIFF, non chargée par le jeu)
reference/                 prototype d'origine du couloir fait avec Claude (non chargé par le jeu)
docs/                      architecture, bonnes pratiques p5.js, historique (HANDOFF)
AGENTS.md                  consignes pour les agents IA
```

## Boucle actuelle

- intro : Zay dit bonjour dans des bulles (clic gauche pour continuer) ;
- extérieur pixel art avec perspective (plus petite près de la porte), entrée par la porte rouge ;
- couloir avec lumières, portraits, son, et le grimoire sur le pupitre ;
- grimoire avec **Race Cars** jouable et des chambres encore verrouillées ;
- choix d'une voiture et d'un circuit, puis course de 3 tours contre trois voitures qui conduisent seules (réseau de neurones entraîné par algorithme génétique) ;
- le Garage (touche T sur l'écran des circuits) : une population de voitures apprend à conduire en direct ; S pour que les rivaux utilisent ce nouveau pilote.
