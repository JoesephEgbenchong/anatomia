# Composition cible du futur explorateur du corps humain

Statut : **proposition produit, non fonctionnelle et non autorisée pour M1**.

## Principe

Le premier écran définitif présente un corps humain complet comme espace principal. Le cœur M0 reste un
démonstrateur de rendu isolé ; il ne définit pas la page d'accueil finale.

```text
┌ En-tête compact : identité · Explorer · Parcours · Quiz · langue · paramètres ┐
├ Navigation repliable ───────┬ Espace 3D dominant ─────────────┬ Inspecteur ──┤
│ recherche                   │ corps humain complet             │ structure    │
│ systèmes                    │ caméra libre et contextuelle     │ traductions  │
│ couches                     │ contrôles flottants minimaux     │ modes        │
│ filtres                     │ provenance toujours accessible   │ sources      │
└─────────────────────────────┴──────────────────────────────────┴──────────────┘
```

Les deux panneaux sont repliables. Sur mobile, ils deviennent des tiroirs modaux et ne réduisent jamais
la surface initiale du viewer. Le modèle reste visible pendant les transitions de contexte afin de
conserver la relation spatiale corps → organe.

## Parcours de référence

1. `BODY_OVERVIEW` : corps entier, aucune structure sélectionnée.
2. `SYSTEM_FOCUS` : un système est mis en contexte sans inventer de précision anatomique.
3. `ORGAN_SELECTED` : une structure mappée et revue est mise en évidence.
4. `ORGAN_DETACHING` : transition spatiale réversible montrant l'origine de l'organe.
5. `ORGAN_INSPECTION` : asset d'inspection détaillé, relié au même identifiant canonique.
6. `STRUCTURE_INSPECTION` : sous-structure validée, si un mapping autorisé existe.
7. `PHYSIOLOGY_SIMULATION` : asset déformable séparé et statut pédagogique explicite.
8. `ORGAN_RESTORING` : retour déterministe à la pose et à la caméra du corps.

Les étapes 3 à 8 restent bloquées par les jalons de gouvernance applicables.

## Composition visuelle

- Viewer plein écran logique, avec chrome applicatif compact et panneaux superposables.
- Informations techniques et provenance dans un tiroir secondaire, jamais dans l'axe visuel principal.
- Contrôles permanents limités à rotation, déplacement, zoom, recentrage et accès au mode immersif.
- États indisponibles visibles mais désactivés, accompagnés de « À venir ».
- Transitions de 250–600 ms, interrompables, instantanées avec `prefers-reduced-motion`.
- Aucune couleur de système ou de structure sans palette documentée et revue.

## Critères d'acceptation visuelle futurs

- Corps entier visible au premier frame READY sur les profils QA retenus.
- Panneaux repliés : au moins 80 % de la surface utile consacrée au viewer sur desktop.
- Aucun panneau ne couvre la structure sélectionnée après une transition caméra.
- Origine corporelle de l'organe encore compréhensible pendant le détachement.
- Retour au corps sans saut de pose, de couche ou de sélection.
