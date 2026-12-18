# M0.2 — Tests et critères d'acceptation du futur viewer corps complet

Statut : **plan non exécuté, condition d'entrée M1**

## Asset et mapping

- 1 258 éléments PART-OF attendus, présents une seule fois ou explicitement justifiés.
- `FMA20394` résolu vers la liste source verrouillée ; aucune entrée silencieusement perdue.
- Chaque node distribué possède asset, release, `FJ…`, concept(s) `FMA…`, rôle, LOD et statut de revue.
- Les 83 meshes du cœur M0 et leurs IDs restent inchangés ; l'équivalence avec le cœur du corps est
  explicitement testée, jamais supposée.
- Bounds, unités, axes, latéralité et transformations sont reproductibles entre builds.

## Géométrie et rendu

- Rapport automatique des OBJ vides, NaN/Inf, triangles dégénérés, normales absentes/inversées,
  composantes et surfaces ouvertes.
- Corps complet visible et cadré au premier état READY sur chaque viewport approuvé.
- Aucune structure hors frustum au recentrage ; resize, rotation et zoom conservent leur état prévu.
- Aucun z-fighting, clipping ou transparence incorrecte classé critique par la revue visuelle.
- Comparaison de silhouettes avant/après LOD sur vues antérieure, postérieure, latérales et obliques.

## Chargement, erreurs et ressources

- Cache froid, reprise, 404, timeout, GLB invalide, checksum incorrect, annulation et retry.
- Pas d'indicateur infini ; erreur accessible et récupération sans double scène.
- Chargement/déchargement répété des bundles sans croissance monotone des géométries/textures.
- Perte/restauration WebGL gérée selon le contrat viewer.

## Navigation, responsive et accessibilité

- Orbite, zoom, déplacement et recentrage sur Chromium, Firefox, WebKit et viewports mobile/tablette.
- Contrôles clavier/tactiles, focus visible, libellés accessibles et `prefers-reduced-motion`.
- Panneaux repliés : cible visuelle de 80 % de surface utile viewer sur desktop.
- Tiroirs mobiles sans masquer durablement le corps ni chevaucher les commandes.

## Performance

- Exécuter LOAD-01 et ORBIT-01 cinq fois après échauffement sur appareils réels approuvés.
- Rapporter valeurs brutes et agrégats ; ne pas marquer conforme avant approbation des budgets.
- Tester chaque LOD et stratégie de bundle, y compris bascule sous mouvement caméra.

## Validation humaine

- Anatomiste : cohérence générale, latéralité, relations spatiales, structures manquantes/insuffisantes.
- QA visuelle : hiérarchie, lisibilité, responsive et comparaison de baselines.
- Licences : manifest, attribution, modifications et fichiers redistribués exacts.
- Produit/architecture : contrats corps → organe et comportement des états.

Le futur viewer n'est acceptable que si tous les contrôles bloquants sont exécutés sur le même commit
et le même SHA d'asset. Une capture ou un build réussi ne suffit pas.
