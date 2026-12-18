# M0 gate report

Date: 2026-11-21

## Delivered

- official-source comparison of BodyParts3D, Z-Anatomy and NIH 3D;
- asset-level licence register and redistribution rules;
- whole-body and heart candidates with explicit confidence and blockers;
- repository/module architecture plus two ADRs;
- 83-element BodyParts3D heart derivative in GLB;
- minimal responsive R3F viewer with rotation, zoom, automatic framing and visible attribution;
- automated provenance test and reproducible conversion scripts.

## Not delivered (intentionally outside M0)

Selection, heart extraction/restoration, transparency controls, annotations, clipping UI, cardiac-cycle
animation, circulation, multilingual lessons, quiz, backend, deployment and clinical validation.

## Blocking decisions before M1

1. Choose the M1 body source:
   - BodyParts3D: simpler CC BY 4.0 compliance, older/rawer visual asset; or
   - curated Z-Anatomy: richer semantics, mandatory object-level exclusions and ShareAlike handling.
2. Obtain an anatomical expert review process and acceptance checklist.
3. Decide whether the M0 BodyParts3D heart is sufficient for M2 static cutaway after visual review.
4. Source or commission a deformation-ready heart for M3; do not animate the OBJ derivative as if it
   were physiologically validated.
5. Define performance budgets per device before selecting body LODs.

## Known issues and risks

- BodyParts3D's downloadable geometry is old and the checked-in GLB is not medically approved.
- The current GLB contains technical element IDs, not a completed stable semantic node map.
- Cavity meshes can overlap wall meshes; the demonstration material palette is not anatomical truth.
- No chordae tendineae were found in the inspected BodyParts3D index.
- NIH 3D entry pages inspected showed empty licence fields; those assets remain blocked.
- Z-Anatomy includes/references NC-licensed sub-assets; a blanket import is unsafe.
- The local Node runtime is 20.18, while some current lint transitive dependencies require 20.19+;
  CI should use Node 22 LTS.

## M0 exit status

**Research and technical spike complete; M1 is gated.** Do not proceed until the body-source decision,
asset review ownership and licence-clean export plan are approved.

## Verification executed

Executed locally on 2026-11-21:

| Check | Result |
|---|---|
| `assimp info public/assets/anatomy/bodyparts3d-heart.glb` | PASS — 83 meshes, 308,404 vertices, 102,802 triangular faces, 0 bones, 0 animations |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 1 file, 1 test |
| `npm run lint` | PASS |
| `npm run build` | PASS — Next.js production build and static `/` route |
| `npm audit --omit=dev` | PASS — 0 production vulnerabilities |
| Browser smoke test at `http://localhost:3000` | PASS — GLB rendered; heading, interaction instructions and attribution visible |

The browser smoke test confirms loading and display only. It is not an anatomical or accessibility
conformance review. Automated interaction and screenshot regression tests are deferred to M1/M2.

