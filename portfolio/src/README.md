# Source de la scène 3D

`pcb-scene.js` est la source lisible de `assets/js/pcb-scene.js` (carte électronique
three.js : textures procédurales, composants instanciés, pistes vers les boutons,
particules, bloom, grain, aberration chromatique).

Le site n’a pas d’étape de compilation : le fichier minifié est versionné. Après une
modification de la source, le régénérer avec three.js (r187) et esbuild :

```sh
npm install three@0.187.0 esbuild
npx esbuild src/pcb-scene.js --bundle --minify --format=esm --target=es2020 --outfile=assets/js/pcb-scene.js
```
