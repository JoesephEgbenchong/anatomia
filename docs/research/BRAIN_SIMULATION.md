# Laboratoire cérébral

La route `/cerveau` réunit deux outils indépendants. L’atlas affiche la géométrie statique de l’encéphale. Le calcul explore la réponse d’une paire théorique de populations à des impulsions rectangulaires. La sélection FMA ou FJ ne change ni les paramètres ni les résultats. Le modèle n’a fait l’objet d’aucune validation clinique ou calibration sur des observations humaines.

## Atlas

Le GLB contient les 59 éléments uniques associés à `FMA50801` dans BodyParts3D 4.0 PART-OF, pour 322 262 triangles et 6 274 988 octets. L’interface expose 19 concepts de la table PART-OF et chaque FJ individuellement. Les noms FJ proviennent des en-têtes OBJ. Les appartenances aux concepts peuvent se recouper. La conversion conserve les coordonnées natives en millimètres et l’ordre des triangles, indexe les paires position/normale exactes et normalise la longueur des normales. La lumière et les matériaux sont choisis pour l’inspection visuelle. Le maillage et ses correspondances n’ont pas fait l’objet d’une revue anatomique indépendante.

Dans la vue du corps, le même fichier est chargé séparément et aligné sur l’enveloppe par les coordonnées source. Les 59 pièces y forment une seule sélection, l’encéphale `FMA50801`. L’exploration détaillée s’ouvre depuis la fiche. Si le chargement du cerveau échoue, l’enveloppe et les autres organes restent utilisables. [Correspondance terminologique FIPAT et FMA](https://ifaa.unifr.ch/Public/TNAEntryPage/auto/part/FR/TAH5257%20P2%20FR.htm).

Vérifier l’archive, l’index, le GLB et le manifeste sous Node 22 depuis la racine du dépôt.

```bash
node scripts/build-bodyparts3d-brain.mjs --check
```

Le script lit les deux ressources épinglées sous `.cache/anatomy-sources/`. Le manifeste donne les SHA-256, le compte de triangles, les bornes, les identifiants FMA/FJ et les noms fournis par la source. [Téléchargements officiels BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), [licence et attribution](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), [manifeste](../../public/assets/anatomy/bodyparts3d-brain.manifest.json).

## Équations et unités

Le solveur utilise les équations 11, 12 et 15 en temps continu de Wilson et Cowan avec deux populations homogènes. Les poids, pentes, seuils et coefficients réfractaires par défaut reprennent le jeu de la figure 4. Les constantes de temps, les conditions initiales et les impulsions du laboratoire constituent un protocole illustratif. [Wilson et Cowan, *Biophysical Journal*, 1972, DOI 10.1016/S0006-3495(72)86068-5](https://pmc.ncbi.nlm.nih.gov/articles/PMC1484078/).

```text
τE dE/dt = −E + (kE − rE E) SE(wEE E − wIE I + P(t))
τI dI/dt = −I + (kI − rI I) SI(wEI E − wII I + Q(t))

LX(x) = 1 / (1 + exp(−aX (x − θX)))
SX(x) = LX(x) − LX(0)
kX    = 1 − LX(0)

P(t) = fondE + amplitudeE × u(t)
Q(t) = fondI + amplitudeI × u(t)
```

Le premier indice d’un poids désigne la source et le second la cible. Les contributions de I portent un signe négatif dans les arguments des sigmoïdes. `E`, `I`, `P`, `Q` et les poids sont sans unité. Les valeurs d’activité relatives au modèle peuvent être signées. `t` et `τ` sont en millisecondes. Une amplitude ou une courbe ne se convertit pas en courant, en hertz, en EEG ni en activité d’une région. Aucune propagation spatiale, mesure d’un sujet ou modélisation de réaction comportementale n’est fournie.

## Conditions de calcul

- `u(t)` vaut 1 sur chaque intervalle `[début, fin)` et 0 ailleurs. La période va d’un début au suivant. Les limites entières en millisecondes coïncident avec la grille d’intégration.
- Le témoin utilise les mêmes conditions initiales, constantes, poids et entrées de fond avec `u(t) = 0`. La lecture au curseur donne `ΔE = E − E_témoin` et `ΔI = I − I_témoin`.
- L’intégration Runge–Kutta d’ordre 4 à pas fixe maintient l’entrée constante sur chacun des intervalles de grille. Le pas est choisi parmi 0,125, 0,25, 0,5 et 1 ms et doit rester inférieur ou égal au dixième de la plus petite constante de temps. La plage du laboratoire est de 100 à 4 000 ms, avec au plus 10 impulsions sans chevauchement.
- L’écart maximal affiché compare les états sur la même grille temporelle à `Δt` et `Δt/2` pour E et I dans l’essai et le témoin. Il fournit un contrôle de sensibilité numérique pour ce protocole. Une faible différence entre les grilles ne démontre ni l’exactitude scientifique ni la stabilité pour d’autres paramètres.
- Le graphique conserve les extrema par groupe d’échantillons lorsque l’espace d’affichage est limité. La lecture au curseur et le CSV utilisent tous les échantillons de la grille, fin de simulation comprise. Les colonnes `input_e_model` et `input_i_model` donnent les entrées de l’essai au temps de la ligne. Les entrées du témoin sont les deux valeurs de fond du protocole.

## Reproduire un calcul

1. Régler la stimulation et les paramètres des populations, puis calculer la réponse.
2. Télécharger le JSON de protocole et le CSV de séries. Le JSON versionne les équations et le solveur par le schéma `anatomia.wilson-cowan.v1` et contient les paramètres, unités et diagnostic. Les deux exports correspondent au dernier calcul. Des moteurs JavaScript différents peuvent introduire de légères différences d’arrondi.
3. Réimporter le JSON dans l’interface ou utiliser la commande ci-dessous avec le chemin du fichier exporté.

## Expérience de référence en ligne de commande

L’expérience compare la réponse d’une paire de populations à une stimulation et à son témoin. Après `npm ci`, lancer les commandes depuis la racine du dépôt avec la version de Node indiquée dans `.nvmrc`.

```bash
npm run research
npm run research -- --preset train
npm run research -- --preset balanced
```

Le calcul reprend le solveur de l’interface. Chaque exécution crée un sous-dossier distinct dans `results/`. Le fichier `protocol.json` contient les paramètres utilisés et le diagnostic recalculé. Le fichier `series.csv` conserve les deux activités, leurs témoins et les entrées à chaque instant. Le fichier `summary.json` précise les versions, les empreintes SHA-256 du solveur et des sorties, le premier instant du maximum de |E − E_témoin| sur la grille et sa valeur.

Pour reproduire le protocole par défaut et comparer les séries sur la même installation, lancer les commandes suivantes. Le premier argument peut aussi pointer vers le fichier JSON exporté dans le laboratoire.

```sh
first=$(npm run --silent research)
second=$(npm run --silent research -- --protocol "$first/protocol.json")
cmp "$first/series.csv" "$second/series.csv"
```

| Protocole | Premier maximum de l’écart absolu E | Valeur arrondie | Écart maximal entre pas |
|---|---:|---:|---:|
| `pulse` | 232 ms | 0,4725943264 | 1,95 × 10⁻⁷ |
| `train` | 225 ms | 0,0539222715 | 4,86 × 10⁻¹¹ |
| `balanced` | 270 ms | 0,0391675160 | 1,48 × 10⁻¹⁰ |

Ces repères proviennent du calcul en version 0.1.0, Node 22.23.1, sur 2 001 échantillons espacés de 0,5 ms. Ils permettent de détecter une régression logicielle. La comparaison entre machines doit tenir compte de l’arrondi. Le test du premier protocole accepte une différence absolue sur l’amplitude inférieure à 5 × 10⁻¹⁰, vérifie le temps du pic et borne l’écart entre pas à 2 × 10⁻⁷. Ces seuils sont propres à cet exemple. Pour citer une expérience, conserver les trois fichiers, la révision Git et tout changement local au solveur.

Le calcul et les exports s’exécutent localement. Les limites de paramètres sont des garde-fous numériques. Les tests comparent notamment le solveur à la réponse analytique de deux populations découplées et vérifient la conservation du témoin, les bornes des impulsions, la comparaison des pas et la réimportation. L’exactitude scientifique des géométries, l’aptitude à une expérience ciblée et l’interprétation biomédicale restent à évaluer par les responsables scientifiques concernés.
