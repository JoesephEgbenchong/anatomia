# M0 anatomical source assessment

## Recommendation

Use **BodyParts3D 4.0** as the low-risk provenance baseline for the first whole-body viewer, subject to
visual and anatomical review of the exact export. Evaluate a **curated Z-Anatomy export** as the richer
alternative only after an object-level licence audit. Keep **NIH 3D** as an entry-by-entry source for
special cases, not as a globally licensed catalogue.

## Whole-body candidate

### BodyParts3D 4.0

Strengths:

- official CC BY 4.0 grant permits redistribution and adaptation with attribution;
- full adult male reference model;
- atomic OBJ meshes and explicit FMA-based IS-A / PART-OF tables support stable IDs;
- deterministic conversion to glTF is possible.

Limits:

- release geometry dates to 2013 even though the licence record was updated in 2025;
- 99% reduction archive needs visual QA and performance measurement;
- raw OBJ has no PBR materials, LOD metadata, rig, morph targets or animations;
- correctness for teaching still requires expert review; database availability is not approval.

### Z-Anatomy

Potentially better for atlas richness, TA2 terminology and named Blender objects. It is operationally
more complex because the archive combines derivatives and references under heterogeneous licences.
It is therefore not selected for the checked-in M0 asset.

## Heart candidate and internal structures

The BodyParts3D PART-OF index maps `FMA7088` (heart) to 83 atomic mesh files. The index explicitly
contains:

- right and left atria and ventricles;
- cavities of all four chambers (`FMA9291`, `FMA9465`, `FMA9466`, `FMA11359`);
- walls and myocardium of atria and ventricles;
- tricuspid, mitral, aortic and pulmonary valves, including several leaflets/cusps;
- papillary muscles and the fibrous skeleton;
- coronary arteries and cardiac veins included in the compound.

This is **promising for selectable structures and a static cutaway**. It is **not yet proven sufficient**
for the requested educational cut view because the exact mesh closure, septal continuity, valve
topology and visual legibility have not been reviewed by an anatomist. Chordae tendineae were not
found in the inspected downloadable index.

It is **not suitable as-is for M3 deformation**: OBJ files have no rig, morph targets, temporal data or
documented phase correspondence. Scaling the whole heart would be an illustration, not a validated
cardiac simulation. M3 needs a separately licensed, deformation-ready model or authored morph targets
reviewed against a declared pedagogical objective.

## NIH candidates

- `3DPX-000900` is CT-derived and mentions Blender dynamic retopology, but the inspected current entry
  does not expose a usable licence value or document chamber/valve separation. Blocked.
- The Heart Library is valuable for segmentation quality and congenital pathology education. Its case
  models are patient-/age-specific, not automatically appropriate as the normative adult MVP heart.
  The inspected example entry also lacks a visible licence value. Blocked for redistribution.

## Additional candidates reviewed for the body-complete strategy

### Visible Human Project (NLM)

The official NLM resource provides complete male and female CT, MRI and cryosection datasets. It is a
high-detail imaging source, not a ready-to-render segmented web atlas: production would require
segmentation, surface reconstruction, cleanup, semantic mapping, LOD creation and anatomical review.
NLM states that registration is no longer required and that Terms and Conditions replaced the former
licence in 2019. Legal review of those current terms and of any redistributed derived surfaces remains
mandatory before treating it as an asset source.

Evidence:

- https://www.nlm.nih.gov/research/visible/index.html
- https://www.nlm.nih.gov/research/visible/getting_data.html

Decision: **research candidate only; no download or integration authorized**.

### Open Anatomy Project

The project publishes research atlases combining models, imaging and annotations, including regional
atlases such as brain, inner ear, knee, head/neck and abdomen. It is useful as an atlas-format and
regional-source reference, but it is not a single ready-made normative whole-body mesh. Licence and
clinical scope must be checked per atlas; the licence of the software stack does not automatically
license every dataset.

Evidence:

- https://www.openanatomy.org/
- https://www.openanatomy.org/faq.html

Decision: **evaluate atlas by atlas; no blanket import**.

### AnatomyTOOL

AnatomyTOOL curates open anatomical learning materials, including 3D models, but explicitly states that
licences vary per item and may include NC, ND or SA restrictions. It may help identify reviewed organ
assets; it cannot be treated as a uniformly redistributable model catalogue.

Evidence:

- https://anatomytool.org/sites/default/files/Can%20I%20use%20materials%20from%20AnatomyTOOL_0.pdf

Decision: **item-level sourcing only**.

### BioDigital Human

BioDigital advertises professional male/female anatomy, hundreds of models, multilingual support and
SDK/API publishing through school or business plans. The personal plan does not permit embedding in an
application. This is a commercial platform/service candidate, not an approved source of distributable
GLB files; costs, offline rights, data portability, attribution, SDK constraints and vendor dependency
require a formal quotation and legal/technical review.

Evidence:

- https://pricing.biodigital.com/individual.html
- https://www.biodigital.com/product/human-studio

Decision: **commercial discovery candidate; no integration authorized**.

## Comparative summary

| Candidate | Whole body | Segmentation/IDs | Visual potential | Animation readiness | Redistribution position | Current decision |
| --- | --- | --- | --- | --- | --- | --- |
| BodyParts3D 4.0 | yes, male | strong FMA/FJ mapping | dated/coarse | none | verified project baseline | primary M1 source, pending review |
| Z-Anatomy | yes, male | rich named objects/TA2 | better curated | Blender-oriented, not proof of physiology | BY-SA plus heterogeneous/NC items | targeted audit only |
| NIH 3D | entry-dependent | entry-dependent | potentially high | entry-dependent | licence varies per entry | unknown licence remains blocked |
| Visible Human | complete imaging | segmentation must be produced | very high source resolution | must be authored | terms/derived redistribution review needed | research only |
| Open Anatomy | regional atlases | atlas-dependent | high for selected regions | atlas-dependent | per-atlas verification | targeted research |
| AnatomyTOOL | item-dependent | item-dependent | variable | variable | per-item CC/PD/NC/ND/SA | targeted research |
| BioDigital | yes | proprietary platform | professional | platform-dependent | commercial embed/SDK agreement | request information only |

No candidate replaces BodyParts3D automatically. A higher-detail heart should be evaluated separately
for `organ_inspection` and again for `physiology`; visual quality alone does not establish internal
structures, deformability, scientific validation or redistribution rights.

## Evidence quality

The structural finding above comes from the provider's `partof_parts_list_e.txt` and
`partof_element_parts.txt`, not from filename guessing. Scientific suitability remains unapproved until
an anatomical reviewer signs a versioned review record.

