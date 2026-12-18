# Atlas cellulaire

L’onglet **Cellules** de l’explorateur relie le cœur et le cerveau à deux échantillons de microscopie humaine. Les repères suivent les organes BodyParts3D pendant la rotation du corps. Le choix d’un échantillon ouvre un maillage à l’échelle du micromètre dans le même viewer. La provenance et les dimensions sont consultables sur sa fiche. Les maillages cellulaires se chargent à la demande.

| Échantillon | Origine et identifiant | Triangles source → web | Licence du GLB |
|---|---|---:|---|
| Cardiomyocyte du ventricule gauche | Greiner et al., v3, `human/test/labels/160129_2.nrrd`, label 315 | 780 268 → 48 000 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Neurone pyramidal du cortex temporal | H01, `20210601/c3`, segment `5390777283`, LOD 1 | 3 380 526 → 128 495 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Le cardiomyocyte est extrait d’une annotation de microscopie confocale. Le label reste à l’intérieur du volume et contient 4 487 250 voxels. La taille isotrope de 0,2 µm par voxel est celle indiquée au tableau 1 de l’article pour le jeu humain correspondant. [Données v3](https://doi.org/10.5281/zenodo.16362349) · [Article](https://doi.org/10.1113/JP288557).

Le neurone correspond au segment affiché dans l’état officiel de la figure 2D. Le modèle présente les prolongements reconstruits dans le volume acquis. Les limites du volume et les erreurs de segmentation peuvent affecter leur continuité. [État de la figure 2D](https://storage.googleapis.com/h01-release/assets/neuroglancer_states/20210601/figs/fig2d.json) · [Données H01](https://h01-release.storage.googleapis.com/data.html) · [Article](https://doi.org/10.1126/science.adk4858).

Les repères indiquent un contexte anatomique. Les deux prélèvements sont indépendants du corps de référence BodyParts3D. Les dimensions affichées sont les côtés de la boîte englobante du maillage web dans ses axes sources. La couleur est un choix de visualisation. Les données servent à l’observation pédagogique et les modèles sont sans validation médicale pour cet usage.

## Reproduction

Depuis la racine du dépôt, avec Node 22, les dépendances npm du lockfile et Python 3.13 dans un environnement virtuel.

```sh
python -m pip install numpy==2.5.5 scipy==1.18.1 scikit-image==0.25.2 pynrrd==1.1.3 cloud-volume==12.16.2 remotezip==0.12.6
python scripts/prepare-cell-meshes.py --fetch
node --max-old-space-size=4096 scripts/build-cell-atlas.mjs --check
npm test
```

Le script Python vérifie les SHA-256, décode la segmentation cardiaque (environ 1 Gio pour le volume) et convertit le neurone de nanomètres en micromètres. Le cache d’acquisition reste local. Le script Node construit les GLB à partir des surfaces centrées et simplifiées. Il utilise un facteur racine de 10⁻⁶ pour exprimer les distances en mètres dans glTF. Enlever `--check` régénère les fichiers publiables et le manifeste.

Le [manifeste](../../public/assets/anatomy/cells/manifest.json) consigne les dérivations, identifiants, dimensions, poids, métriques de simplification et SHA-256. Les GLB sont distribués avec leur [avis de licence](../../public/assets/anatomy/LICENSE.md#human-microscopy-cell-models).

## Vérification

- L’acquisition depuis un cache vide et la reconstruction des GLB avec `--check` ont réussi.
- Le typecheck, le lint, les 39 tests Vitest et le build statique ont réussi avec Node 22.
- Dans Firefox sur macOS, les deux repères ouvrent les échantillons et le retour restaure la vue du corps. Dans Chrome, la rotation déplace les ancrages, les interactions modifient le rendu du canvas, et le bouton de reprise charge un maillage après un échec réseau provoqué.
- En émulation tactile Chrome, le repère du cerveau et sa fiche sont utilisables. La disposition des commandes a été vérifiée aux largeurs de 320, 390 et 768 px en français, anglais et allemand.
