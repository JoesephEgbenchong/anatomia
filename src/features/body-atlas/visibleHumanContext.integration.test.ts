// @vitest-environment node

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Box3, Mesh, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { buildExplorationSearch, explorationCatalogueUrl, visibleExplorationMeshes, type ExplorationIndex } from "./explorationCatalog";

type ContextIndex = ExplorationIndex & { frame: NonNullable<ExplorationIndex["frame"]>; references: Record<string,
  { files: { file: string; sha256: string; bytes: number; count: number }[]; excludedNodes: string[] }> };

async function catalogue(body: "female" | "male") {
  return JSON.parse(await readFile(`public${explorationCatalogueUrl(body)}`, "utf8")) as ContextIndex;
}

function centre(bounds: number[]) {
  return new Box3(new Vector3(...bounds.slice(0, 3)), new Vector3(...bounds.slice(3))).getCenter(new Vector3());
}

describe("Visible Human anatomy in context", () => {
  it.each(["female", "male"] as const)("keeps the %s anatomy and envelope in the same source frame", async (body) => {
    const index = await catalogue(body);
    const { frame, concepts, meshes, references } = index;
    const envelope = meshes[frame.skin];
    const [xmin, ymin, zmin, xmax, ymax, zmax] = envelope.boundsMm;
    const bounds = new Box3(new Vector3(xmin, ymin, zmin), new Vector3(xmax, ymax, zmax));
    expect(frame.sex).toBe(body);
    expect(zmax - zmin).toBeGreaterThan(1500);
    expect(concepts[frame.overview].meshes.length).toBeGreaterThan(400);
    for (const id of concepts[frame.overview].meshes) {
      expect(bounds.containsPoint(centre(meshes[id].boundsMm)), id).toBe(true);
      expect(meshes[id].reference, id).toBe(frame.reference);
    }
    for (const [id, concept] of Object.entries(concepts)) {
      expect(concept.children.every((key) => concepts[key]), id).toBe(true);
      expect(concept.meshes.every((key) => meshes[key]), id).toBe(true);
      expect(concept.initial?.every((part) => concept.meshes.includes(part)) ?? true, id).toBe(true);
    }
    const expected = new Set(Object.keys(meshes));
    const source = references[frame.reference];
    expect(source.license).toBe("https://creativecommons.org/licenses/by/4.0/");
    for (const packed of source.files) {
      const path = `/assets/anatomy/visible-human/${packed.file}`;
      const bytes = await readFile(`public${path}`);
      expect(bytes.length).toBe(packed.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(packed.sha256);
      const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
      let rendered = 0;
      scene.traverse((node) => {
        if (!(node instanceof Mesh)) return;
        const { id, frame: nodeFrame, sourceNode } = node.userData;
        expect(expected.delete(id)).toBe(true);
        expect(nodeFrame).toBe(body);
        expect(meshes[id].asset).toBe(path);
        expect(meshes[id].node).toBe(node.name);
        expect(id.endsWith(`/${sourceNode}`)).toBe(true);
        expect(node.geometry.index.count / 3).toBe(meshes[id].triangles);
        expect(node.position.toArray()).toEqual([0, 0, 0]);
        expect(node.scale.toArray()).toEqual([1, 1, 1]);
        rendered += 1;
      });
      expect(rendered).toBe(packed.count);
    }
    expect(expected.size).toBe(0);
  });

  it("routes uterus, ovary, prostate and genital ducts to the matching body", async () => {
    const [female, male] = await Promise.all([catalogue("female"), catalogue("male")]);
    const femaleSearch = buildExplorationSearch(female, "fr");
    const maleSearch = buildExplorationSearch(male, "fr");
    const uterus = femaleSearch.query("utérus")[0].id;
    const prostate = maleSearch.query("prostate")[0].id;
    expect(uterus).toBe("united-female/VH_F_uterus");
    expect(prostate).toBe("united-male/VH_M_prostate_gland");
    expect(femaleSearch.query("ovaire gauche").some(({ id }) => id === "united-female/VH_F_left_ovary")).toBe(true);
    expect(maleSearch.query("voies génitales masculines")[0].id).toBe("united-male/VH_M_male_genital_duct");
    expect(femaleSearch.query("prostate")).toHaveLength(0);
    expect(maleSearch.query("utérus")).toHaveLength(0);
    expect(Object.keys(female.meshes).some((id) => id.includes("placenta"))).toBe(false);
    for (const [index, organ] of [[female, uterus], [male, prostate]] as const) {
      const lungs = index.concepts[`${index.frame.reference}/VH_${index.frame.sex === "female" ? "F" : "M"}_lungs`];
      const lungHeight = Math.min(...lungs.meshes.map((id) => centre(index.meshes[id].boundsMm).z));
      const organHeight = Math.max(...index.concepts[organ].meshes.map((id) => centre(index.meshes[id].boundsMm).z));
      expect(lungHeight - organHeight).toBeGreaterThan(220);
    }
  });

  it("shows hidden detail surfaces in context on selection and isolates only the chosen surface on request", async () => {
    const index = await catalogue("female");
    const liver = index.concepts["united-female/VH_F_liver"];
    const selected = liver.meshes.find((id) => !liver.initial?.includes(id))!;
    const visible = visibleExplorationMeshes(liver, selected, false, index.frame.skin);
    expect(visible).toContain(selected);
    expect(visible.length).toBeGreaterThan(1);
    expect(visibleExplorationMeshes(liver, selected, true, index.frame.skin)).toEqual([selected]);
  });
});
