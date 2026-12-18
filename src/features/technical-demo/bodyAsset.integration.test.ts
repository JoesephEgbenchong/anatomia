// @vitest-environment node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { Box3, Mesh } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";

async function load(file: string) {
  const bytes = await readFile(path.join(process.cwd(), "public/assets/anatomy", file));
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
  return gltf.scene;
}

describe("BodyParts3D MVP body GLB", () => {
  it("contains the original 88 meshes of the body envelope and organ compounds", async () => {
    const scene = await load("bodyparts3d-mvp.glb");
    const keys = new Set<string>();
    let meshes = 0;
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      meshes += 1;
      keys.add(String(object.userData.structureKey));
      expect(object.geometry.getAttribute("position")?.count).toBeGreaterThan(0);
      expect(object.geometry.getAttribute("normal")?.count).toBeGreaterThan(0);
    });
    expect(meshes).toBe(88);
    expect(keys).toEqual(new Set(["body", "heart", "stomach", "right-kidney", "left-kidney", "bladder"]));
    expect(new Box3().setFromObject(scene).isEmpty()).toBe(false);
  });

  it("places the source brain in the head bounds of the body without a local transform", async () => {
    const [body, brain] = await Promise.all([load("bodyparts3d-mvp.glb"), load("bodyparts3d-brain.glb")]);
    const bodyBounds = new Box3().setFromObject(body);
    const brainBounds = new Box3().setFromObject(brain);
    expect(bodyBounds.containsBox(brainBounds)).toBe(true);
    expect(brainBounds.min.z).toBeGreaterThan(bodyBounds.min.z + 0.8 * (bodyBounds.max.z - bodyBounds.min.z));
    brain.traverse((object) => {
      if (object instanceof Mesh) {
        expect(object.getWorldPosition(object.position.clone()).toArray()).toEqual([0, 0, 0]);
        expect(object.scale.toArray()).toEqual([1, 1, 1]);
      }
    });
  });
});
