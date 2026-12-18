# M0 visual refinement report

Date: 2026-11-21  
Scope: rendering and interface refinement only; no M1 anatomy interactions

## Geometry diagnosis

The source GLB remains unchanged and contains:

- 83 meshes with their original `FJ…_mesh` identifiers;
- 308,406 vertices and 102,802 triangles;
- a normal attribute for every vertex and no mesh with missing normals;
- no textures, morph targets, or skeletal rig;
- 83 materially identical source materials;
- non-empty bounds of approximately 115.69 × 106.35 × 104.58 source units.

The visible faceting is primarily imposed by the source topology. Recomputing or aggressively smoothing normals would hide rather than repair that geometry and could visually deform boundaries, so no geometry or normal data was changed.

## Rendering changes

- Preserved all meshes, geometry, transforms, identifiers, and provenance.
- Replaced the single flat-looking display material with per-mesh PBR material instances using three very close, deterministic red tones derived from the technical identifier. These variations are visual only and are not anatomical classifications.
- Added restrained clearcoat and sheen, ACES filmic tone mapping, soft shadows, and a local procedural studio-light environment with no remote HDR dependency.
- Reduced ambient flattening and added warm key, cyan fill, and subtle rim lights to expose volume.
- Tuned orbit damping, rotation speed, zoom speed, framing margin, and responsive device-pixel ratio.
- Increased the central viewer share of desktop space and added a compact technical specimen strip.
- Shortened mobile interaction labels to prevent clipping while preserving touch guidance.

## Next.js issue diagnosis

The observed `1 Issue` was a React hydration mismatch. Browser extensions modified the `<body>` before hydration:

- Firefox/Grammarly injected `data-new-gr-c-s-check-loaded` and `data-gr-ext-installed`;
- Chrome injected `cz-shortcut-listen`.

The mismatch was isolated to the root body element. `suppressHydrationWarning` is applied only there, with an explanatory code comment. After a clean development-server restart, the viewer reached READY and the captured browser console contained no warnings or errors from the application. Earlier transient module-resolution entries were stale development logs created while files were being replaced during the previous refactor; they did not reproduce after restart.

## Visual comparison

Before: uniform mid-red material, strong ambient illumination, flatter volumes, weaker separation between adjacent meshes, and generic floating controls.

After: deeper tissue-like red range, clearer vessel silhouettes, more legible volume changes, controlled specular highlights, stronger viewer hierarchy, visible technical limits, and compact responsive controls. Facets remain visible because they are present in the source geometry.

## Validation

- Firefox macOS via the LAN development URL: READY, 83 meshes, WebGL active, no `1 Issue` badge.
- Chrome macOS: READY, 83 meshes, responsive narrow layout, no clipped controls.
- Rotation and zoom remain enabled through OrbitControls.
- Loading, error timeout, provenance, and disabled future controls remain intact.
- Current-run before and after screenshots were inspected in the browser at narrow and desktop widths.

## Scientific limits

- The rendering is illustrative and not medically validated.
- The subtle material variation is not a semantic or physiological mapping.
- The source mesh has no texture maps for micro-surface detail and no deformation data.
- More realistic silhouettes require a separately reviewed higher-resolution source or a validated retopology workflow; shader polish cannot create missing anatomical geometry.
- No selection, isolation, annotation, extraction, or cardiac animation functionality was added.
