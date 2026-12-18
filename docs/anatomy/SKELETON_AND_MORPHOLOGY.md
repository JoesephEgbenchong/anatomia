# Squelette et morphologie adulte

Le viewer d’accueil propose les modes **Organes**, **Squelette** et **Morphologie** et un sélecteur du corps de référence. Les trois modes partagent la scène WebGL. Dans **Organes**, le contrôle **Os dans le corps** superpose le sous-ensemble squelettique de BodyParts3D à la peau et aux organes du corps d’origine. Les profils saisis sont traités localement dans le navigateur.

## Superposition dans le corps d’origine

Le GLB associe les 138 éléments du composé officiel *skeleton (in vivo)* (FMA23876), dont des cartilages et des disques, et 18 os longs ou os du pied identifiés dans le composé du corps FMA20394. Les 156 éléments conservent leurs identifiants FJ et les coordonnées natives de l’archive BodyParts3D 4.0 PART-OF utilisée pour le corps d’origine. La simplification utilise un réglage cible de 0,7 mm et conserve les limites ouvertes. Le contrôle automatisé vérifie que chaque boîte englobante est contenue dans celle de l’enveloppe. La superposition fournit des repères anatomiques partiels, avec une sélection détaillée des références femme/homme dans le mode **Squelette**. [Manifeste de la superposition](../../public/assets/anatomy/bodyparts3d-skeletal-overlay.manifest.json) · [Archive officielle BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html).

## Squelettes

Les deux modèles proviennent du même ensemble BoneHub. Les profils enregistrés sont 39 ans, 180 cm et 90 kg pour la référence masculine, et 59 ans, 157 cm et 88 kg pour la référence féminine. Ce sont les mesures documentées par la source. La différence de géométrie entre les deux sujets peut refléter plusieurs facteurs individuels. La sixième vertèbre lombaire du sujet féminin est une variante du spécimen. [Description et limites de BoneHub](https://huggingface.co/datasets/BoneHub/visible-human-3d-models/blob/9cdfccfc74a42ea657c2adf055513e6371239f49/README.md) · [Publication source du Visible Human](https://doi.org/10.1038/s41597-022-01905-2).

L’application expose tous les libellés de la version épinglée, 142 pour la référence masculine et 143 pour la féminine. La couverture s’étend du crâne aux pieds. Les phalanges sont regroupées par doigt ou orteil, le maxillaire avec le crâne et le coccyx avec le sacrum. Les coudes sont incomplets dans le scan, l’hyoïde est absent et les osselets de l’oreille ne disposent pas de segments séparés. Une couverture des 206 os individuellement exige des segmentations additionnelles vérifiées.

Les GLB pèsent environ 6,02 et 6,73 Mo. Ils conservent le repère natif en millimètres. La simplification conserve les limites ouvertes et utilise une erreur cible de 0,6 mm dans Meshopt. Cette valeur est un réglage de conversion géométrique. Les identifiants sont propres à BoneHub. [Manifeste](../../public/assets/anatomy/visible-human-skeleton.manifest.json).

## Morphologie

La vue paramétrique utilise Anny 0.6.2 avec ses maillages adultes. Les bornes de saisie sont 18 à 90 ans, 140 à 210 cm et 25 à 230 kg. La plage de poids effectivement réalisable dépend de la référence, de l’âge et de la taille. La vue affiche le poids estimé et signale tout ajustement à la borne réalisable. [Publication d’Anny et calibration](https://arxiv.org/html/2511.03589v3) · [Paramétrage des formes](https://naver.github.io/anny/build/shape_parameterization.html).

Le calcul interpole la forme de repos à partir de la calibration d’âge des auteurs. Il met à l’échelle la hauteur de la surface. Il recherche ensuite un paramètre de corpulence en comparant la masse visée à celle estimée à partir du volume à une densité fixe de 980 kg/m³, selon la convention d’Anny. Le coefficient Anny de musculature est fixé à 0,125 pour obtenir une plage de corpulence exploitable. Ce choix n’est lié à aucune mesure physiologique. Des personnes avec les mêmes mesures peuvent avoir des morphologies différentes. Le calcul s’applique uniquement à la surface paramétrique. [Manifeste et calibration](../../public/assets/anatomy/anny-adult.manifest.json).

## Reproduction

```sh
python3 scripts/fetch-bonehub-stl.py
node scripts/build-bonehub-skeleton.mjs --check
# Archive BodyParts3D 4.0 PART-OF et table déjà utilisées par le pipeline d’organes
node scripts/build-bodyparts3d-skeletal-overlay.mjs --check
# Dans un environnement Python dédié avec anny==0.6.2 et torch==2.15.0
python scripts/build-anny-morphology.py --check
```

Le premier script récupère uniquement les 285 STL de la version épinglée, vérifie les tailles et les SHA-256 et conserve les entrées hors Git. Omettre `--check` pour reconstruire les fichiers. Le générateur Anny compare l’interpolation à une évaluation indépendante de la grille exportée. Les vérifications de la plateforme contrôlent les GLB, les libellés, les paramètres de stature et de masse et le choix de l’élément sélectionné. [Attributions](../../public/assets/anatomy/LICENSE.md).
