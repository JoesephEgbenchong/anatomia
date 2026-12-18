# Modèle d'états cible de l'exploration

Statut : **contrat préparatoire, PENDING APPROVAL**. Aucun état M1/M2/M3 n'est implémenté par ce document.

## Machine d'états produit

```mermaid
stateDiagram-v2
  [*] --> BODY_OVERVIEW
  BODY_OVERVIEW --> SYSTEM_FOCUS
  SYSTEM_FOCUS --> BODY_OVERVIEW
  BODY_OVERVIEW --> ORGAN_SELECTED
  SYSTEM_FOCUS --> ORGAN_SELECTED
  ORGAN_SELECTED --> ORGAN_DETACHING
  ORGAN_SELECTED --> BODY_OVERVIEW
  ORGAN_DETACHING --> ORGAN_INSPECTION
  ORGAN_DETACHING --> ORGAN_RESTORING: annulation
  ORGAN_INSPECTION --> STRUCTURE_INSPECTION
  STRUCTURE_INSPECTION --> ORGAN_INSPECTION
  ORGAN_INSPECTION --> PHYSIOLOGY_SIMULATION
  PHYSIOLOGY_SIMULATION --> ORGAN_INSPECTION
  ORGAN_INSPECTION --> ORGAN_RESTORING
  ORGAN_RESTORING --> BODY_OVERVIEW
```

## Séparation des responsabilités

| Module | Responsabilité | Interdiction |
| --- | --- | --- |
| `asset-runtime` | résoudre, vérifier, charger et libérer les assets/LOD | décider de la vérité anatomique |
| `anatomy-catalog` | identifiants stables, relations, statuts de revue | référencer directement des objets Three.js |
| `layer-controller` | visibilité et opacité de groupes mappés | déduire des couches depuis les noms de meshes |
| `camera-controller` | cadrage, snapshots et transitions interrompables | posséder la sélection |
| `selection-controller` | picking → `StructureId` validé | exposer un nom de node technique à l'UI |
| `extraction-controller` | transition corps ↔ inspection et restauration | modifier la géométrie source |
| `annotation-runtime` | ancres 3D et placement écran | contenir les traductions scientifiques |
| `physiology-runtime` | lire une animation déclarée et son statut | fabriquer une simulation depuis un OBJ statique |
| `i18n` | interface FR/EN/DE et préférences | devenir la source terminologique canonique |
| `learning` | parcours, étapes et quiz | approuver un contenu scientifique |

## Identité multi-représentation

```ts
type AssetRole = "body_context" | "organ_inspection" | "physiology";

type AnatomicalRepresentation = {
  structureId: `anatomy:FMA${number}`;
  assetId: string;
  role: AssetRole;
  lods: readonly string[];
  mappingVersion: string;
  reviewStatus: "unreviewed" | "in_review" | "accepted" | "rejected";
};
```

Un même `StructureId` peut avoir trois représentations, mais une représentation n'est jamais substituée
silencieusement à une autre. La transition vérifie l'identité, les axes, les unités, la pose d'ancrage,
la licence, le mapping et le statut de revue avant activation.

## Invariants de transition

- Toute transition possède un `transitionId`, un `AbortSignal` et un état de retour sûr.
- `ORGAN_DETACHING` conserve un snapshot de caméra, couches, sélection et transform d'origine.
- Une erreur de chargement de l'asset détaillé restaure le contexte corporel ; aucun proxy géométrique
  n'est présenté comme résultat final.
- `PHYSIOLOGY_SIMULATION` exige un asset déclaré déformable et une notice distinguant illustration,
  modèle pédagogique et simulation quantitative.
- Les ressources GPU de la représentation précédente ne sont libérées qu'après un frame réussi de la
  représentation suivante ou après restauration.
