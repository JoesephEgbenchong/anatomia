# M0.2 — Plan de transition corps → organe

Statut : **contrat préparatoire ; aucune interaction implémentée**

## États visuels

| État | Corps | Organe | Caméra | UI |
| --- | --- | --- | --- | --- |
| `BODY_OVERVIEW` | opaque ou couche approuvée | dans son contexte | corps entier | systèmes |
| `SYSTEM_FOCUS` | contexte atténué, jamais caché sans action | système mis en avant | cadrage système | filtre actif |
| `ORGAN_SELECTED` | repère spatial conservé | surbrillance non déformante | stable | fiche minimale |
| `ORGAN_DETACHING` | reste visible et atténué | trajet réversible depuis sa pose | interpolation interrompable | progression |
| `ORGAN_INSPECTION` | silhouette/context ghost optionnel | asset détaillé centré | bounds organe | outils autorisés |
| `ORGAN_RESTORING` | réapparaît vers snapshot | revient à sa pose | snapshot restauré | actions bloquées brièvement |

Les états de physiologie sont exclus de cette transition tant qu'un asset déformable distinct et son
statut pédagogique ne sont pas approuvés.

## Invariants

- Une structure sélectionnée possède un `structureId` canonique indépendant du mesh.
- La pose d'origine, la caméra, les couches et la sélection sont sauvegardées avant détachement.
- Un changement de LOD ou d'asset ne change jamais le `structureId`.
- Une annulation restaure un état déterministe et libère toute ressource acquise par la transition.
- Le corps M1, le cœur M0 et un futur cœur animé ne sont jamais supposés topologiquement équivalents.
- Aucune interpolation vertex-à-vertex n'est autorisée sans correspondance explicite et validée.

## Mapping multi-assets

```ts
type AnatomicalBinding = {
  structureId: `anatomy:FMA${number}`;
  role: "body_context" | "organ_inspection" | "physiology";
  sourceAssetId: string;
  sourceConceptId: `FMA${number}`;
  sourceElementIds: string[];
  nodeIds: string[];
  coordinateFrame: string;
  transformToCanonical: number[];
  lod: 0 | 1 | 2;
  reviewStatus: "unreviewed" | "reviewed" | "approved" | "rejected";
};
```

Pour le cœur, `anatomy:FMA7088` reliera au minimum :

- le sous-ensemble du corps complet (`body_context`) ;
- les 83 meshes du GLB M0 (`organ_inspection`, non approuvé médicalement) ;
- un futur asset déformable (`physiology`), encore inconnu et bloqué.

La fermeture exige une matrice d'équivalence documentant repères, unités, latéralité, orientation,
bounds, centre anatomique, structures présentes/absentes et erreur spatiale tolérée. Une proximité
visuelle ne suffit pas.

## Dépendances scientifiques

- anatomiste responsable du corps complet et des regroupements système/organe ;
- expert cardiaque pour l'équivalence du cœur de contexte et du cœur détaillé ;
- terminologue pour FMA, latin de référence et futurs libellés FR/EN/DE ;
- responsable licences pour chaque asset et dérivé ;
- spécialiste 3D pour documenter les transformations sans modifier l'anatomie.
