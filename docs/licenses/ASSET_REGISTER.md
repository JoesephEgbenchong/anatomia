# Anatomical asset and licence register

Verified on 2026-11-21. This is an engineering record, not legal advice. A licence is recorded at
the dataset or individual-entry level; hosting by a public institution is not treated as permission.

| Source | Scope inspected | Licence evidence | Formats / structure | Redistribution constraints | Décision de gouvernance |
|---|---|---|---|---|---|
| BodyParts3D 4.0, DBCLS | Whole adult male reference anatomy and PART-OF heart | Provider licence page, updated 2025-02-27: CC BY 4.0; requested attribution quoted below | OBJ atomic meshes; FMA IDs; IS-A and PART-OF hierarchies; compound-to-element tables | Attribution, licence link, modification notice; no share-alike on the current provider page | **Source principale M1.** Conserver version, empreintes, mapping, attribution et historique des transformations. |
| Z-Anatomy human male | Blender atlas derived principally from BodyParts3D, plus other sources | Repository `License.txt` / README: CC BY-SA 4.0 for Z-Anatomy content; explicit upstream attribution list | `.blend` packaged in ZIP; thousands of named objects; TA2 terminology and multilingual content | Attribution + ShareAlike. Included/reference items have heterogeneous terms, including CC BY-NC / CC BY-NC-SA for kidney and inner ear | **Source secondaire ciblée seulement.** Fiche individuelle et décision de distribution exigées avant chaque import. |
| NIH 3D platform | Repository / conversion service | NIH 3D terms: licence varies per entry; visitor must review each file | GLB, STL, X3D, WRL; DICOM and scientific inputs; entry versioning | Entry-specific licence and attribution; platform does not guarantee contributor rights or scientific accuracy | **Interdit sans licence confirmée au niveau du fichier exact.** L'hébergement NIH ne suffit pas. |
| NIH 3D `3DPX-000900`, Heart (CT), v3 | CT-derived CAD heart | Entry shows an empty `Licensing:` field in the rendered record inspected | Downloadable output, web viewer; internal segmentation not documented on the public record inspected | Unknown until entry licence, attribution and source-data details are obtained | **Blocked.** Do not download or redistribute. |
| NIH 3D Heart Library / `3DPX-007801` | MRI-derived congenital/paediatric case models; example is a 6-week-old normal heart myocardium version | Collection says models are peer-reviewed; entry rendered with empty `Licensing:` field | Multiple printable/web outputs; blood-pool or myocardium segmentation depending on entry | Patient/case specificity; entry licence still required; educational accuracy does not imply redistribution rights | **Research candidate only.** Not a normative adult heart and not cleared for redistribution. |

## Required BodyParts3D attribution

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Official evidence:

- https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html

## Z-Anatomy caution

Z-Anatomy's repository declares CC BY-SA 4.0 and lists BodyParts3D provenance. It also lists
included/adapted references with different terms, including non-commercial licences for an inner-ear
model and a kidney model. Therefore, “Z-Anatomy is CC BY-SA” is not enough to approve every object in
the archive. M1 requires an object-level inclusion list and a clean export profile.

Evidence: https://github.com/Z-Anatomy/Models-of-human-anatomy

## NIH 3D rule

NIH 3D explicitly states that entry licences vary and that visitors must review the terms attached to
each file. Its terms also state that custom illustrations are not guaranteed scientifically accurate.

Evidence:

- https://3d.nih.gov/terms
- https://3d.nih.gov/faqs
- https://3d.nih.gov/entries/900
- https://3d.nih.gov/collections/heart-library
- https://3d.nih.gov/entries/7801

## Enregistrement du dérivé M0 conservé

