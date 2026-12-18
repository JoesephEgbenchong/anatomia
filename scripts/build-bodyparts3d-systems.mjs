import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { Box3, BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { crossSectionCenters, flowMeshIds, flowSpans } from "./bodyparts3d-flow-paths.mjs";
import { simplifyAnatomyGeometry } from "./simplify-anatomy-geometry.mjs";

const cache = ".cache/anatomy-sources";
const output = "public/assets/anatomy/systems";
const check = process.argv.includes("--check");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const source = {
  dataset: "BodyParts3D 4.0",
  attribution: "BodyParts3D, © The Database Center for Life Science",
  url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html",
  license: "CC-BY-4.0",
  licenseUrl: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html",
  isa: { archive: "isa_BP3D_4.0_obj_99.zip", archiveSha256: "ac7d9ab0b3d75b4c75445f0f39e3782f309bbb321d2191f449773107ae504793", index: "isa_element_parts.txt", indexSha256: "a3de74423f943b0d724ae8f59b3a817f87c423a544f8db98113b1980817cbeaf" },
  partof: { archive: "partof_BP3D_4.0_obj_99.zip", archiveSha256: "9fbc713fffeee924a5a657d9813d84d7eb957bded63adb854931dd5e3eb61c97", index: "partof_element_parts.txt", indexSha256: "3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea" },
};
const bloodSource = {
  file: "erythrocyte.glb", citation: "Waibel, Kiermeyer, Atwell, Rieck, Meier & Marr. Datasets for 3D shape reconstruction from 2D microscopy images.",
  url: "https://doi.org/10.5281/zenodo.7031924", license: "CC-BY-4.0",
  upstream: "Simionato et al., CytoShapeNet, https://doi.org/10.5281/zenodo.4670205",
  member: "dataset_for_3D_reconstruction/obj/0.00_discocyte000136.tif",
  inputSha256: "c544e0c0a181c71c8941f7285c0700ccca968cfeea0b7699ab8a648062df9450",
  changes: "Isosurface at 127.5 from the experimental image volume, centered and normalized to unit diameter, simplified, new normals, GLB conversion.",
};

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.({ target: this });
    });
  }
};

async function loadTable(definition) {
  const [index, archive] = await Promise.all([readFile(join(cache, definition.index)), readFile(join(cache, definition.archive))]);
  const archiveSha256 = sha256(archive);
  if (sha256(index) !== definition.indexSha256 || (definition.archiveSha256 && archiveSha256 !== definition.archiveSha256)) {
    throw new Error(`Unexpected source checksums: ${definition.archive}`);
  }
  const entries = new Map();
  const parts = new Map();
  for (const line of index.toString("utf8").trim().split(/\r?\n/).slice(1)) {
    const [fma, name, fjId] = line.split("\t");
    if (!/^FMA\d+$/.test(fma) || !/^FJ\d+M?$/.test(fjId) || !name) throw new Error(`Unexpected row: ${line}`);
    if (!entries.has(fma)) entries.set(fma, { fma, name, ids: new Set() });
    if (!parts.has(fjId)) parts.set(fjId, []);
    const concept = entries.get(fma);
    concept.ids.add(fjId);
    parts.get(fjId).push(concept);
  }
  return { entries, parts };
}

const [isa, partof] = await Promise.all([loadTable(source.isa), loadTable(source.partof)]);
if (isa.parts.size !== 2234 || partof.entries.get("FMA20394").ids.size !== 1258 || [...partof.parts.keys()].some((id) => !isa.parts.has(id))) {
  throw new Error("Unexpected relationship between the PART-OF and IS-A releases");
}

function members(table, ...roots) {
  return new Set(roots.flatMap((fma) => {
    const concept = table.entries.get(fma);
    if (!concept) throw new Error(`Unknown layer concept: ${fma}`);
    return [...concept.ids];
  }));
}

