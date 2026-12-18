# Proposed repository architecture

The M0 code uses a thin vertical slice but establishes module boundaries for later milestones.

```text
src/
  app/                    Next.js routes and composition only
  engine/                 renderer, camera, picking, clipping, asset lifecycle
    assets/               providers, manifests, LOD and reference-counted GPU ownership
    camera/               fit, snapshots and contextual transitions
    layers/               mapped visibility/opacity groups
    transitions/          body-to-organ extraction/restoration state coordination
  features/               user-facing use cases (viewer, extraction, lessons, quiz)
  anatomy/                stable anatomical IDs, relations and asset manifests
    representations/      body context, inspection and physiology bindings per stable ID
  content/                reviewed educational content and citations
  i18n/                   fr/en/de UI copy; Latin reference terms remain data
  pedagogy/               tours, learning state and quiz rules
  test/                   shared test setup and fixtures
public/assets/anatomy/    distributable meshes with adjacent licence + manifest
scripts/                  deterministic asset conversion and validation
docs/
  architecture/           ADRs and module contracts
  licenses/               asset-level rights register
  research/               source evaluation and scientific-review records
  milestones/             gate reports
```

## Stable interfaces

- `AnatomicalAsset`: identity, file, source, licence, attribution and modifications travel together.
- Engine code consumes renderable manifests; it must not own translations or lesson content.
- Content refers to stable anatomical IDs (FMA where available), never mesh filenames alone.
- UI translation keys are separate from reference Latin terminology.
- Backend remains absent until persistence, review workflow or multi-user progress becomes a concrete
  use case. A later FastAPI service must not be required for basic atlas browsing.

## Asset pipeline contract

Every distributable anatomical asset must have: exact source URL/version, retrieval date, SHA-256,
licence URL, attribution, transformation record, stable node mapping, automated structural validation,
and a recorded visual/scientific review status.

