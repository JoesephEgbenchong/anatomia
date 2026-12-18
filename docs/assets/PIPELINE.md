# Reproducible BodyParts3D heart pipeline

This M0 pipeline is intentionally separate from application code. Source archives stay out of Git.

1. Read the current provider licence before every refresh.
2. Download `partof_BP3D_4.0_obj_99.zip` and `partof_element_parts.txt` from the official release page.
3. Record retrieval date and SHA-256 in `public/assets/anatomy/manifest.json`.
4. Run `scripts/build-bodyparts3d-heart.sh` with the archive, output and index paths.
5. Inspect the GLB visually and with `assimp info`; do not infer anatomical correctness from a successful conversion.

Verified M0/M1-gate inputs retrieved 2026-11-21:

- `partof_BP3D_4.0_obj_99.zip`: 64,888,505 bytes; SHA-256
  `9fbc713fffeee924a5a657d9813d84d7eb957bded63adb854931dd5e3eb61c97`; `unzip -t` passed.
- `partof_element_parts.txt`: SHA-256
  `3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea`.

The converter preserves one named scene node per BodyParts3D element so later selection experiments
can address structures independently. It does not create a rig, morph target, or medically validated
material. Those absences are deliberate M0 limits.

The heart inspector uses a mapping of 83 individual FJ meshes and 17 FMA groups from the
verified PART-OF element table. Some groups share meshes. FJ identifiers denote source geometry
and are available individually without assigning them anatomical names. From the repository root,
run `node scripts/map-heart-parts.mjs --check` to compare the generated mapping with the cached source
and the distributed heart GLB. Omit `--check` to regenerate the JSON after verifying the source.
The body subset contains a single mesh for the stomach, each kidney and the bladder.

The organ inspector loads `bodyparts3d-organ-context.glb` on entry. It groups 20 unmodified geometries
by 13 source FMA concepts. Each view distinguishes the primary organ from independently selectable
neighbors. The stomach, kidneys and bladder still have one mesh each.
Run `node scripts/build-bodyparts3d-organ-context.mjs --check` to verify the generated asset and its
adjacent manifest against the pinned source archive and index. Omit `--check` to regenerate both files.

The brain atlas loads `bodyparts3d-brain.glb` on entry. It preserves the 59 FJ meshes of
`FMA50801` (322,262 triangles) in native coordinates, with exact position/normal indexing
and unit-length normals. The adjacent manifest records the pinned input hashes and the selectable
PART-OF concepts. Run `node scripts/build-bodyparts3d-brain.mjs --check` under Node 22 to verify
both outputs. [Brain atlas and simulation notes](../research/BRAIN_SIMULATION.md).

## Systèmes du corps et circulation

Le viewer d’accueil charge une couche à la fois avec l’enveloppe corporelle de 397 ko. Le [manifeste des systèmes](../../public/assets/anatomy/systems/manifest.json) donne la répartition des 2 234 maillages, les FMA source et les identifiants FJ. Il enregistre les groupes de recherche déduits des tables de composition. Ces liaisons aident à retrouver des éléments associés au foie ou aux poumons, dont les surfaces sont partielles dans ces données.

La génération retient les coordonnées natives et compare le contenu de tous les sommets communs aux deux archives. Les simplifications verrouillent les bords. Les matériaux servent à lire les couches. L’enveloppe, le modèle original du cœur et les autres références sont disponibles dans leurs vues existantes.

Pour reproduire les fichiers, placer `isa_BP3D_4.0_obj_99.zip`, `isa_element_parts.txt`, `partof_BP3D_4.0_obj_99.zip` et `partof_element_parts.txt` dans `.cache/anatomy-sources`. Les sommes SHA-256 sont vérifiées par le script. [Téléchargements BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html).

```bash
python3 -m pip install remotezip==0.12.6 tifffile==2026.11.26 numpy==2.5.5 scipy==1.18.1 scikit-image==0.25.2
python3 scripts/prepare-erythrocyte.py
node scripts/build-bodyparts3d-systems.mjs --check
```

