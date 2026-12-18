// @vitest-environment node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Box3, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { cellAsset, cellForOrgan, cellIds, cellModels } from "./cellCatalog";

describe("human cell atlas", () => {
  it.each(cellIds)("loads the %s mesh with its provenance and physical scale", async (id) => {
    const model = cellModels[id];
    const bytes = await readFile(`public${cellAsset(id)}`);
    expect(bytes.length).toBe(model.bytes);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(model.sha256);
    const glb = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const { scene } = await new GLTFLoader().parseAsync(glb, "");
    const mesh = scene.getObjectByName(id) as Mesh;
    expect(mesh).toBeInstanceOf(Mesh);
    expect(mesh.userData).toMatchObject({
      sourceId: model.source.identifier, unit: "µm", license: model.source.license, licenseUrl: model.source.licenseUrl,
    });
    expect(mesh.geometry.index?.count).toBe(model.triangles * 3);
    expect(mesh.geometry.getAttribute("normal").count).toBe(mesh.geometry.getAttribute("position").count);
    expect(model.triangles).toBeGreaterThan(0);
    expect(model.triangles).toBeLessThan(model.sourceTriangles);
    const dimensionsUm = new Box3().setFromObject(scene).getSize(new Vector3()).multiplyScalar(1e6);
    dimensionsUm.toArray().forEach((extent, index) => expect(extent).toBeCloseTo(model.sizeUm[index], 4));
  });

  it("keeps the specimen keys aligned with their associated organs", () => {
    expect(cellForOrgan("heart")).toBe("cardiomyocyte");
    expect(cellForOrgan("brain")).toBe("pyramidal-neuron");
    expect(cellForOrgan("stomach")).toBeUndefined();
  });
});
