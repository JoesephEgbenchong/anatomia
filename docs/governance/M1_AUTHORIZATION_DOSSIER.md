# Dossier d'autorisation M1

Date : 2026-11-21

## Portée autorisée avant M1

Ce dossier couvre la provenance, la revue anatomique, le mapping sémantique, les contrats du viewer,
les budgets de performance et le plan de tests. Il n'autorise aucune fonctionnalité M1.

## Décisions acquises

- BodyParts3D 4.0 est la source principale M1 (`ADR-0003`).
- Z-Anatomy est limité aux imports ciblés et audités.
- Aucun asset NIH 3D sans licence confirmée.
- Le cœur M0 et ses 83 meshes sont conservés sans revendication d'approbation médicale.
- Le cœur déformable de M3 sera un asset distinct.
- Node 22 LTS est la version de référence ; `package-lock.json` est obligatoire.

## Contrôles préalables à l'ouverture de M1

Le statut détaillé et normatif est maintenu dans `M1_AUTHORIZATION_STATUS.md`. `VERIFIED` et
`APPROVED` ne sont pas interchangeables.

| Condition | Preuve attendue | État |
|---|---|---|
| Source M1 décidée | ADR-0003 accepté | Vérifié |
| Licence et attribution BodyParts3D enregistrées | Registre + notice adjacente | Vérifié |
| Archive officielle reproductible | SHA-256 d'un téléchargement propre et test ZIP | Vérifié |
| Responsable de validation anatomique nommé | Nom, rôle, périmètre et procédure de signature | Bloqué — expertise externe |
| Checklist anatomique approuvée | Version signée par le responsable | Bloqué — expertise externe |
| Mapping minimal défini | Schéma, règles d'identifiants, statuts et tests | Vérifié au niveau spécification |
| Contrat du viewer approuvé | Interfaces et erreurs documentées | À approuver |
| Appareils de référence disponibles | Inventaire matériel/navigateur réel | Bloqué — décision produit/QA |
| Budgets de performance approuvés | Seuils M1 et méthode de mesure | À approuver |
| Plan de tests M1 approuvé | Matrice automatisée et critères d'échec | À approuver |
| Runtime CI | Node 22 LTS + `npm ci` | Workflow ajouté ; exécution distante non vérifiée |

## Verdict actuel

**M1 n'est pas encore autorisé.** La provenance binaire est vérifiée et les documents techniques sont
prêts à être approuvés, mais le
responsable de revue anatomique, le parc de référence et les approbations des contrats/budgets/tests
restent nécessaires. Aucun développement fonctionnel M1 ne doit commencer avant mise à jour explicite
de ce tableau et décision de gouvernance.

## Vérifications du dossier

Exécutées le 2026-11-21 avec Node 22.23.1 :

| Contrôle | Résultat |
|---|---|
| Manifest et `package.json` parsables | Réussi |
| `git diff --check` | Réussi |
| `npm run typecheck` | Réussi |
| `npm test` | Réussi — 1 test sur 1 |
| `npm run lint` | Réussi |
| `npm run build` | Réussi |
| Intégrité archive BodyParts3D (`unzip -t`) | Réussi |

Ces contrôles prouvent l'intégrité technique du dossier et l'absence de régression détectée. Ils ne
valident ni l'anatomie ni les budgets de performance proposés.

## Documents du dossier

- `docs/architecture/ADR-0003-BODYPARTS3D-M1-PRIMARY-SOURCE.md`
- `docs/licenses/ASSET_REGISTER.md`
- `docs/validation/ANATOMICAL_REVIEW_CHECKLIST.md`
- `docs/anatomy/SEMANTIC_MAPPING_PLAN.md`
- `docs/architecture/VIEWER_CONTRACTS.md`
- `docs/performance/M1_BUDGETS.md`
- `docs/testing/M1_AUTOMATED_TEST_PLAN.md`
- `docs/governance/EXTERNAL_EXPERTISE_DECISIONS.md`
- `docs/governance/M1_AUTHORIZATION_STATUS.md`
- `docs/qa/DEVICE_INVENTORY.csv`
- `docs/validation/ANATOMICAL_REVIEWER_APPOINTMENT.md`

