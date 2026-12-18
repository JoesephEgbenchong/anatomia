# M0 cadrage adaptatif et préparation corps complet

Date : 2026-11-21  
Branche : `codex/m0-render-repair`  
Périmètre : correction M0 et documentation préparatoire uniquement

## Cause du cadrage défectueux

Le viewer imposait une ligne de grille et un canvas d'au moins 500 px. Avec l'en-tête, le titre, la
bande technique et les espacements, une fenêtre de 600 px de haut ne pouvait pas contenir la scène :
le bas du canvas et du cœur sortait du viewport. Le composant `Bounds` observait le canvas, mais ne
pouvait pas corriger un canvas lui-même plus haut que la surface disponible.

## Correction

- La coque applicative occupe exactement `100svh` et confine le débordement desktop.
- La zone centrale utilise `minmax(0, 1fr)` et le canvas n'impose plus 500 px.
- À faible hauteur, le titre, les espacements et la bande technique se compactent ; la note secondaire
  gauche disparaît sans masquer la provenance.
- Le modèle est cadré depuis ses bounds réels avec `Bounds.refresh().clip().fit()` au premier rendu,
  à chaque changement de taille du canvas et sur demande.
- La marge de cadrage évite les contrôles flottants.
- Le bouton `Recentrer` restaure le centre et la distance adaptés tout en conservant l'orientation
  choisie par l'utilisateur.

Les 83 meshes, identifiants `FJ…_mesh`, transforms, géométries, normales et notices restent inchangés.

## Preuves visuelles de la session

1. Avant, viewport 1280 × 600 : cœur coupé en bas ; canvas plus haut que la fenêtre.
2. Après, viewport 1280 × 600 : cœur complet et contrôles visibles.
3. Après, viewport 1280 × 900 : cœur agrandi automatiquement dans l'espace disponible.
4. Firefox Responsive Design Mode, 1280 × 600, DPR 1 : cœur complet, READY, 83 meshes.
5. Chrome macOS en fenêtre étroite : cœur complet, commandes tactiles et recentrage visibles.
6. Rotation + zoom + recentrage : orientation manuelle conservée et distance réajustée.

## Validation exécutée

| Contrôle | Résultat |
| --- | --- |
| TypeScript | PASS |
| Vitest | PASS — 3 fichiers, 4 tests |
| Lint | PASS |
| Build Next.js | PASS |
| GLB réel | PASS — 83 meshes, 83 normales, 83 IDs uniques |
| État d'erreur récupérable | PASS — alerte + bouton Réessayer |
| Centrage initial | PASS visuel |
| Resize 1280×600 → 1280×900 | PASS visuel |
| Recentrage manuel | PASS visuel et test composant |
| Rotation/zoom | PASS visuel |
| Firefox macOS 1280×600 | PASS visuel |
| Chrome macOS étroit | PASS visuel |
| Mobile 390×844 | PASS visuel |

## Préparation du produit cible

- La composition corps complet est décrite dans
  `docs/product/FUTURE_BODY_EXPLORER_COMPOSITION.md`.
- La machine `BODY_OVERVIEW` → `ORGAN_RESTORING`, les responsabilités et les trois rôles d'assets sont
  définis dans `docs/architecture/EXPLORATION_STATE_MODEL.md`.
- La comparaison des sources a été étendue sans téléchargement ni intégration.
- La feuille de route distingue clairement M0.1 implémenté des jalons M1–M4 bloqués.

## Limites restantes

- Le cœur BodyParts3D reste facetté et sans textures, rig ou morph targets.
- Le recentrage repose sur une bounding sphere conservatrice : un organe très allongé peut laisser plus
  d'espace vide, ce qui est préférable à une coupe.
- Le plein écran immersif est préparé par la composition à hauteur contrainte, mais aucun nouveau mode
  plein écran n'a été exposé dans M0.
- La future vue corps complet dépend toujours d'un asset autorisé, de LOD mesurés, d'un mapping stable
  et d'une revue anatomique.
- Les comparaisons Visible Human, Open Anatomy, AnatomyTOOL et BioDigital sont des pistes de recherche,
  pas des autorisations d'intégration.
