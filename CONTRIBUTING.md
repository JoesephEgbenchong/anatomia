# Contribuer à Anatomia

Issues et pull requests en français ou en anglais sont bienvenues. Pour reproduire une expérience, commencez par le [protocole de référence](docs/research/BRAIN_SIMULATION.md#expérience-de-référence-en-ligne-de-commande).

## Choisir une contribution

- **Anatomie** — préciser le corps, l’identifiant FMA, FJ ou UBERON, la version, le problème et une référence consultable. Indiquer les limites des sources et les éventuelles ambiguïtés de traduction.
- **Modélisation** — fournir une hypothèse, un protocole JSON, un témoin et un critère d’évaluation. Distinguer une observation numérique d’une interprétation biologique.
- **Logiciel** — décrire le parcours, le résultat attendu et le résultat observé. Pour le rendu, inclure navigateur, système, dimensions et capture anonymisée.

## Proposer une modification

1. Créez un fork et une branche ciblée. Utilisez la version de Node indiquée dans `.nvmrc` et lancez `npm ci`.
2. Gardez les résultats locaux dans `results/`. Ajoutez un test de régression si nécessaire. Pour un nouvel asset, joignez licence, attribution, origine, version, SHA-256, procédure de conversion et contrôle d’alignement. [Pipeline](docs/assets/PIPELINE.md).
3. Exécutez `npm run verify` puis ouvrez une pull request vers `main`. Notez les mesures réellement effectuées et les points encore incertains. Un conflit d’intérêts pertinent pour l’étude doit être signalé.
4. Publiez uniquement des données que vous avez le droit de diffuser. Écartez les dossiers patients, identifiants, fichiers de configuration privés et résultats confidentiels. Pour une faille, suivez la [procédure privée](SECURITY.md).

Vous conservez les droits sur vos contributions. En les proposant, vous confirmez avoir le droit de les partager sous la licence applicable, AGPL-3.0-only pour le code original, ou la licence documentée pour une ressource tierce. Les modifications du dépôt officiel suivent la [gouvernance du projet](GOVERNANCE.md).
