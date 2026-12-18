// @vitest-environment node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Box3, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { expect, it } from "vitest";
import manifest from "../../../public/assets/anatomy/bodyparts3d-brain.manifest.json";
import { brainConcepts, brainGeometry, brainMeshIds, isBrainMesh, selectionMeshes, wholeBrain } from "./brainAnatomy";

it("loads all 59 source meshes with their IDs, indexed triangles, normals and original bounds", async () => {
  const bytes = await readFile(`public/assets/anatomy/${manifest.file}`);
  expect(bytes.byteLength).toBe(manifest.output.bytes);
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(manifest.output.sha256);
  expect(manifest.license.spdx).toBe("CC-BY-4.0");
  const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
  const meshes = new Map<string, Mesh>();
  const vector = new Vector3();
  let triangles = 0;

  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const id = object.userData.fjId as string;
    expect(isBrainMesh(id)).toBe(true);
    if (!isBrainMesh(id)) throw new Error(`Unknown mesh ${id}`);
    expect(meshes.has(id)).toBe(false);
    expect(object.name).toBe(id);
    expect(object.visible).toBe(true);
    const source = brainGeometry[id];
    const points = object.geometry.getAttribute("position");
    const normals = object.geometry.getAttribute("normal");
    expect(points.count).toBe(source.vertices);
    expect(normals.count).toBe(points.count);
    expect(object.geometry.index?.count).toBe(source.triangles * 3);
    const bounds = new Box3().setFromObject(object);
    expect([bounds.min.toArray(), bounds.max.toArray()]).toEqual(source.boundsMm);
    expect([0, Math.floor(normals.count / 2), normals.count - 1].every((index) =>
      Math.abs(vector.fromBufferAttribute(normals, index).length() - 1) < 1e-6)).toBe(true);
    triangles += source.triangles;
    meshes.set(id, object);
  });

  expect(manifest.concept).toBe(wholeBrain);
  expect(meshes.size).toBe(manifest.output.meshCount);
  expect(meshes.size).toBe(59);
  expect(triangles).toBe(322262);
  expect(triangles).toBe(manifest.output.triangles);
  expect(new Set(meshes.keys())).toEqual(new Set(brainMeshIds));
  expect(new Set(meshes.keys())).toEqual(new Set(selectionMeshes(wholeBrain)));
  expect(brainConcepts).toHaveLength(19);
  for (const concept of brainConcepts) {
    const ids = selectionMeshes(concept);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => meshes.has(id))).toBe(true);
  }
  expect(selectionMeshes("FMA72713")).toEqual(["FJ1807"]);
  expect(selectionMeshes("FMA78454")).toEqual(["FJ1730"]);
});
