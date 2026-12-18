# Gouvernance d’Anatomia

Le dépôt de référence est [jessicaNono/anatomia](https://github.com/jessicaNono/anatomia).
Sa propriétaire, [@jessicaNono](https://github.com/jessicaNono), décide de la feuille de route, des fusions, des accès en écriture, des versions et des déploiements officiels. Les publications scientifiques engagent leurs auteurs.

## Soumettre et décider

1. Pour une nouvelle étude ou une modification de modèle, ouvrir une proposition avec une question, un comparateur et une mesure vérifiable. Les corrections limitées peuvent venir directement en pull request.
2. Faire relire le code et les preuves. Toute modification d’une correspondance anatomique doit identifier les versions, les structures et les sources touchées. La personne responsable peut demander une expertise indépendante ou différer une décision.
3. Les changements de `main` passent par une pull request et les contrôles CI. La propriétaire statue sur les contributions externes et peut fusionner ses propres changements après les contrôles. Les motifs de rejet ou d’acceptation sont consignés dans la discussion.
4. La propriétaire publie les versions après vérification des licences et des résultats. Mettre à jour ensemble la version npm, le lockfile, la citation et le lien vers le code correspondant. Publier depuis le commit vérifié. Le déploiement du site est une opération distincte.

## Niveau de preuve

Les contrôles logiciels établissent des propriétés précises comme l’intégrité d’un GLB ou la reproduction d’une série. Toute mention de validation scientifique exige une revue datée indiquant la compétence du réviseur, son périmètre, la version étudiée, les réserves et les éventuels conflits d’intérêts. Une fusion ne vaut pas validation clinique. [Grille de revue anatomique](docs/validation/ANATOMICAL_REVIEW_CHECKLIST.md).

## Droits et indépendance

Les contributeurs conservent leurs droits et accordent les licences correspondant à leurs contributions. Tout changement de licence doit respecter les droits existants. L’AGPL autorise les forks et l’usage commercial sous ses conditions. Les forks peuvent suivre une gouvernance indépendante. Merci d’identifier clairement leur origine et leur responsable pour éviter toute confusion avec le site officiel. [Licence du logiciel](LICENSE) · [Données et attributions](public/assets/anatomy/LICENSE.md).
