# ADR-0003 : BodyParts3D est la source principale de M1

- Statut : accepté par la gouvernance, autorisation technique M1 encore conditionnelle
- Date : 2026-11-21
- Remplace pour M1 : ADR-0001

## Contexte

M0 a confirmé que BodyParts3D 4.0 fournit un modèle masculin adulte, des meshes OBJ atomiques, des
identifiants FMA et des relations IS-A/PART-OF. La licence officielle courante est CC BY 4.0. Le jeu
Z-Anatomy est plus riche mais agrège des contributions aux obligations hétérogènes. Les licences NIH 3D
sont propres à chaque entrée.

## Décision

BodyParts3D 4.0 est la source anatomique principale de M1. Tout asset intégré doit être relié à la
version 4.0, à l'archive source, à son empreinte, aux identifiants FMA/BodyParts3D et à la notice
d'attribution officielle.

Z-Anatomy est uniquement une source secondaire ciblée. Aucun import n'est permis sans fiche par asset
confirmant auteur, objet exact, licence, obligations ShareAlike, modifications et compatibilité avec la
distribution envisagée.

NIH 3D reste interdit tant que la licence de l'entrée et du fichier exact n'est pas confirmée.

## Conséquences

- Le code applicatif peut rester sous sa propre licence ; les notices des données restent adjacentes aux
  assets et dans le registre.
- Le modèle M0 du cœur est conservé comme dérivé technique non approuvé médicalement.
- M1 ne peut commencer qu'après satisfaction des critères du dossier d'autorisation.
- M2 dépend d'une inspection anatomique du cœur ; M3 dépend d'un modèle déformable distinct.

## Critères de révocation

Cette décision doit être réexaminée si la licence officielle change, si l'archive ne peut plus être
reproduite, si une revue anatomique révèle des défauts incompatibles avec le MVP ou si les budgets de
performance ne peuvent pas être atteints avec une stratégie LOD raisonnable.

