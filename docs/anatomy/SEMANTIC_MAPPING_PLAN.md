# Plan de mapping sémantique des meshes

## Objectif

Découpler les identifiants techniques (`FJ2417`, noms de nodes GLB) des concepts anatomiques stables
utilisés par le viewer, les contenus et les traductions.

## Identité canonique

Chaque concept reçoit un identifiant interne immuable de forme `anatomy:<fma-id>` lorsque FMA existe.
Les IDs BodyParts3D et les nodes GLB sont des références de source, jamais des clés métier publiques.

```ts
type ReviewStatus = "unreviewed" | "in_review" | "accepted" | "accepted_with_reservations" | "rejected";

type AnatomicalStructure = {
  id: `anatomy:FMA${number}`;
  source: { dataset: "BodyParts3D"; release: "4.0"; conceptId: `FMA${number}` };
  labels: { latin: string | null; en: string; fr: string | null; de: string | null };
  meshBindings: Array<{ assetId: string; nodeName: string; elementId: `FJ${number}` }>;
  relations: Array<{ kind: "part_of" | "is_a"; targetId: `anatomy:FMA${number}` }>;
  review: { status: ReviewStatus; recordId: string | null };
};
```

Les traductions `null` signifient « non validé/non disponible » et ne déclenchent jamais une traduction
inventée. Le latin est une donnée de référence, pas une clé d'interface.

## Étapes

1. Importer les tables officielles `partof_parts_list_e.txt` et `partof_element_parts.txt` dans un
   artefact généré versionné, avec empreintes des entrées.
2. Construire la relation FMA → éléments FJ → nodes GLB.
3. Détecter les nodes orphelins, les doublons et les éléments référencés mais absents.
4. Ajouter les relations PART-OF/IS-A sans les déduire de la géométrie.
5. Ajouter le latin, le français et l'allemand uniquement depuis des sources terminologiques déclarées.
6. Lier chaque structure à un statut de revue indépendant.
7. Générer un rapport de couverture et bloquer le build si un mapping accepté devient incohérent.

## Règles de stabilité

- L'ID interne ne change pas lors d'une optimisation ou d'un changement de LOD.
- Plusieurs nodes/LOD peuvent correspondre au même concept.
- Un node ne peut correspondre à plusieurs concepts sans justification de revue explicite.
- Les regroupements composites (ex. `FMA7088`, cœur) référencent leurs éléments ; ils ne masquent pas
  les sous-structures sélectionnables.
- Toute correction anatomique crée une nouvelle version d'asset et conserve la traçabilité précédente.

## Critères d'acceptation du mapping M1

- 100 % des nodes distribués ont un élément source ou un statut d'exception documenté.
- 100 % des concepts exposés au clic ont ID interne, FMA, libellé anglais et statut de revue.
- Zéro doublon d'ID interne et zéro référence vers un node absent.
- Un test de sérialisation garantit la stabilité des IDs entre builds.
- Le rapport distingue couverture technique et validation anatomique.

