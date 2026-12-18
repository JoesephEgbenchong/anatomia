# M0.2 — Sélection des assets du corps complet

Date : 2026-11-21  
Statut : **recommandation préparatoire, aucune intégration M1 autorisée**

## Décision proposée

Utiliser l'archive BodyParts3D 4.0 **PART-OF 99 %** comme candidat de référence pour le premier
prototype de corps complet. Le concept `FMA20394` (`BP9297`, *human body*) référence exactement les
1 258 identifiants d'éléments `FJ…` présents dans cette archive. Cette correspondance déterministe
est préférable pour construire la scène initiale et conserver un lien explicite corps → système →
organe → élément.

Cette proposition ne vaut ni approbation anatomique, ni preuve de qualité visuelle, ni autorisation de
démarrer M1. L'archive géométrique complète n'a pas été importée dans le dépôt pendant M0.2.

## Preuves vérifiées

Les quatre tables officielles ont été téléchargées le 2026-11-21 depuis `LATEST` et inspectées sans
modifier les assets M0 :

| Table | Entrées/lignes utiles | SHA-256 observé |
| --- | ---: | --- |
| `isa_parts_list_e.txt` | 2 905 concepts + en-tête | `ab7796deedd49205e77f3609a1cb8c53e2bbee14ecb5c9a6ca05227469780513` |
| `isa_element_parts.txt` | 29 549 relations + en-tête | `a3de74423f943b0d724ae8f59b3a817f87c423a544f8db98113b1980817cbeaf` |
| `partof_parts_list_e.txt` | 1 368 concepts + en-tête | `9224080557053e6f1322f1e13ab27f0ecde0db19bb3b505f0631afad230eeebd` |
| `partof_element_parts.txt` | 17 943 relations + en-tête | `3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea` |

Le fournisseur publie deux archives OBJ à réduction polygonale annoncée de 99 % :

| Variante | Taille publiée | Éléments publiés | Aptitude actuelle |
| --- | ---: | ---: | --- |
| PART-OF | 62 MB (64 888 505 octets observés en M0) | 1 258 | **Candidate corps complet** : `FMA20394` couvre les 1 258 éléments |
| IS-A | 136 MB | 2 234 | Complément de concepts ; correspondance et doublons à auditer avant tout usage |

Sources officielles :

- https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html
- https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html
- https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html

## Qualité et limites connues

- Les meshes sont des OBJ atomiques créés par CAO, sans matériaux PBR, textures, LOD déclarés, rig,
  morph targets ou animation.
- La réduction publiée à 99 % est déjà très agressive. Elle peut expliquer des silhouettes ou organes
  facettés ; elle ne doit pas être présentée comme un LOD haute qualité.
- Les identifiants de représentation `BP…`, concepts `FMA…` et fichiers `FJ…` sont distincts. Aucun ne
  doit être remplacé par le nom d'un node GLB comme clé métier.
- Un COMPOUND est défini comme somme d'ELEMENTs ; le fournisseur ne livre pas un mesh fusionné du
  composé. La conversion doit donc préserver les éléments, leurs transformations et leur provenance.
- Les recouvrements, surfaces internes, coutures, normales, géométries dégénérées, asymétries et
  structures absentes du corps complet restent à mesurer sur l'archive exacte.
- Le jeu représente un homme adulte de référence. Il ne couvre pas la diversité de sexe, âge,
  morphologie ou pathologie et ne constitue pas une validation médicale.

## Conversion requise avant M1

1. Verrouiller URL, taille, SHA-256 et licence de l'archive source.
2. Valider le ZIP, inventorier chaque OBJ et rapprocher 100 % des `FJ…` attendus.
3. Produire un rapport géométrique non destructif : bounds, vertices, triangles, normales, composantes,
   surfaces ouvertes/dégénérées et fichiers vides.
4. Convertir vers glTF/GLB en conservant un node stable par élément et un manifest séparé.
5. Appliquer compression et LOD uniquement sur des copies dérivées ; conserver l'original vérifiable.
6. Comparer automatiquement les bounds, orientations, comptes d'éléments et IDs avant/après.
7. Faire examiner les regroupements visibles par le responsable anatomique avant toute publication.

## Alternatives et décision

- **IS-A 99 %** : utile si un concept manque dans PART-OF, mais interdit comme fusion implicite. Chaque
  ajout doit documenter l'équivalence spatiale et l'absence de doublon.
- **Z-Anatomy** : source secondaire ciblée uniquement, après audit objet par objet des licences et du
  ShareAlike.
- **NIH 3D** : aucune entrée sans licence confirmée au niveau du fichier exact.

## Verdict asset M0.2

**CANDIDAT IDENTIFIÉ, SÉLECTION NON FERMÉE.** Le PART-OF 99 % satisfait la provenance et la cohérence
d'identifiants sur le papier. La sélection finale reste bloquée par l'inspection géométrique du corps,
la revue anatomique et un prototype de performance hors dépôt fonctionnel M1.
