import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Group, Matrix4, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { simplifyAnatomyGeometry } from "./simplify-anatomy-geometry.mjs";

const cache = ".cache/anatomy-sources";
const output = "public/assets/anatomy/exploration";
const check = process.argv.includes("--check");
const download = process.argv.includes("--download");
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const ccBy = "https://creativecommons.org/licenses/by/4.0/";
const sys = JSON.parse(await readFile("public/assets/anatomy/systems/manifest.json", "utf8"));
const definitions = JSON.parse(await readFile("scripts/body-exploration-hra.json", "utf8"));
const meshes = {};
const concepts = {};
const references = {};

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.({ target: this });
    });
  }
};

async function save(file, content) {
  const path = join(output, file);
  if (check) {
    if (!content.equals(await readFile(path))) throw new Error(`Build differs: ${path}`);
  } else {
    await writeFile(path, content);
  }
}

async function table(file, checksum) {
  const bytes = await readFile(join(cache, file));
  if (hash(bytes) !== checksum) throw new Error(`Unexpected BodyParts3D SHA-256: ${file}`);
  return bytes.toString("utf8").trim().split(/\r?\n/).slice(1).map((line) => line.split("\t"));
}

function bounds(min, max) {
  return [...min, ...max].map((n) => Math.round(n * 1000) / 1000);
}

for (const [layer, group] of Object.entries(sys.layers)) {
  if (layer === "flow") continue;
  for (const { id, fma, name, boundsMm, triangles } of group.elements) {
    if (meshes[id]) throw new Error(`Duplicate BodyParts3D mesh ${id}`);
    meshes[id] = { name, ontologyId: fma, asset: `/assets/anatomy/systems/${group.file}`, node: id, boundsMm: bounds(...boundsMm), triangles };
  }
}

// Prefer the PART-OF display name and preserve the union of memberships from the two tables.
for (const dataset of [sys.source.partof, sys.source.isa]) {
  for (const [id, name, fj] of await table(dataset.index, dataset.indexSha256)) {
    if (!meshes[fj]) throw new Error(`Missing mesh ${fj} for ${id}`);
    const concept = concepts[id] ??= { name, ontologyId: id, meshes: new Set(), children: [] };
    concept.meshes.add(fj);
  }
}

const relationFile = "partof_inclusion_relation_list.txt";
const relationSha256 = "1b40738270931e3c1d955ce34e0fce0d8d10d8c5ad543463e40b4b4c0243007c";
for (const [parent, , child] of await table(relationFile, relationSha256)) {
  const outer = concepts[parent];
  const inner = concepts[child];
  if (parent !== child && outer && inner && [...inner.meshes].some((id) => outer.meshes.has(id))) outer.children.push(child);
}
for (const concept of Object.values(concepts)) {
  concept.meshes = [...concept.meshes].sort();
  concept.children = [...new Set(concept.children)].sort();
}