Exécuter Python dans un environnement virtuel et utiliser Node 22 avec les dépendances du lockfile. Omettre `--check` pour régénérer les GLB, le manifeste et les trajets. Le prétraitement télécharge uniquement le membre TIFF expérimental et contrôle sa somme SHA-256. Le modèle d’hématie est normalisé puis agrandi à l’écran pour illustrer le déplacement. [Fiche du volume de microscopie](https://doi.org/10.5281/zenodo.7031924).

Les trajets sont des polylignes issues de sections des maillages BodyParts3D. Les liaisons entre pièces, le passage par les valves et les échanges capillaires sont schématisés. La lecture parcourt le cœur droit, l’artère pulmonaire et les veines pulmonaires jusqu’au cœur gauche, puis l’aorte et les veines du retour systémique. La vitesse et la couleur illustrent le mouvement et l’oxygénation relative. Il s’agit d’une visualisation pédagogique. [Circulatory Pathways, OpenStax](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways).

## Atlas 3D du corps

La vue Atlas 3D indexe 2 234 pièces BodyParts3D et 133 surfaces de dix références HRA. Les repères organisent l’accès par région. La recherche interroge le catalogue complet par nom ou identifiant et les sélections réutilisent le canvas d’accueil. Les ensembles BodyParts3D reprennent les adhésions IS-A et PART-OF et, pour la navigation vers les sous-ensembles, les relations PART-OF entre concepts modélisés. Les repères de la liste de gauche servent à la navigation. Les correspondances FMA et UBERON sont celles des tables publiées. Les nœuds HRA sans correspondance conservent leur nom technique d’origine.

Les nouvelles références couvrent les lobes et les bronches, le foie et ses segments, un genou, un ganglion mésentérique, une amygdale palatine, l’utérus, les deux ovaires et les deux trompes. Le viewer conserve chaque modèle HRA dans son propre repère après conversion d’unités et d’axes. Le corps BodyParts3D, les profils d’enveloppe et les références HRA correspondent à des sources distinctes. La couverture des systèmes varie selon les données disponibles.

L’index est demandé à l’ouverture de l’Atlas. Il réutilise les GLB existants par couche pour BodyParts3D et charge le GLB individuel d’une référence HRA à son ouverture. Les vues composées BodyParts3D fusionnent temporairement les triangles par couche, avec une correspondance des triangles vers leurs identifiants de sélection. Les vues HRA conservent leurs matériaux par pièce. L’ouverture des poumons, du foie et du genou privilégie les volumes utiles au cadrage. Leurs autres pièces restent sélectionnables dans la fiche.

Avec les GLB Systèmes disponibles, placer `partof_inclusion_relation_list.txt` à côté des tables de composition dans `.cache/anatomy-sources`. Générer ou contrôler le catalogue et les nouveaux modèles depuis la racine du dépôt sous Node 22.

```bash
node scripts/build-body-exploration.mjs --download
node scripts/build-body-exploration.mjs --check
```

Les versions HRA et les empreintes des fichiers source sont épinglées dans `scripts/body-exploration-hra.json`. `--download` récupère les trois fichiers d’une référence seulement s’ils manquent au cache. `--check` compare les sorties octet par octet. [Objets de référence HRA](https://humanatlas.io/3d-reference-library), [catalogue d’exploration](../../public/assets/anatomy/exploration/catalog-v1.json).

### Corps féminin et masculin en contexte

L’accueil de l’atlas utilise les assemblages HRA United v1.10 du Visible Human. Les deux catalogues contiennent 948 surfaces pour la référence féminine et 918 pour la référence masculine. La sélection du corps charge son enveloppe et son aperçu de 451 ou 453 pièces, puis les couches détaillées à la demande. Les filtres et résultats suivent la référence active. Le choix BodyParts3D donne accès à son propre corps et à ses 2 234 pièces natives. [Assemblage féminin](https://purl.humanatlas.io/ref-organ/united-female/v1.10), [assemblage masculin](https://purl.humanatlas.io/ref-organ/united-male/v1.10).

Le générateur applique les matrices de l’assemblage source, puis convertit les axes et les unités pour le viewer. Il contrôle que le centre de chaque pièce de l’aperçu se situe dans les bornes du corps correspondant. La sélection conserve l’enveloppe et la position des pièces. Les commandes de zoom régional et d’isolation modifient le cadrage et la visibilité. Le rendu associe les triangles regroupés par matériau à leurs identifiants source pour conserver la sélection et les annotations.

Les structures reproductrices suivent le contenu de chaque assemblage. Les huit surfaces du placenta sont exclues de la présentation du corps féminin hors grossesse. La référence masculine HRA comprend la prostate et les voies génitales, avec une couverture variable selon l’organe. Les bras, le squelette périphérique et certains organes digestifs sont incomplets dans les assemblages HRA. Les données de BodyParts3D restent consultables dans leur repère natif. L’atlas est pédagogique.

```bash
node --max-old-space-size=4096 scripts/build-visible-human-context.mjs --download
node --max-old-space-size=4096 scripts/build-visible-human-context.mjs --check
```

Les fichiers source restent dans `.cache/anatomy-sources/hra`. Le générateur contrôle la licence et la version de chaque objet, les URLs déclarées et les SHA-256 des modèles et tables. [Catalogue féminin](../../public/assets/anatomy/visible-human/female-v1.10.json), [catalogue masculin](../../public/assets/anatomy/visible-human/male-v1.10.json).
