// @vitest-environment node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Box3, Mesh } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { expect, it } from "vitest";
import manifest from "../../../public/assets/anatomy/bodyparts3d-organ-context.manifest.json";

async function load(file: string) {
  const bytes = await readFile(`public/assets/anatomy/${file}`);
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
  const meshes = new Map<string, Mesh>();
  gltf.scene.traverse((object) => {
    if (object instanceof Mesh) meshes.set(object.userData.fjId, object);
  });
  return { bytes, meshes };
}

it("binds the 20 source meshes and preserves each primary organ in its original position", async () => {
  const [{ bytes, meshes }, body] = await Promise.all([
    load(manifest.file), load("bodyparts3d-mvp.glb"),
  ]);
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(manifest.output.sha256);
  expect(meshes.size).toBe(20);
  for (const [id, { elements }] of Object.entries(manifest.concepts)) {
    for (const fj of elements) {
      const mesh = meshes.get(fj);
      expect(mesh?.userData.fmaId).toBe(id);
      expect(mesh?.geometry.getAttribute("position").count).toBeGreaterThan(0);
    }
  }
  for (const [id] of Object.values(manifest.organs)) {
    const [fj] = manifest.concepts[id as keyof typeof manifest.concepts].elements;
    expect(new Box3().setFromObject(meshes.get(fj)!).equals(new Box3().setFromObject(body.meshes.get(fj)!))).toBe(true);
  }
});