| Champ | Valeur |
|---|---|
| Asset ID | `bodyparts3d-heart-partof-v4` |
| Concept | `FMA7088` — heart / *Cor* |
| Source | BodyParts3D 4.0, archive PART-OF 99 % OBJ |
| Archive source | 64 888 505 octets ; SHA-256 `9fbc713fffeee924a5a657d9813d84d7eb957bded63adb854931dd5e3eb61c97` ; test ZIP réussi |
| Index de composition | `partof_element_parts.txt` ; SHA-256 `3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea` |
| Nombre d'éléments | 83 |
| Fichier distribué | `public/assets/anatomy/bodyparts3d-heart.glb` |
| SHA-256 GLB | `7d50a7f0017ac78dafc5eb6ca39b58b2ff5447afd58d0b1dc3f4030f26df4c1f` |
| Modifications | Extraction FMA7088, regroupement en scène, conversion OBJ→GLB, matériaux runtime |
| Statut scientifique | Non revu, non approuvé médicalement |
| Redistribution | CC BY 4.0 avec attribution, lien de licence et indication des modifications |

Ces empreintes décrivent les fichiers obtenus le 2026-11-21 depuis les URLs officielles. Elles permettent
de détecter un changement ultérieur, mais ne remplacent pas la vérification de la licence courante lors
d'un nouveau téléchargement.

## Candidat corps complet M0.2 — non intégré

| Champ | Valeur |
|---|---|
| Concept candidat | `FMA20394` / `BP9297` — human body |
| Source prévue | BodyParts3D 4.0 PART-OF OBJ, réduction publiée 99 % |
| Composition vérifiée | 1 258 identifiants `FJ…` uniques, soit tous les éléments publiés de l'archive |
| Preuve | `partof_parts_list_e.txt` et `partof_element_parts.txt`, SHA enregistrés dans le rapport M0.2 |
| Statut binaire | Archive précédemment vérifiée en M0 ; aucun GLB corps complet créé ou ajouté en M0.2 |
| Statut scientifique | Non revu, non approuvé |
| Décision | Candidat seulement ; intégration bloquée avant inspection géométrique et GO M1 |

## Couches de systèmes et hématie expérimentale (4 décembre 2026)

| Dérivé | Entrée vérifiée | Redistribution et modifications |
|---|---|---|
| `systems/*.glb` anatomiques | BodyParts3D 4.0 IS-A et PART-OF, 2 234 FJ distincts. L’archive IS-A ZIP de 142 717 267 octets a passé le contrôle CRC. | CC BY 4.0, attribution DBCLS, maillages simplifiés, normales recalculées et couleurs d’illustration. |
| `systems/erythrocyte.glb` | Volume confocal `obj/0.00_discocyte000136.tif` de la version Zenodo 7031924 distribuée par Waibel et al. | CC BY 4.0 de cette version. Extraction d’isosurface, normalisation de taille et simplification. Crédit à Waibel et al. et à Simionato et al. pour la microscopie d’origine. |

Les empreintes SHA-256 des entrées et sorties, les correspondances FJ/FMA et les modifications sont enregistrées dans le [manifeste](../../public/assets/anatomy/systems/manifest.json). Les attributions de redistribution figurent dans les [notices](../../public/assets/anatomy/LICENSE.md). La couverture reste partielle et le contenu est destiné à l’apprentissage. [Licence BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html), [jeu de données des hématies](https://doi.org/10.5281/zenodo.7031924).

## Références d’organes HRA (11 décembre 2026)

Les dix versions importées proviennent de la bibliothèque de références 3D du HuBMAP Human Reference Atlas. Le script contrôle l’URL exacte du GLB et de sa table de correspondance dans l’objet numérique versionné, la licence CC BY 4.0 déclarée et les sommes SHA-256. Les références dérivées conservent les identifiants de nœuds source. Les crédits individuels et les modifications figurent dans les fiches et le catalogue d’exploration. [Bibliothèque HRA et sa licence](https://humanatlas.io/3d-reference-library), [catalogue distribué](../../public/assets/anatomy/exploration/catalog-v1.json), [notices de redistribution](../../public/assets/anatomy/LICENSE.md).

Les deux assemblages **United Female et United Male v1.10** sont publiés par HuBMAP sous CC BY 4.0. Les deux corps réutilisent les placements des nœuds de leurs GLB respectifs. Les sources et empreintes des entrées et sorties, les attributions et les modifications sont enregistrées dans les catalogues livrés. [Objet féminin](https://purl.humanatlas.io/ref-organ/united-female/v1.10), [objet masculin](https://purl.humanatlas.io/ref-organ/united-male/v1.10), [notice](../../public/assets/anatomy/LICENSE.md#visible-human-body-contexts).

