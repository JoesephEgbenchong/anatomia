# Rapport M0.2 — préparation du corps humain complet

Date : 2026-11-21  
Périmètre : recherche, architecture produit et critères d'acceptation uniquement

## Résultat

M0.2 identifie BodyParts3D 4.0 PART-OF, composé `FMA20394`, comme **candidat privilégié** pour le
contexte corps complet. Les tables officielles montrent une composition de 1 258 éléments uniques,
cohérente avec les 1 258 OBJ publiés. Aucun asset corps complet, interaction M1 ou modification du cœur
M0 n'a été ajouté.

## Livrables

- `docs/research/M0_2_WHOLE_BODY_ASSET_SELECTION.md` : comparaison PART-OF/IS-A, preuves, limites et
  conversion requise ;
- `docs/product/M0_2_WHOLE_BODY_COMPOSITION.md` : composition visuelle dominée par le corps ;
- `docs/architecture/M0_2_BODY_TO_ORGAN_TRANSITION_PLAN.md` : états et mapping multi-assets ;
- `docs/performance/M0_2_WHOLE_BODY_LOD_STRATEGY.md` : stratégie LOD progressive et garde-fous ;
- `docs/testing/M0_2_WHOLE_BODY_ACCEPTANCE.md` : tests et acceptation du futur viewer ;
- registre d'assets, feuille de route et statut d'autorisation M1 actualisés.

## Contrôles exécutés

- téléchargement des quatre tables officielles BodyParts3D `LATEST` ;
- comptage des concepts, relations et éléments uniques ;
- calcul SHA-256 des tables ;
- confirmation de `FMA20394` / `BP9297` et de ses 1 258 `FJ…` uniques ;
- comparaison avec les nombres d'entrées publiés par le fournisseur ;
- `git diff --check` sur les changements documentaires ;
- sous Node 22.23.1 / npm 10.9.8 : typecheck, 4 tests Vitest, lint et build réussis.

Une première tentative de validation a révélé que le shell actif utilisait Node 14.21.3, incompatible
avec npm 10.9.8. Aucun contrôle n'a été marqué réussi sur cette tentative. La suite complète a été
relancée explicitement sous Node 22 LTS et a terminé avec un code de sortie nul.

Les archives géométriques complètes n'ont pas été téléchargées ou converties pendant cette mission.
Il n'existe donc aucun résultat nouveau de triangles, normales, FPS, mémoire ou qualité anatomique à
déclarer.

## Dépendances et blocages

1. Nomination du responsable anatomique et protocole de revue signé.
2. Inspection géométrique reproductible des 1 258 OBJ du candidat.
3. Approbation des profils QA et budgets, puis génération/mesure des variantes LOD.
4. Validation des repères et de l'équivalence `FMA7088` entre corps, cœur M0 et futur cœur animé.
5. Approbation produit/design de la composition et des états visuels.
6. Approbation architecture/QA des contrats et tests.

## Recommandation

**NO-GO M1.** Autoriser ensuite, si la gouvernance le décide, un lot M0.2 technique strictement limité
à l'inspection hors runtime de l'archive PART-OF et à la production de métriques. Ne pas intégrer le
corps au viewer avant fermeture des conditions d'entrée M1.
