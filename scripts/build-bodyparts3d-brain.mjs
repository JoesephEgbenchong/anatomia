import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { Box3, BufferAttribute, Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

const exec = promisify(execFile);
const digest = (data) => createHash("sha256").update(data).digest("hex");
const source = {
  dataset: "BodyParts3D 4.0 PART-OF",
  url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html",
  archive: "partof_BP3D_4.0_obj_99.zip",
  archiveSha256: "9fbc713fffeee924a5a657d9813d84d7eb957bded63adb854931dd5e3eb61c97",
  index: "partof_element_parts.txt",
  indexSha256: "3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea",
};
const cache = ".cache/anatomy-sources";
const outputDir = "public/assets/anatomy";
const file = "bodyparts3d-brain.glb";
const manifestPath = `${outputDir}/bodyparts3d-brain.manifest.json`;
const whole = "FMA50801";
const curated = [
  whole, "FMA61819", "FMA67292", "FMA242182", "FMA242180", "FMA67944",
  "FMA79876", "FMA61993", "FMA67943", "FMA62004", "FMA72714", "FMA72713",
  "FMA62008", "FMA242787", "FMA78450", "FMA78449", "FMA78454", "FMA78469", "FMA78467",
];
const table = await readFile(`${cache}/${source.index}`);
if (digest(table) !== source.indexSha256 ||
    digest(await readFile(`${cache}/${source.archive}`)) !== source.archiveSha256) {
  throw new Error("Unexpected BodyParts3D PART-OF inputs");
}

const concepts = Object.fromEntries(curated.map((id) => [id, { name: "", elements: [] }]));
for (const row of table.toString("utf8").split(/\r?\n/).slice(1)) {
  const [id, name, fjId] = row.split("\t");
  if (!Object.hasOwn(concepts, id)) continue;
  if (!/^FJ\d+$/.test(fjId)) throw new Error(`Invalid FJ ID for ${id}`);
  const concept = concepts[id];
  if (concept.name && concept.name !== name) throw new Error(`Conflicting names for ${id}`);
  concept.name = name;
  if (!concept.elements.includes(fjId)) concept.elements.push(fjId);
}
const elements = concepts[whole].elements.sort();
const known = new Set(elements);
if (known.size !== 59) throw new Error("Expected 59 unique FMA50801 meshes");
for (const [id, concept] of Object.entries(concepts)) {
  if (!concept.elements.length || concept.elements.some((element) => !known.has(element))) {
    throw new Error(`Invalid brain concept subset ${id}`);
  }
  concept.elements.sort();
}

// Index exact Float32 position/normal pairs and keep triangle order and winding.
function indexGeometry(geometry) {
  const points = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");
  if (geometry.index || geometry.getAttribute("uv") || points.count % 3 !== 0 ||
      points.count === 0 || normals?.count !== points.count) {
    throw new Error("Expected complete unindexed position and normal triangles");
  }
  const vertices = new Map();
  const positions = [];
  const directions = [];
  const indices = [];
  for (let i = 0; i < points.count; i++) {
    const point = [points.getX(i), points.getY(i), points.getZ(i)];
    const normal = [normals.getX(i), normals.getY(i), normals.getZ(i)];
    if (![...point, ...normal].every(Number.isFinite) || Math.hypot(...normal) === 0) {
      throw new Error("Invalid source vertex or normal");
    }
    const key = `${point.join(",")}/${normal.join(",")}`;
    let index = vertices.get(key);
    if (index === undefined) {
      index = vertices.size;
      vertices.set(key, index);
      positions.push(...point);
      const length = Math.hypot(...normal);
      directions.push(...normal.map((value) => value / length));
    }
    indices.push(index);
  }
  geometry.clearGroups();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(directions), 3));
  geometry.setIndex(indices);
}

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.({ target: this });
    });
  }
};

const loader = new OBJLoader();
const scene = new Group();
scene.name = "BodyParts3D_4_0_FMA50801";
const material = new MeshStandardMaterial();
const geometry = {};
const box = new Box3();
let triangles = 0;
for (const id of elements) {
  const { stdout } = await exec("unzip", ["-p", `${cache}/${source.archive}`, `*/${id}.obj`], { maxBuffer: 8 * 1024 * 1024 });
  const sourceId = stdout.match(/^# File ID : (FJ\d+)\r?$/m)?.[1];
  const sourceFma = stdout.match(/^# Concept ID : (FMA\d+)\r?$/m)?.[1];
  const sourceName = stdout.match(/^# English name : (.+?)\r?$/m)?.[1];
  if (sourceId !== id || !sourceFma || !sourceName) throw new Error(`Invalid OBJ metadata for ${id}`);
  const model = loader.parse(stdout);
  const meshes = model.children.filter((child) => child instanceof Mesh);
  if (meshes.length !== 1) throw new Error(`Expected one mesh for ${id}`);
  const [mesh] = meshes;
  indexGeometry(mesh.geometry);
  mesh.name = id;
  mesh.userData = { fjId: id };
  mesh.material = material;
  mesh.geometry.computeBoundingBox();
  box.union(mesh.geometry.boundingBox);
  geometry[id] = {
    sourceFma, sourceName,
    vertices: mesh.geometry.getAttribute("position").count,
    triangles: mesh.geometry.index.count / 3,
    boundsMm: [mesh.geometry.boundingBox.min.toArray(), mesh.geometry.boundingBox.max.toArray()],
  };
  triangles += geometry[id].triangles;
  scene.add(mesh);
}

const bytes = Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true }));
const manifest = JSON.stringify({
  file, concept: whole, concepts, geometry, source,
  license: { spdx: "CC-BY-4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  attribution: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International",
  changes: ["Subset selection", "Exact position/normal indexing", "Unit-length normals", "OBJ-to-GLB in native coordinates", "Viewer presentation materials"],
  coordinates: { units: "mm", bounds: [box.min.toArray(), box.max.toArray()] },
  scientificStatus: "Source-derived geometry, no independent anatomical validation",
  output: { meshCount: elements.length, triangles, bytes: bytes.length, sha256: digest(bytes) },
}, null, 2) + "\n";

if (process.argv.includes("--check")) {
  if (!bytes.equals(await readFile(`${outputDir}/${file}`)) || manifest !== await readFile(manifestPath, "utf8")) {
    throw new Error("Brain GLB or manifest differs from the reproducible build");
  }
} else {
  await writeFile(`${outputDir}/${file}`, bytes);
  await writeFile(manifestPath, manifest);
}
console.log(`${elements.length} meshes, ${triangles} triangles, ${bytes.length} bytes`);
