# ADR-0001: BodyParts3D is the M0 asset baseline

- Status: superseded for M1 by ADR-0003; retained as M0 history
- Date: 2026-11-21

## Context

M0 needs a real anatomical asset with verifiable redistribution rights. Z-Anatomy is richer but mixes
sub-assets with heterogeneous terms. NIH 3D requires entry-level clearance and the inspected heart
entries did not expose a usable licence value.

## Decision

Use BodyParts3D 4.0 PART-OF data under the provider's current CC BY 4.0 grant for the checked-in heart
demonstrator. Keep attribution and transformation metadata adjacent to the GLB. Do not infer approval
or deformation suitability.

## Consequences

- M0 can verify the web loading pipeline using real anatomy.
- M1 governance subsequently selected BodyParts3D as the primary source.
- The current heart can support selection/cutaway experiments, but M3 requires a different or enhanced
  deformation-ready asset.