const colors = {
  skin: "#cbb0a0", heart: "#a84f5b", arteries: "#bb484a", veins: "#447a9f", muscles: "#bc7567",
  bones: "#d8bd9d", respiratory: "#a085a9", digestive: "#b67a46", urinary: "#995a69", nervous: "#b18d41",
  endocrine: "#a684ae", reproductive: "#ad798e", other: "#79949b",
};
const membership = {
  skin: members(isa, "FMA7163"),
  heart: members(partof, "FMA7088"),
  arteries: members(isa, "FMA50720"),
  veins: members(isa, "FMA50723"),
  nervous: new Set([...members(partof, "FMA7157"), ...members(isa, "FMA65132")]),
  bones: new Set([...members(partof, "FMA23876"), ...members(isa, "FMA5018")]),
  muscles: members(isa, "FMA5022"),
  respiratory: members(partof, "FMA7158"),
  digestive: members(partof, "FMA7152"),
  urinary: members(partof, "FMA7159"),
  endocrine: members(partof, "FMA9668"),
  reproductive: new Set([...members(partof, "FMA7160"), ...members(isa, "FMA7210", "FMA19387", "FMA19388")]),
};
// Some IS-A organs are absent from their system's PART-OF membership table.
for (const [layer, roots] of Object.entries({
  digestive: ["FMA7198", "FMA13365", "FMA15755", "FMA15756", "FMA15757"],
  urinary: ["FMA7203"], respiratory: ["FMA7394"],
})) {
  for (const id of members(isa, ...roots)) membership[layer].add(id);
}
const searchGroups = new Map([
  ...["FMA7197", "FMA7309", "FMA7310", "FMA7198", "FMA15900"].map((id) => [id, members(partof, id)]),
  ["FMA7203", members(isa, "FMA7203")],
]);
for (const id of members(isa, "FMA13365", "FMA15755", "FMA15756", "FMA15757")) searchGroups.get("FMA7197").add(id);

function pickConcept(id) {
  const concepts = [...isa.parts.get(id), ...(partof.parts.get(id) ?? [])];
  return concepts.sort((a, b) => a.ids.size - b.ids.size || a.name.length - b.name.length || a.fma.localeCompare(b.fma))[0];
}

const groupNames = [...Object.keys(membership), "other", "flow"];
const scenes = Object.fromEntries(groupNames.map((name) => {
  const group = new Group();
  group.name = `BodyParts3D_4_0_${name}`;
  group.userData = { source: source.attribution, license: source.license, coordinates: "native mm" };
  return [name, group];
}));
const layers = Object.fromEntries(groupNames.map((name) => [name, []]));
const materials = new Map();
const material = (color) => {
  if (!materials.has(color)) materials.set(color, new MeshStandardMaterial({ color, roughness: 0.81 }));
  return materials.get(color);
};

const exec = promisify(execFile);
const work = await mkdtemp(join(tmpdir(), "bp3d-systems-"));
const loader = new OBJLoader();
const exporter = new GLTFExporter();
const coordinates = new Map();
const flowIds = new Set([...flowMeshIds, "FJ2924", "FJ2925", "FJ3645", "FJ2438", "FJ2439", "FJ2419", "FJ2430", "FJ2437", "FJ2418", "FJ2429", "FJ2432"]);
const oxygenInFlow = new Map(Object.values(flowSpans).flat().map(([id, , , level, phase]) => [id, phase.endsWith("Heart") ? "heart" : level]));
const changes = ["Vertex welding at 0.0001 mm", "Error-constrained simplification with locked borders", "Recomputed normals", "Separated GLB layers with unchanged native coordinates"];

async function save(file, content) {
  if (check) {
    if (!content.equals(await readFile(file))) throw new Error(`Build differs: ${file}`);
  } else {
    await writeFile(file, content);
  }
}

