# Statut final d'autorisation M1

Date : 2026-11-21  
Branche évaluée : `codex/m1-authorization-dossier`  
Périmètre : préparation documentaire et infrastructure uniquement

## Sémantique

- `VERIFIED` : fait contrôlé par une preuve technique exécutée et référencée.
- `APPROVED` : décision explicitement acceptée par l'autorité responsable.
- `PENDING` : proposition ou contrôle préparé, en attente d'exécution/décision.
- `BLOCKED` : condition obligatoire impossible à fermer sans personne, preuve ou ressource externe.

`VERIFIED` ne signifie pas `APPROVED`. Une spécification peut être vérifiée comme présente tout en
restant non approuvée.

## Tableau de gouvernance

| Condition | Statut | Preuve | Responsable de fermeture |
|---|---|---|---|
| BodyParts3D 4.0 source principale | APPROVED | ADR-0003 + décisions de principe | Gouvernance |
| Cœur M0 et 83 meshes conservés | APPROVED | manifest, GLB SHA, registre | Gouvernance |
| Licence/attribution BodyParts3D | VERIFIED | registre + notice CC BY 4.0 | Référent licences |
| Archive source reproductible | VERIFIED | taille, SHA-256, `unzip -t` réussi | Responsable build assets |
| Interdiction NIH licence inconnue | APPROVED | ADR-0003 + registre | Gouvernance |
| Z-Anatomy limité aux imports ciblés | APPROVED | ADR-0003 | Gouvernance/licences |
| Principe du mapping indépendant | APPROVED | décision de principe | Gouvernance |
| Plan et schéma de mapping | VERIFIED | `SEMANTIC_MAPPING_PLAN.md` | Tech lead |
| Mapping effectif des 83 meshes | PENDING | non implémenté, hors mission | Futur M1 après GO |
| Contrats viewer clarifiés | VERIFIED | états, erreurs, disposal et interfaces documentés | Tech lead |
| Contrats viewer acceptés | PENDING | approbation non fournie | Architecture |
| Protocole de performance reproductible | VERIFIED | LOAD/ORBIT/INTERACT/MEMORY documentés | Performance/QA |
| Budgets de performance | PENDING | seuils proposés, aucune approbation ni mesure M1 | Produit + tech lead |
| Inventaire appareils | PENDING | template créé, zéro appareil réel `VERIFIED` | QA/Produit |
| Plan tests sélection/navigation/caméra/erreurs/visuel | VERIFIED | matrice et scénarios documentés | QA lead |
| Plan de tests approuvé | PENDING | décision QA non fournie | QA lead |
| CI Node 22 déclarée | VERIFIED | `.github/workflows/ci.yml` inspecté localement | DevOps |
| CI GitHub réellement exécutée | PENDING | aucun run GitHub observé dans cette mission | DevOps |
| Responsable anatomique désigné | BLOCKED | procédure prête, aucune nomination | Sponsor gouvernance |
| Checklist anatomique approuvée | BLOCKED | dépend du responsable nommé | Responsable anatomique |
| Corps accepté scientifiquement | BLOCKED | aucune revue signée | Responsable anatomique |
| Cœur accepté pour coupe M2 | BLOCKED | inspection détaillée non exécutée | Expert cardiaque |
| Modèle déformable M3 | BLOCKED | besoin/licence/validation externes | Scientifique + licences + produit |

## Mise à jour M0.2 — corps complet

| Condition | Statut | Preuve | Responsable de fermeture |
|---|---|---|---|
| M0.1 accepté avec preuves conservées | APPROVED | décision du 2026-11-21 + rapports de validation | Gouvernance |
| Candidat corps PART-OF `FMA20394` identifié | VERIFIED | tables officielles, 1 258 éléments uniques | Build assets |
| Licence BodyParts3D applicable au candidat | VERIFIED | registre et page officielle CC BY 4.0 | Référent licences |
| Sélection finale du corps complet | PENDING | inspection géométrique de l'archive non exécutée | Architecture + anatomie |
| Qualité anatomique du corps | BLOCKED | responsable non nommé, revue non réalisée | Sponsor + anatomiste |
| Mapping corps ↔ cœur M0 ↔ futur cœur animé | PENDING | contrat M0.2 préparé, équivalence non mesurée | Anatomie + 3D |
| Variantes LOD conformes | BLOCKED | aucun dérivé corps créé ni mesuré ; budgets non approuvés | Performance + anatomie |
| Composition visuelle corps complet | PENDING | spécification M0.2, pas une implémentation | Produit/design |
| Tests viewer corps complet | PENDING | critères préparés, non exécutés | QA |

## Contrôles réellement exécutés

- Archive BodyParts3D : téléchargement propre et `unzip -t` réussi le 2026-11-21.
- GLB M0 : inspection antérieure, 83 meshes, zéro animation et zéro bone.
- Avec Node 22.23.1 et npm 10.9.8 : `npm ci`, typecheck, 1 test Vitest, lint et build réussis le
  2026-11-21 lors de cette finalisation.
- Syntaxe YAML du workflow parsée localement avec succès ; CSV QA contrôlé structurellement.
- Manifestes JSON et `git diff --check` réussis pendant la préparation précédente.

La présence du workflow est vérifiable localement ; son exécution distante ne l'est pas tant qu'aucun
run GitHub n'a été observé. Elle reste `PENDING` au niveau opérationnel.

## Conditions fermées

- Choix et règles de licence des sources.
- Provenance binaire du cœur M0.
- Runtime Node 22 et lockfile.
- Clarification des interfaces, erreurs, états et ownership GPU.
- Méthode de mesure et couverture de tests proposées.
- Infrastructure CI déclarée dans le dépôt.

## Conditions bloquées ou en attente

- nomination et mandat du responsable anatomique ;
- revue scientifique signée du corps et inspection du cœur ;
- approbation des contrats, budgets et plan de tests ;
- inventaire d'appareils réels ;
- première exécution réussie de la CI distante ;
- mesures réelles, impossibles avant appareil et scénario approuvés.

## Décisions humaines restantes

1. Le sponsor nomme-t-il un responsable anatomique selon la procédure ?
2. Architecture approuve-t-elle les contrats et la machine d'états ?
3. Produit/QA approuvent-ils profils, appareils et seuils de performance ?
4. QA approuve-t-il matrice et critères de régression visuelle ?
5. DevOps exige-t-il des protections de branche/checks obligatoires supplémentaires ?
6. Qui accorde une dérogation, et pour quelle durée, lorsqu'un budget est dépassé ?

## Recommandation

**NO-GO pour le développement fonctionnel M1.**

La préparation documentaire et CI est prête pour revue, mais plusieurs conditions obligatoires sont
`BLOCKED` ou `PENDING`. Le GO exige une décision explicite après nomination anatomique, approbation des
contrats/budgets/tests, inventaire QA réel et preuve d'un run CI réussi. Aucun statut ne vaut validation
médicale.

M0.2 ne change pas ce verdict. Le candidat PART-OF est vérifié au niveau des métadonnées, mais la
géométrie du corps, ses LOD, son mapping inter-assets et sa revue scientifique restent ouverts.

