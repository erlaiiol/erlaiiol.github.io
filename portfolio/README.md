# Portfolio Eliott — Circuit vivant

Portfolio statique pour GitHub Pages : cinq projets reliés au processeur (LaProd, FactureLe, ChoreoLock, ZombieRushr, JackStick Chan), dont deux jeux Godot jouables dans le navigateur. Aucun framework, service distant ni étape de compilation.

## Consulter

Ouvrir `asset-kit.html` pour la galerie des fichiers séparés, ou `index.html` pour la démonstration interactive. Ces pages fonctionnent aussi directement depuis le système de fichiers.

Pour un aperçu local avec le chemin d’un dépôt GitHub Pages (nécessite `just` et Python 3) :

```sh
just
```

Puis ouvrir http://localhost:8000/portfolio-dev-eliott/. Le serveur redirige également la racine vers ce chemin.

Personnaliser le port et le nom du dépôt :

```sh
just serve 8080 mon-portfolio
```

Pour simuler un site utilisateur à la racine (`utilisateur.github.io`) :

```sh
just serve-root
```

Arrêter avec `Ctrl+C`. Recharger le navigateur après les changements. Le serveur sert les fichiers statiques sans compilation, avec des erreurs 404 pour les fichiers absents ; il ne reproduit pas l’infrastructure ou les en-têtes exacts de GitHub Pages.

## Fichiers

- `design/reference.png` : maquette approuvée, conservée sans modification.
- `assets/svg/processor.svg` : processeur reconstruit en SVG, utilisé dans la démonstration. La plaque contient un terminal ASCII avec rust, harness, claude code, codex, python, angular21, godot, swift et kotlin. Le texte reste éditable dans les balises `<text>` et `<tspan>`.
- `assets/images/processor.png` : processeur texturé sur fond transparent, modifié directement avec ImageGen pour inscrire rust, harness, claude code, codex, python, angular21, godot, swift et kotlin dans la plaque façon terminal ASCII.
- `assets/svg/logo.svg` : monogramme.
- `assets/svg/project-*.svg` : cinq icônes provisoires indépendantes.
- `assets/svg/circuit-decor.svg` : décor indépendant.
- `assets/styles/tokens.css` : palette et variables typographiques locales, sans police externe.
- `assets/manifest.json` : inventaire pour l’intégration.
- `index.html`, `styles.css`, `script.js` : démonstration des cartes, connexions et sélection.
- `asset-kit.html` : galerie et liens de téléchargement.

Les SVG sont des reconstructions vectorielles de la direction artistique et ne sont pas une vectorisation automatique exacte de l’image. Le monogramme et les icônes sont adaptables dans leur code source.

## Projets et démos

Les cinq projets, leurs textes et leurs liens sont dans le tableau `projects` de `script.js`. Un projet peut avoir plusieurs liens (`links`) et une démo (`game`). Les liens externes doivent commencer par `https://`.

- LaProd → https://laprod.net
- FactureLe → https://facturele.net
- ChoreoLock → App Store (`id6825697377`) et Google Play (`com.choreolock.app`)
- ZombieRushr → `games/zombierushr/` : premier étage, tir automatique, ZQSD/WASD (environ 145 Mo)
- JackStick Chan → `games/jackstick-chan/` : étapes 1 à 5 et duel du maître, Q/D (environ 70 Mo)

Le bouton « Jouer la démo » ouvre une fenêtre modale avec un iframe. Le jeu n’est téléchargé qu’à ce moment-là, et il est déchargé à la fermeture, ce qui coupe aussi le son. Chaque démo s’ouvre aussi seule, par exemple `games/jackstick-chan/index.html`.

Les dossiers `games/` sont des copies d’exports Godot Web. Pour les mettre à jour :

```sh
cp ../ZombieRushr/export/web/* games/zombierushr/              # après `make web` dans ZombieRushr
cp ../JackStickChan-WebDemo/export/web/* games/jackstick-chan/ # après l’export « Web » de la démo
```

Aucun fichier ne dépasse 100 Mo, la limite de GitHub. Le plus gros est `games/zombierushr/index.pck`, avec environ 96 Mo. Les exports n’utilisent pas les threads : GitHub Pages les sert sans en-têtes COOP/COEP. Le serveur local `scripts/serve-pages.py` envoie le type MIME `application/wasm` nécessaire.


## Scène 3D et style

- `assets/js/pcb-scene.js` : carte électronique photoréaliste en three.js (r187, inclus dans le fichier). La puce se pose sur l’image du processeur et chaque piste de cuivre rejoint la broche du bouton de son projet ; la mise en page HTML reste donc la référence. Particules en suspension, impulsions et surtensions sur les pistes, arcs électriques (lignes épaisses Line2), étincelles au survol, bloom, puis un filtre final : alvéoles hexagonales invisibles qui ondulent comme une lentille d’eau, gouttes de pluie qui glissent, trame d’écran fine, grain, aberration chromatique et vignette. Sans WebGL 2, l’ancienne scène SVG reste affichée. Qualité réduite automatiquement si l’appareil peine ; image fixe si « réduire les animations » est activé. Source lisible et commande de build : `src/`.
- Bulles de projet : verre fumé avec flou d’arrière-plan, grain, inclinaison 3D et reflet qui suivent le pointeur, titre en dégradé or avec glitch, textes qui entrent par balayage et flou gaussien, descriptions décodées caractère par caractère. Plans en profondeur : titre très en avant, descriptions en retrait, verre au fond ; la carte se balance doucement et suit le pointeur. Après ~3 s de survol, la description longue (`details` de chaque projet dans `script.js`) remplace le résumé et défile seule ; la molette reprend la main.
- Palette : ambre/or (`--acid`, nom conservé) et cuivre pour l’interface, cyan électrique pour l’énergie dans la scène 3D. Polices auto-hébergées : Syne, Inter Tight, JetBrains Mono (OFL, `assets/fonts/`).
- Badges App Store et Google Play au format des badges officiels (logos des marques, liens vers les fiches de ChoreoLock).

## Intégration

Pour changer un projet, modifier son objet dans `projects` (`script.js`) et le libellé de son bouton dans `index.html` (nom et sous-titre `<small>`).

Chaque bouton `data-project="1"` correspond au tracé `data-wire="1"`. Le clic ou l’activation au clavier change `aria-pressed`, éclaire le fil et remplit la fiche. L’impulsion part du processeur. Les fils utilisent un repère SVG de 1440 × 680 ; conserver les coordonnées cohérentes avec les positions CSS si l’on modifie la composition.

Le processeur et le décor bougent légèrement dans la direction opposée au curseur. Les fils et les cartes restent fixes. Sous 760 px, les cartes forment une liste connectée à un bus vertical ; la branche sélectionnée est illuminée. Les animations sont désactivées avec `prefers-reduced-motion`.

Pour utiliser les couleurs CSS d’un SVG depuis la page, intégrer son balisage directement dans le HTML ; un SVG chargé avec `<img>` conserve sa propre palette.

## GitHub Pages

Les chemins sont relatifs, compatibles avec une publication sous `https://utilisateur.github.io/depot/`. Ajouter ces fichiers à un dépôt, puis activer Pages avec la branche choisie et le dossier racine. `.nojekyll` permet de servir les fichiers statiques directement. Aucun déploiement ni dépôt distant n’a été créé à ce stade.

## Vérification

Contrôle de syntaxe JavaScript, parsing des SVG et JSON, et existence des références locales. La démonstration n’a pas encore été vérifiée dans un navigateur automatisé ; vérifier le rendu desktop/mobile avant publication définitive.
