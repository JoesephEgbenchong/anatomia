// @vitest-environment node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Box3, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import manifest from "../../../public/assets/anatomy/systems/manifest.json";
import paths from "./flowPaths.generated.json";
import { matchesSystemPart, systemAsset, systemLayers } from "./systemCatalog";

async function load(id: Parameters<typeof systemAsset>[0], entry: { bytes: number; sha256: string }) {
  const bytes = await readFile(`public${systemAsset(id)}`);
  expect(bytes.length).toBe(entry.bytes);
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(entry.sha256);
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
}

describe("BodyParts3D body systems", () => {
  it("partitions all source mesh IDs into addressable layers without copying the flow subset into the count", () => {
    const ids = systemLayers.filter((layer) => layer !== "flow").flatMap((layer) => manifest.layers[layer].elements.map(({ id }) => id));
    expect(ids).toHaveLength(2234);
    expect(new Set(ids).size).toBe(ids.length);
    expect(manifest.sameNativeVertices).toBe(1258);
    expect(manifest.layers.muscles.count).toBe(323);
    expect(manifest.source.license).toBe("CC-BY-4.0");
  });

  it.each(systemLayers)("loads and indexes the %s anatomy from the distributable GLB", async (layer) => {
    const entry = manifest.layers[layer];
    const { scene } = await load(layer, entry);
    const elements = new Map(entry.elements.map((part) => [part.id, part]));
    let triangles = 0;
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const { id, fma } = node.userData;
      const part = elements.get(id);
      const geometry = node.geometry;
      expect(node.name).toBe(id);
      expect(fma).toMatch(/^FMA\d+$/);
      expect(part?.fma).toBe(fma);
      expect(geometry.index.count / 3).toBe(part?.triangles);
      expect(geometry.getAttribute("normal").count).toBe(geometry.getAttribute("position").count);
      expect(node.position.toArray()).toEqual([0, 0, 0]);
      expect(node.scale.toArray()).toEqual([1, 1, 1]);
      triangles += geometry.index.count / 3;
      elements.delete(id);
    });
    expect(elements.size).toBe(0);
    expect(triangles).toBe(entry.triangles);
  });

  it("finds atlas organ regions by group label in French and German", () => {
    const liverRegion = { ...manifest.layers.digestive.elements.find(({ id }) => id === "FJ2816")!, layer: "digestive" as const };
    const airway = { ...manifest.layers.respiratory.elements.find(({ groups }) => groups.includes("FMA7309"))!, layer: "respiratory" as const };
    expect(matchesSystemPart(liverRegion, "foie", "fr")).toBe(true);
    expect(matchesSystemPart(liverRegion, "leber", "de")).toBe(true);
    expect(matchesSystemPart(airway, "poumon droit", "fr")).toBe(true);
    expect(matchesSystemPart(airway, "foie", "fr")).toBe(false);
  });

  it("connects real landmarks in physiological order with one illustrative exchange per circuit", () => {
    expect(paths.pulmonary[0]).toMatchObject({ id: "FJ2423", phase: "rightHeart", oxygen: "low" });
    expect(paths.pulmonary.at(-1)).toMatchObject({ id: "FJ2425", phase: "leftHeart", oxygen: "high" });
    expect(paths.systemic[0]).toMatchObject({ id: "FJ2422", phase: "leftHeart", oxygen: "high" });
    expect(paths.systemic.at(-1)).toMatchObject({ id: "FJ2424", phase: "rightHeart", oxygen: "low" });
    for (const route of Object.values(paths)) {
      expect(route.filter(({ oxygen }, index) => index > 0 && oxygen !== route[index - 1].oxygen)).toHaveLength(1);
      for (const span of route) {
        const element = manifest.layers.flow.elements.find(({ id }) => id === span.id)!;
        expect(element).toBeDefined();
        const [min, max] = element.boundsMm.map((values) => new Vector3().fromArray(values));
        const bounds = new Box3(min, max).expandByScalar(1);
        expect(span.points.length).toBeGreaterThan(1);
        expect(span.points.every((point) => bounds.containsPoint(new Vector3().fromArray(point)))).toBe(true);
      }
    }
  });

  it("renders the experimental discocyte surface with source identification", async () => {
    const { scene } = await load("erythrocyte", manifest.erythrocyte);
    const mesh = scene.getObjectByName("Experimental_discocyte");
    expect(mesh).toBeInstanceOf(Mesh);
    expect((mesh as Mesh).geometry.index?.count).toBe(manifest.erythrocyte.triangles * 3);
    expect(mesh?.userData.member).toMatch(/\/obj\/.*discocyte/);
    expect(mesh?.userData.license).toBe("CC-BY-4.0");
  });
});