try {
  for (const [archive, table, directory] of [[source.isa.archive, isa, "isa"], [source.partof.archive, partof, "partof"]]) {
    const target = join(work, directory);
    await exec("unzip", ["-j", "-q", "-n", join(cache, archive), "*.obj", "-d", target]);
    const files = await readdir(target);
    if (files.length !== table.parts.size || files.some((file) => !file.endsWith(".obj") || !table.parts.has(file.slice(0, -4)))) {
      throw new Error(`Archive inventory differs from official table: ${archive}`);
    }
  }

  for (const id of [...isa.parts.keys()].sort()) {
    const isaObj = await readFile(join(work, "isa", `${id}.obj`));
    const partofObj = partof.parts.has(id) ? await readFile(join(work, "partof", `${id}.obj`)) : null;
    if (partofObj) {
      const positions = (bytes) => bytes.toString("utf8").match(/^v\s+.*$/gm)?.join("\n");
      if (positions(isaObj) !== positions(partofObj)) throw new Error(`Different native vertices between archives: ${id}`);
    }
    const geometrySource = partofObj ? "partof" : "isa";
    const children = loader.parse((partofObj ?? isaObj).toString("utf8")).children;
    if (children.length !== 1 || !(children[0] instanceof Mesh)) throw new Error(`Expected a single surface: ${id}`);
    const geometry = children[0].geometry;
    const layer = Object.keys(membership).find((key) => membership[key].has(id)) ?? "other";
    const { fma, name } = pickConcept(id);
    const sourceTriangles = geometry.getAttribute("position").count / 3;
    const target = layer === "skin" ? 22000 : layer === "muscles" ? 760 : 580;
    const tolerance = layer === "skin" ? 1.15 : layer === "arteries" || layer === "veins" ? 0.35 : 0.85;
    const { mesh, triangles, errorMm } = simplifyAnatomyGeometry(geometry, Math.min(sourceTriangles, target), tolerance);
    if (!triangles || errorMm > tolerance) throw new Error(`Invalid LOD: ${id}`);
    mesh.computeBoundingBox();
    const groups = [...searchGroups].filter(([, ids]) => ids.has(id)).map(([concept]) => concept);
    const element = { id, fma, name, groups, geometrySource, sourceTriangles, triangles, errorMm,
      boundsMm: [mesh.boundingBox.min.toArray(), mesh.boundingBox.max.toArray()] };
    const node = new Mesh(mesh, material(colors[layer]));
    node.name = id;
    node.userData = { id, fma, name, layer, groups, geometrySource };
    scenes[layer].add(node);
    layers[layer].push(element);
    if (flowIds.has(id)) {
      coordinates.set(id, geometry);
      const oxygen = oxygenInFlow.get(id) ?? ({ FJ2924: "low", FJ2925: "high", FJ3645: "low" })[id] ?? "heart";
      const color = oxygen === "high" ? colors.arteries : oxygen === "low" ? colors.veins : colors.heart;
      const flowNode = new Mesh(mesh, material(color));
      flowNode.name = id;
      flowNode.userData = node.userData;
      scenes.flow.add(flowNode);
      layers.flow.push(element);
    } else {
      geometry.dispose();
    }
  }

  const paths = Object.fromEntries(Object.entries(flowSpans).map(([route, spans]) => [route, spans.map(([id, axis, direction, oxygen, phase]) => {
    const geometry = coordinates.get(id);
    if (!geometry) throw new Error(`Missing circulation span: ${id}`);
    const points = crossSectionCenters(geometry, axis, direction).map((point) => point.map((n) => Math.round(n * 1000) / 1000));
    return { id, oxygen, phase, points };
  })]));

  await mkdir(output, { recursive: true });
  const manifest = { source, coordinates: "Native BodyParts3D coordinates in millimetres, Z up", changes,
    uniqueMeshes: isa.parts.size, sameNativeVertices: partof.parts.size, layers: {} };
  for (const [layer, scene] of Object.entries(scenes)) {
    const elements = layers[layer];
    if (!elements.length) throw new Error(`Empty anatomical layer: ${layer}`);
    const file = `${layer}.glb`;
    const glb = Buffer.from(await exporter.parseAsync(scene, { binary: true }));
    const bounds = new Box3().setFromObject(scene);
    manifest.layers[layer] = { file, count: elements.length, triangles: elements.reduce((total, item) => total + item.triangles, 0),
      bytes: glb.length, sha256: sha256(glb), boundsMm: [bounds.min.toArray(), bounds.max.toArray()], elements };
    await save(join(output, file), glb);
    console.log(`${layer}: ${elements.length} structures, ${manifest.layers[layer].triangles} triangles, ${glb.length} bytes`);
  }
  const [positions, indices] = await Promise.all([readFile(join(cache, "cells/erythrocyte.positions")), readFile(join(cache, "cells/erythrocyte.indices"))]);
  const raw = new BufferGeometry();
  raw.setAttribute("position", new BufferAttribute(new Float32Array(positions.buffer, positions.byteOffset, positions.length / 4), 3));
  raw.setIndex(new BufferAttribute(new Uint32Array(indices.buffer, indices.byteOffset, indices.length / 4), 1));
  const { mesh, triangles } = simplifyAnatomyGeometry(raw, 1400, 0.012);
  const bloodCell = new Mesh(mesh, material("#c14046"));
  bloodCell.name = "Experimental_discocyte";
  bloodCell.userData = bloodSource;
  const bloodGlb = Buffer.from(await exporter.parseAsync(bloodCell, { binary: true }));
  manifest.erythrocyte = { ...bloodSource, triangles, bytes: bloodGlb.length, sha256: sha256(bloodGlb) };
  await save(join(output, bloodSource.file), bloodGlb);
  await save(join(output, "manifest.json"), Buffer.from(JSON.stringify(manifest) + "\n"));
  await mkdir("src/features/body-systems", { recursive: true });
  await save("src/features/body-systems/flowPaths.generated.json", Buffer.from(JSON.stringify(paths) + "\n"));
} finally {
  await rm(work, { recursive: true, force: true });
}
