# Atelier ASCII

Un outil web pour créer des images et des animations ASCII à partir de signes graphiques simples, pour des vidéos, des pages web et des apps.

![Aperçu de l'atelier](docs/apercu.png)

## Fonctions

- **Bibliothèque de formes** : losange, cercle, carré, astérisque, triangle, gribouillis, étoile, fleur. Les formes importées avec une version précédente restent utilisables.
- **Animations** cumulables, en boucle parfaite : balayage, rotation, respiration, morph, apparition, scintillement, onde, kaléidoscope, tunnel, glitch, stroboscope.
- **Réglages** : forme, position, dégradé de densité, caractères (interligne et interlettrage, avec leur origine) et couleurs. L'opacité de la forme agit sur la densité : elle fait descendre dans la rampe de caractères.
- **Fond** : une image importée (ou glissée sur la scène), une couleur de la palette, ou la transparence. L'image peut aussi être convertie en ASCII.
- **Sujet** : à l'import d'une image fixe, le sujet est séparé du fond et le motif ASCII s'intercale entre les deux. Son opacité, son échelle et sa position se règlent dans « Options ».
- **Timeline** : calques, images clés, courbes d'easing, copier-coller, inversion et aller-retour. Sa hauteur se règle en glissant la poignée du haut (double-clic : hauteur automatique), et elle peut se masquer.
- **Projets** : tous les fichiers, formes, images et sujets enregistrés dans un seul fichier `.atelier`, à rouvrir sur n'importe quel ordinateur.
- **Exports** en 1080p ou 4K : MP4, WebM, WebP animé, séquence PNG (.zip), image PNG et texte.

## Lancer l'atelier

Il n'y a rien à installer ni à compiler : ouvre `index.html` dans Chrome ou Edge.

Pour passer par un serveur local :

```sh
python3 -m http.server 8000
```

puis ouvre <http://localhost:8000>.

## Mettre en ligne avec GitHub Pages

Dans le dépôt GitHub : **Settings → Pages → Deploy from a branch**, puis branche `main` et dossier `/ (root)`.

## Raccourcis

| Touche | Action |
| --- | --- |
| Espace | Lecture / pause |
| ← / → | Image précédente / suivante (Maj : 10 images) |
| Début / Fin | Aller au début / à la fin |
| J / K | Image clé précédente / suivante |
| ⌘C, ⌘X, ⌘V, ⌘A | Copier, couper, coller, tout sélectionner (images clés) |
| ⌘Z / ⇧⌘Z | Annuler / rétablir |
| ⌘S / ⌘O | Enregistrer le projet / ouvrir un projet |
| H | Masquer / afficher la timeline |
| F9 | Easing entrée-sortie |
| Suppr | Supprimer les images clés |

Sous Windows et Linux, remplace ⌘ par Ctrl.

## Organisation

```
index.html      structure de la page
css/style.css   styles de l'interface
css/fonts.css   déclaration des polices
js/app.js       tout le code de l'atelier (rendu, timeline, imports, exports)
js/detourage.js séparation du sujet et du fond
js/icones.js    icônes Hugeicons de l'interface
icons/          les trois icônes utilisées par les styles
ds/             essai du design system Made for Med (polices non incluses)
vendor/         bibliothèques tierces
fonts/          IBM Plex Mono et Figtree
docs/           aperçu du README
```

## À savoir

- L'export MP4 et WebM utilise WebCodecs. Chrome et Edge sont conseillés ; les formats disponibles dépendent du navigateur et de l'ordinateur.
- L'export vidéo demande une page en `https://`, en `localhost` ou ouverte directement depuis le disque.
- La **séparation du sujet** se fait sur l'ordinateur : l'image n'est envoyée nulle part. Le premier usage demande une connexion, pour télécharger le moteur (29 Mo, jsDelivr) et le modèle (88 Mo avec carte graphique, 44 Mo sans, Hugging Face). Sans carte graphique compatible, compter une dizaine de secondes par image.
- Les fichiers, réglages et signes importés restent dans le navigateur (localStorage et IndexedDB). Ils ne passent pas d'une adresse à une autre, ni d'un ordinateur à un autre : pour ça, ou pour une sauvegarde, utilise « Enregistrer le projet ».
- Un fichier `.atelier` est un zip : `projet.json` et les médias importés. L'ouvrir ajoute ses fichiers à ceux déjà présents, sans rien remplacer.

## Bibliothèques et polices

| Élément | Version | Licence |
| --- | --- | --- |
| [JSZip](https://github.com/Stuk/jszip) | 3.10.1 | MIT ou GPLv3 |
| [lottie-web](https://github.com/airbnb/lottie-web) | 5.12.2 | MIT |
| [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) | 5.2.2 | MIT |
| [webm-muxer](https://github.com/Vanilagy/webm-muxer) | 5.1.4 | MIT |
| [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) (téléchargé à l'usage) | 1.31.1 | MIT |
| [ormbg](https://huggingface.co/onnx-community/ormbg-ONNX) (modèle, téléchargé à l'usage) | | Apache 2.0 |
| [Hugeicons](https://hugeicons.com) (`@hugeicons/core-free-icons`) | 4.5.1 | MIT |
| [Cabinet Grotesk](https://www.fontshare.com/fonts/cabinet-grotesk) (chargée depuis Fontshare) | | ITF Free Font License |
| IBM Plex Mono, Figtree | | SIL OFL 1.1 |

Les textes des licences sont dans `vendor/` et `fonts/`.
