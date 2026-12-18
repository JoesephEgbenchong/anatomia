import { Vector3 } from "three";

// Every solid span is derived from these named atlas elements in native coordinates.
// A change of oxygenation between spans represents an unmodelled exchange bed.
export const flowSpans = {
  pulmonary: [
    ["FJ2423", "z", 1, "low", "rightHeart"],
    ["FJ2966", "z", 1, "low", "pulmonaryArteries"],
    ["FJ3019", "x", -1, "low", "pulmonaryArteries"],
    ["FJ3020", "x", 1, "high", "pulmonaryVeins"],
    ["FJ2425", "x", 1, "high", "leftHeart"],
  ],
  systemic: [
    ["FJ2422", "z", 1, "high", "leftHeart"],
    ["FJ3413", "z", 1, "high", "systemicArteries"],
    ["FJ3411", "y", 1, "high", "systemicArteries"],
    ["FJ1931", "z", -1, "high", "systemicArteries"],
    ["FJ1932", "z", -1, "high", "systemicArteries"],
    ["FJ3565", "z", -1, "high", "systemicArteries"],
    ["FJ3567", "z", -1, "high", "systemicArteries"],
    ["FJ3568", "z", 1, "low", "systemicVeins"],
    ["FJ3566", "z", 1, "low", "systemicVeins"],
    ["FJ3659", "z", 1, "low", "systemicVeins"],
    ["FJ3441", "z", 1, "low", "systemicVeins"],
    ["FJ2424", "z", 1, "low", "rightHeart"],
  ],
};

export const flowMeshIds = new Set(Object.values(flowSpans).flat().map(([id]) => id));

export function crossSectionCenters(geometry, axis, direction) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const vertices = geometry.getAttribute("position");
  const a = new Vector3();
  const b = new Vector3();
  const edgeCenter = new Vector3();
  const points = [];
  for (let section = 1; section <= 15; section++) {
    const height = min[axis] + (max[axis] - min[axis]) * section / 16;
    const centroid = new Vector3();
    let totalLength = 0;
    for (let triangle = 0; triangle < vertices.count; triangle += 3) {
      const endpoints = [];
      for (let i = 0; i < 3; i++) {
        a.fromBufferAttribute(vertices, triangle + i);
        b.fromBufferAttribute(vertices, triangle + (i + 1) % 3);
        if ((a[axis] < height) === (b[axis] < height)) continue;
        endpoints.push(edgeCenter.copy(a).lerp(b, (height - a[axis]) / (b[axis] - a[axis])).clone());
      }
      if (endpoints.length !== 2) continue;
      const length = endpoints[0].distanceTo(endpoints[1]);
      centroid.addScaledVector(endpoints[0].add(endpoints[1]), length / 2);
      totalLength += length;
    }
    if (totalLength > 0) points.push(centroid.divideScalar(totalLength).toArray());
  }
  if (points.length < 2) throw new Error("Missing vessel cross sections");
  return direction < 0 ? points.reverse() : points;
}