async function referenceFile(id, suffix, url) {
  const file = join(cache, "hra", `${id}.${suffix}`);
  try {
    return await readFile(file);
  } catch (error) {
    if (!download || error.code !== "ENOENT") throw error;
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new Error(`HRA request failed (${response.status}): ${url}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    await writeFile(file, bytes);
    return bytes;
  }
}

function crosswalkRows(bytes) {
  const rows = new Map();
  for (const line of bytes.toString("utf8").trim().split(/\r?\n/).slice(1)) {
    const row = Array.from(line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g), (match) =>
      (match[1]?.replaceAll('""', '"') ?? match[2]).trim());
    const [node, ontologyId, name] = row;
    if (!node || !name) continue;
    if (!rows.has(node)) rows.set(node, { name, ontologyId: /^(?:UBERON|FMA):\d+$/.test(ontologyId) ? ontologyId : null });
  }
  return rows;
}

const loader = new GLTFLoader();
const exporter = new GLTFExporter();
const toMillimetresZUp = new Matrix4().makeRotationX(Math.PI / 2).scale(new Vector3(1000, 1000, 1000));
await mkdir(output, { recursive: true });
await mkdir(join(cache, "hra"), { recursive: true });

for (const [id, version, originalFile, originalSha256, crosswalkSha256] of definitions) {
  const base = `https://cdn.humanatlas.io/digital-objects/ref-organ/${id}/${version}`;
  const url = `${base}/assets/${originalFile}`;
  const crosswalkUrl = `${base}/assets/crosswalk.csv`;
  const [raw, crosswalk, metadata] = await Promise.all([
    referenceFile(id, "glb", url), referenceFile(id, "crosswalk.csv", crosswalkUrl), referenceFile(id, "metadata.json", `${base}/metadata.json`),
  ]);
  const meta = JSON.parse(metadata);
  const distributions = meta.was_derived_from?.distributions?.map(({ downloadUrl }) => downloadUrl) ?? [];
  if (hash(raw) !== originalSha256 || hash(crosswalk) !== crosswalkSha256 || meta.version !== version || meta.license !== ccBy ||
      meta.publisher !== "HuBMAP" || !distributions.includes(url) || !distributions.includes(crosswalkUrl)) {
    throw new Error(`Unverified HRA inputs: ${id}`);
  }
  const credits = meta.was_derived_from?.creators?.map(({ fullName, label }) => fullName || label).filter(Boolean);
  if (!credits?.length) throw new Error(`Missing HRA creators: ${id}`);
  const { scene } = await loader.parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), "");
  scene.updateMatrixWorld(true);
  const labels = crosswalkRows(crosswalk);
  const file = `${id}-${version}.glb`;
  const asset = `/assets/anatomy/exploration/${file}`;
  const outputScene = new Group();
  outputScene.name = id;
  outputScene.userData = { source: meta.see_also, credits, license: ccBy };
  const allIds = [];
  const rootName = id === "lung-male" ? "VH_M_lungs" : labels.keys().next().value;
  const defaultName = id === "liver-male" ? "VH_M_liver_capsule" : undefined;
  const normalizedId = (name) => `${id}/${name}`;

  // Preserve all source surfaces and use the exact source node identifier when its crosswalk is silent.
  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const key = normalizedId(node.name);
    if (!node.name || meshes[key] || Array.isArray(node.material)) throw new Error(`Ambiguous HRA mesh: ${key}`);
    const original = node.geometry.clone();
    original.applyMatrix4(node.matrixWorld).applyMatrix4(toMillimetresZUp);
    const count = (original.index?.count ?? original.getAttribute("position").count) / 3;
    const { mesh, triangles } = simplifyAnatomyGeometry(original, Math.min(count, 4800), 0.12);
    mesh.computeBoundingBox();
    const box = mesh.boundingBox;
    if (!triangles || box.isEmpty()) throw new Error(`Empty HRA surface: ${key}`);
    const material = new MeshStandardMaterial({ color: node.material.color, roughness: 0.73 });
    const outputNode = new Mesh(mesh, material);
    outputNode.name = node.name;
    outputNode.userData = { sourceNode: node.name, source: meta.see_also };
    outputScene.add(outputNode);
    const { name, ontologyId } = labels.get(node.name) ?? { name: node.name, ontologyId: null };
    meshes[key] = { name, ontologyId, asset, node: node.name, boundsMm: bounds(box.min.toArray(), box.max.toArray()), triangles, reference: id };
    allIds.push(key);
    original.dispose();
  });

  function recordGroup(node) {
    const children = node.children.map(recordGroup).filter(Boolean);
    const ownId = normalizedId(node.name);
    const direct = meshes[ownId] ? [ownId] : [];
    const members = [...new Set([...direct, ...children.flatMap((child) => concepts[child]?.meshes ?? [child])])];
    if (!members.length) return null;
    if (members.length > 1 && node.name) {
      const { name, ontologyId } = labels.get(node.name) ?? { name: node.name, ontologyId: null };
      concepts[ownId] = { name, ontologyId, meshes: members, children: children.filter((child) => concepts[child]), reference: id };
      return ownId;
    }
    return members[0];
  }

  const hierarchy = scene.children.map(recordGroup).filter((child) => child && concepts[child]);
  const root = concepts[normalizedId(rootName)];
  const overviewOmissions = ["VH_M_femur_L", "VH_M_tibia_L", "VH_M_fibula_L"].map(normalizedId);
  const defaultVisible = defaultName ? [normalizedId(defaultName)] : id === "lung-male" ? root.meshes
    : id === "knee-male-left" ? allIds.filter((key) => !overviewOmissions.includes(key)) : allIds;
  if (!defaultVisible.every((key) => meshes[key])) throw new Error(`Invalid HRA overview for ${id}`);
  concepts[id] = { name: labels.get(rootName)?.name ?? meta.title, ontologyId: labels.get(rootName)?.ontologyId ?? null,
    meshes: allIds, children: root?.children ?? hierarchy, initial: defaultVisible, reference: id };
  if (id === "lung-male") {
    concepts[id].children.push(normalizedId("VH_M_tracheobronchial_tree"));
  }
  const bytes = Buffer.from(await exporter.parseAsync(outputScene, { binary: true }));
  references[id] = { file, version, page: meta.see_also, title: meta.was_derived_from.title, credits,
    license: ccBy, licenseMetadata: `${base}/metadata.json`, url, originalSha256, crosswalkUrl, crosswalkSha256,
    changes: "Baked node transforms, metre-to-millimetre and Y-up to Z-up conversion, vertex welding and simplification with locked borders, recomputed normals",
    bytes: bytes.length, sha256: hash(bytes), count: allIds.length };
  await save(file, bytes);
  console.log(`${id} ${version}: ${allIds.length} meshes, ${bytes.length} bytes`);
}

const index = { meshes, concepts, references, bodyparts: { count: sys.uniqueMeshes,
  tables: [sys.source.partof, sys.source.isa].map(({ index, indexSha256 }) => ({ index, indexSha256 })), relationFile, relationSha256 } };
await save("catalog-v1.json", Buffer.from(JSON.stringify(index) + "\n"));
console.log(`Catalog: ${Object.keys(concepts).length} concepts, ${Object.keys(meshes).length} meshes`);
