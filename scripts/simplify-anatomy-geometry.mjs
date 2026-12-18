import { MeshoptSimplifier } from "meshoptimizer";
import { BufferAttribute, BufferGeometry } from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

await MeshoptSimplifier.ready;

export function simplifyAnatomyGeometry(geometry, desired, toleranceMm) {
  for (const name of Object.keys(geometry.attributes)) {
    if (name !== "position") geometry.deleteAttribute(name);
  }
  const indexed = mergeVertices(geometry, 1e-4);
  const positions = indexed.getAttribute("position").array;
  const [indices, errorMm] = MeshoptSimplifier.simplify(
    Uint32Array.from(indexed.index.array), positions, 3, 3 * desired, toleranceMm, ["ErrorAbsolute", "LockBorder"],
  );
  const [remap, size] = MeshoptSimplifier.compactMesh(indices);
  const vertices = new Float32Array(size * 3);
  for (let old = 0; old < remap.length; old++) {
    if (remap[old] !== 0xffffffff) vertices.set(positions.subarray(3 * old, 3 * old + 3), 3 * remap[old]);
  }
  if (!vertices.length || vertices.some((value) => !Number.isFinite(value))) throw new Error("Invalid output vertices");
  const mesh = new BufferGeometry();
  mesh.setAttribute("position", new BufferAttribute(vertices, 3));
  mesh.setIndex(new BufferAttribute(size <= 65536 ? Uint16Array.from(indices) : indices, 1));
  mesh.computeVertexNormals();
  indexed.dispose();
  return { mesh, triangles: indices.length / 3, errorMm };
}
