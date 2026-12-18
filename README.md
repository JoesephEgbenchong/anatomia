# Anatomia

[![CI](https://github.com/jessicaNono/anatomia/actions/workflows/ci.yml/badge.svg)](https://github.com/jessicaNono/anatomia/actions/workflows/ci.yml)
[![Code AGPLv3](https://img.shields.io/badge/code-AGPLv3-176277)](LICENSE)

**Atlas anatomique 3D et laboratoire de modélisation numérique.** Explorez un organe dans son corps de référence, retrouvez les données dont il provient et reproduisez une expérience de dynamique neuronale.

[Explorer l’atlas](https://anatomia.filparty.com/) · [Ouvrir le laboratoire](https://anatomia.filparty.com/cerveau) · [Contribuer](CONTRIBUTING.md) · [Citer le logiciel](CITATION.cff)

![Vue anatomique de référence et détail du thorax, dérivés de BodyParts3D](public/share/anatomia-atlas-v1.jpg)

*Anatomia is an open-source research and teaching project. Inspect 3D anatomy in context, trace source meshes and rerun a Wilson–Cowan experiment with a matched control. The interface supports French, English and German. Contributions in English and French are welcome.*

## Reproduire une expérience

Avec Node 22 et npm, depuis la racine du dépôt, lancez le calcul de référence sur 1 000 ms.

```sh
npm ci
npm run research
```

Le terminal affiche le dossier créé dans `results/`. Vous y trouverez le protocole JSON réimportable, les séries CSV avec témoin et un résumé contenant les empreintes SHA-256. Pour le protocole par défaut, le premier maximum de l’écart absolu entre la population excitatrice stimulée et son témoin survient à **232 ms** sur la grille de calcul. Cette valeur sert de repère de reproduction numérique. [Équations, hypothèses et comparaison de trois protocoles](docs/research/BRAIN_SIMULATION.md).

## Explorer en local

```sh
git clone https://github.com/jessicaNono/anatomia.git
cd anatomia
nvm use
npm ci
npm run dev
```

Ouvrez [l’atlas](http://localhost:3000/) ou [le laboratoire](http://localhost:3000/cerveau). La version exacte de Node est indiquée dans [`.nvmrc`](.nvmrc). Les GLB sont inclus et les calculs s’exécutent localement. Un navigateur avec WebGL 2 permet de manipuler la scène. Les premières commandes de calcul fonctionnent aussi sans navigateur.

| Question | Où commencer |
| --- | --- |
| Comment situer une structure et retrouver ses identifiants ? | [Atlas en contexte et conversion](docs/assets/PIPELINE.md) · [catalogues](public/assets/anatomy/README.md) |
| Quels os sont individualisés et comment sont produits les profils adultes ? | [Squelette et morphologie](docs/anatomy/SKELETON_AND_MORPHOLOGY.md) |
| D’où proviennent les cellules affichées ? | [Microscopie et changements d’échelle](docs/anatomy/CELL_ATLAS.md) |
| Comment vérifier une réaction à une impulsion ? | [Modèle, témoin et précision numérique](docs/research/BRAIN_SIMULATION.md) · [solveur](src/features/brain-lab/simulation.ts) |

Les références anatomiques représentent des spécimens distincts et leur couverture varie selon les régions. Les animations cardiaques et circulatoires sont illustratives. Les calculs du laboratoire portent sur deux populations théoriques indépendantes de la géométrie affichée. La validation clinique reste à établir. Les documents de jalons décrivent l’état du projet au moment de leur rédaction.

## Participer à la recherche

Trois questions se prêtent à des contributions vérifiables.

- **Anatomie** — quels repères possèdent une correspondance concordante chez deux réviseurs indépendants ? Indiquer les versions des atlas et compter séparément les structures absentes ou ambiguës.
- **Calcul** — comment le pas d’intégration influe-t-il sur l’amplitude et l’instant du pic ? Comparer les mêmes entrées et les mêmes instants d’échantillonnage.
- **Ergonomie** — comment le cadrage d’une région influe-t-il sur la localisation d’un organe ? Définir les tâches, les critères d’erreur et le protocole d’évaluation avant toute collecte.

[Proposer une étude](https://github.com/jessicaNono/anatomia/issues/new?template=research.yml) · [Guide de contribution](CONTRIBUTING.md) · [Gouvernance](GOVERNANCE.md) · [Sécurité](SECURITY.md)

## Vérifier et construire

```sh
npm run verify
ANATOMIA_STATIC_EXPORT=1 npm run build
```

La première commande effectue le contrôle TypeScript, les tests Vitest, le lint et la compilation Next.js. La seconde produit un export statique dans `out/`. Le code est organisé par domaine dans [src/features](src/features). Les contrôles d’intégrité utilisent les modèles distribués. La régénération facultative demande les archives source indiquées dans le [pipeline](docs/assets/PIPELINE.md).

Pour un test sur le réseau local, renseignez le nom d’hôte supplémentaire dans `ANATOMIA_DEV_HOST` dans `.env.local`. Pour diffuser une version modifiée, définissez `NEXT_PUBLIC_ANATOMIA_SOURCE_URL` avant la compilation afin que les deux vues renvoient vers le code correspondant. Les variables préfixées par `NEXT_PUBLIC_` sont publiques.

## Licence et citation

Le code original et la documentation originale d’Anatomia sont distribués sous [GNU AGPL v3 uniquement](LICENSE). © 2026 jessicaNono et les contributeurs d’Anatomia. L’utilisation commerciale est autorisée sous cette licence. En particulier, si vous modifiez le logiciel et que des personnes interagissent avec cette version à distance, vous devez leur proposer un accès gratuit au code source correspondant selon la section 13.

Les données, leurs dérivés, les aperçus et les composants tiers gardent leurs propres licences. Le [registre des attributions](public/assets/anatomy/LICENSE.md) détaille les conditions, notamment le partage à l’identique pour le cardiomyocyte. BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [Source BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html).

Pour une publication, citez [la version du logiciel](CITATION.cff), le commit, les sources anatomiques effectivement utilisées et, pour une simulation, le modèle et le protocole. [Wilson et Cowan, 1972](https://doi.org/10.1016/S0006-3495%2872%2986068-5).
