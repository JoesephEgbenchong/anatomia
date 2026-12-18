// @vitest-environment node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Box3, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import overlay from "../../../public/assets/anatomy/bodyparts3d-skeletal-overlay.manifest.json";
import body from "../../../public/assets/anatomy/bodyparts3d-mvp.manifest.json";
import { fitSurface, morphologyModels, validProfile } from "./morphology";
import { boneName, boneRegion, references, skeletonModels, visibleBones } from "./skeleton";

async function load(model: { file: string; sha256: string }) {
  const bytes = await readFile(`public/assets/anatomy/${model.file}`);
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(model.sha256);
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
}

describe("BodyParts3D integrated skeletal layer", () => {
  it("preserves the source frame, IDs and geometry count inside the original skin envelope", async () => {
    const [{ scene: skeleton }, { scene: anatomy }] = await Promise.all([load(overlay), load({ file: body.file, sha256: body.output.sha256 })]);
    expect(overlay.source.archiveSha256).toBe(body.source.sha256);
    const skin = new Box3();
    anatomy.traverse((node) => {
      if (node instanceof Mesh && node.userData.structureKey === "body") skin.expandByObject(node);
    });
    expect(skin.isEmpty()).toBe(false);
    const expected = new Map(overlay.elements.map((element) => [element.fjId, element]));
    expect(expected.size).toBe(156);
    let triangles = 0;
    skeleton.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const { fjId, sourceConcept } = node.userData;
      const entry = expected.get(fjId);
      expect(entry?.sourceConcept).toBe(sourceConcept);
      expect(node.geometry.index.count / 3).toBe(entry?.triangles);
      expect(entry?.errorMm).toBeLessThanOrEqual(0.7);
      expect(node.position.toArray()).toEqual([0, 0, 0]);
      expect(node.scale.toArray()).toEqual([1, 1, 1]);
      expect(skin.containsBox(new Box3().setFromObject(node))).toBe(true);
      triangles += node.geometry.index.count / 3;
      expected.delete(fjId);
    });
    expect(triangles).toBe(overlay.triangles);
    expect(expected.size).toBe(0);
  });
});

describe("Visible Human skeleton atlas", () => {
  it.each(references)("renders the complete %s source inventory as separately addressable labels", async (reference) => {
    const model = skeletonModels[reference];
    const { scene } = await load(model);
    const expected = new Map(model.bones.map((bone) => [bone.id, bone]));
    let triangles = 0;
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const key = String(node.userData.sourceId);
      const entry = expected.get(key);
      expect(entry).toBeDefined();
      expect(node.geometry.index.count / 3).toBe(entry?.triangles);
      expect(node.geometry.getAttribute("normal")?.count).toBeGreaterThan(0);
      expect(entry?.triangles).toBeGreaterThan(0);
      expect(entry?.triangles).toBeLessThanOrEqual(entry!.sourceTriangles);
      expect(entry?.errorMm).toBeLessThanOrEqual(0.601);
      triangles += node.geometry.index.count / 3;
      expected.delete(key);
    });
    expect(expected.size).toBe(0);
    expect(triangles).toBe(model.triangles);
    expect(new Box3().setFromObject(scene).getSize(new Vector3()).z).toBeGreaterThan(1400);
    for (const id of ["SKULL_CRANIAL_MAXILLA", "STERNUM", "VERTEBRA_C1", "HIP_LEFT", "FEMUR_RIGHT", "PHALANGE_HAND_5_LEFT", "TALUS_RIGHT"]) {
      expect(model.bones.some((bone) => bone.id === id)).toBe(true);
    }
    expect(model.bones.some((bone) => bone.id === "VERTEBRA_L6")).toBe(reference === "female");
  });

  it("finds named bones with regional, laterality and reference filters", () => {
    expect(visibleBones("female", "fr", "legs", "femur gauche").map(({ id }) => id)).toEqual(["FEMUR_LEFT"]);
    expect(visibleBones("female", "en", "arms", "left radius").map(({ id }) => id)).toEqual(["RADIUS_LEFT"]);
    expect(visibleBones("male", "en", "spine", "L6")).toEqual([]);
    expect(visibleBones("female", "de", "spine", "L6").map(({ id }) => id)).toEqual(["VERTEBRA_L6"]);
    expect(boneRegion({ id: "HIP_LEFT", region: "LOWER_EXTREMITY_LEFT" })).toBe("pelvis");
    for (const { id } of skeletonModels.female.bones) expect(boneName(id, "fr")).not.toBe(id);
  });
});

describe("Anny morphology", () => {
  it.each(references)("fits stature and mass within the %s blend grid and reports limits", async (reference) => {
    const model = morphologyModels[reference];
    const { scene } = await load(model);
    const mesh = scene.getObjectByName(`Anny_${reference}`) as Mesh;
    const base = mesh.geometry.getAttribute("position").array as Float32Array;
    const basis = [base, ...mesh.geometry.morphAttributes.position!.map((target) =>
      base.map((value, i) => value + target.array[i]))];
    const indices = mesh.geometry.index!.array;
    const profile = { age: 42, heightCm: 172, weightKg: 73 };
    const fit = fitSurface(basis, indices, profile);
    const taller = fitSurface(basis, indices, { ...profile, heightCm: 183, weightKg: 85 });
    const older = fitSurface(basis, indices, { ...profile, age: 80 });
    expect(fit.fit.limited).toBe(false);
    expect(fit.fit.massKg).toBeCloseTo(73, 1);
    expect(taller.fit.massKg).toBeCloseTo(85, 1);
    const zMax = (vertices: Float32Array) => vertices.reduce((max, value, i) => i % 3 === 2 ? Math.max(max, value) : max, 0);
    expect(zMax(fit.positions)).toBeCloseTo(1720, 3);
    expect(zMax(taller.positions)).toBeCloseTo(1830, 3);
    expect(older.positions.some((value, i) => Math.abs(fit.positions[i] - value) > 2)).toBe(true);
    const limit = fitSurface(basis, indices, { age: 42, heightCm: 140, weightKg: 225 });
    expect(limit.fit.limited).toBe(true);
    expect(limit.fit.massKg).toBeCloseTo(limit.fit.maxKg, 1);
  });

  it("validates the adult-only inputs", () => {
    expect(validProfile({ age: 17, heightCm: 170, weightKg: 70 })).toBe(false);
    expect(validProfile({ age: 18, heightCm: 140, weightKg: NaN })).toBe(false);
    expect(validProfile({ age: 90, heightCm: 210, weightKg: 220 })).toBe(true);
  });
});
