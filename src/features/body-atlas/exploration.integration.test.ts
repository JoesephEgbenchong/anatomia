// @vitest-environment node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Box3, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { buildExplorationSearch, explorationEntry, explorationIndexUrl, explorationRegions, type ExplorationIndex } from "./explorationCatalog";

const catalogue = JSON.parse(await readFile(`public${explorationIndexUrl}`, "utf8")) as ExplorationIndex & {
  references: Record<string, { bytes: number; sha256: string; count: number }>;
};

describe("whole body exploration catalogue", () => {
  it("includes every shipped BodyParts3D mesh, every guided region and resolvable subgroup", () => {
    expect(Object.keys(catalogue.meshes).filter((id) => /^FJ\d+M?$/.test(id))).toHaveLength(2234);
    expect(Object.keys(catalogue.meshes)).toHaveLength(2367);
    expect(Object.keys(catalogue.references)).toHaveLength(10);
    for (const [id, group] of Object.entries(catalogue.concepts)) {
      expect(group.meshes.length, id).toBeGreaterThan(0);
      expect(new Set(group.meshes).size, id).toBe(group.meshes.length);
      expect(group.meshes.every((part) => Boolean(catalogue.meshes[part])), id).toBe(true);
      expect(group.children.every((child) => child !== id && Boolean(catalogue.concepts[child])), id).toBe(true);
      expect(group.initial?.every((part) => group.meshes.includes(part)) ?? true, id).toBe(true);
    }
    for (const id of Object.values(explorationRegions).flat()) expect(explorationEntry(catalogue, id), id).toBeDefined();
    expect(new Set(catalogue.concepts.FMA7309.meshes.map((id) => catalogue.meshes[id].asset)).size).toBeGreaterThan(2);
  });

  it("finds multilingual organs and direct FMA/FJ identifiers across layers", () => {
    const french = buildExplorationSearch(catalogue, "fr");
    expect(french.query("foie").slice(0, 3).map(({ id }) => id)).toContain("liver-male");
    expect(french.query("uterus")[0].id).toBe("uterus-female");
    expect(french.query("oeil gauche")[0].id).toBe("FMA54450");
    expect(french.query("fma:7197")[0].id).toBe("FMA7197");
    expect(french.query("fj3131")[0].id).toBe("FJ3131");
    expect(french.query("inexistant-xyz")).toHaveLength(0);
    expect(buildExplorationSearch(catalogue, "de").query("Gebärmutter")[0].id).toBe("uterus-female");
  });

  it.each(Object.keys(catalogue.references))("loads the verified %s model and its selectable surfaces", async (id) => {
    const reference = catalogue.references[id];
    expect(reference.credits.length).toBeGreaterThan(0);
    expect(reference.license).toBe("https://creativecommons.org/licenses/by/4.0/");
    const bytes = await readFile(`public/assets/anatomy/exploration/${reference.file}`);
    expect(bytes.length).toBe(reference.bytes);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(reference.sha256);
    const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
    const nodes = new Map<string, Mesh>();
    scene.traverse((node) => { if (node instanceof Mesh) nodes.set(node.name, node); });
    expect(nodes.size).toBe(reference.count);
    for (const key of catalogue.concepts[id].meshes) {
      const { node, boundsMm, triangles } = catalogue.meshes[key];
      const mesh = nodes.get(node)!;
      expect(mesh.userData.sourceNode).toBe(node);
      expect(mesh.geometry.index?.count).toBe(triangles * 3);
      const box = new Box3().setFromObject(mesh);
      expect(box.getSize(new Vector3()).length()).toBeGreaterThan(0);
      [...box.min.toArray(), ...box.max.toArray()].forEach((value, axis) => expect(value).toBeCloseTo(boundsMm[axis], 2));
    }
  });
});
