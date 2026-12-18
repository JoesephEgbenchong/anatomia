import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

const exec = promisify(execFile);
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const source = ".cache/anatomy-sources";
const archive = "partof_BP3D_4.0_obj_99.zip";
const index = "partof_element_parts.txt";
const archiveSha = "9fbc713fffeee924a5a657d9813d84d7eb957bded63adb854931dd5e3eb61c97";
const indexSha = "3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea";
const organs = {
  stomach: ["FMA7148", "FMA7131", "FMA7206", "FMA14768", "FMA14776"],
  "right-kidney": ["FMA7204", "FMA15571", "FMA14752"],
  "left-kidney": ["FMA7205", "FMA15572", "FMA14753"],
  bladder: ["FMA15900", "FMA15571", "FMA15572", "FMA19667"],
};
const folder = "public/assets/anatomy";
const file = "bodyparts3d-organ-context.glb";
const manifestFile = `${folder}/bodyparts3d-organ-context.manifest.json`;
const check = process.argv.includes("--check");

const table = await readFile(`${source}/${index}`);
if (sha256(table) !== indexSha || sha256(await readFile(`${source}/${archive}`)) !== archiveSha) {
  throw new Error("Unexpected BodyParts3D PART-OF inputs");
}

class NodeFileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((value) => {
      this.result = value;
      this.onloadend?.({ target: this });
    });
  }
}
globalThis.FileReader = NodeFileReader;

const ids = new Set(Object.values(organs).flat());
const concepts = {};
for (const row of table.toString("utf8").split(/\r?\n/).slice(1)) {
  const [id, name, element] = row.split("\t");
  if (!ids.has(id)) continue;
  concepts[id] ??= { name, elements: [] };
  if (!concepts[id].elements.includes(element)) concepts[id].elements.push(element);
}
if (Object.keys(concepts).length !== ids.size) throw new Error("Missing concept");

const scene = new Group();
scene.name = "BodyParts3D_4_0_organ_context";
const loader = new OBJLoader();
const used = new Set();
for (const [fmaId, { elements }] of Object.entries(concepts)) {
  for (const fjId of elements.sort()) {
    if (used.has(fjId)) throw new Error(`Unexpected shared mesh ${fjId}`);
    used.add(fjId);
    const { stdout } = await exec("unzip", ["-p", `${source}/${archive}`, `*/${fjId}.obj`]);
    const model = loader.parse(stdout);
    let meshCount = 0;
    model.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      meshCount++;
      child.name = `${fjId}_mesh`;
      child.userData = { fmaId, fjId };
      child.material = new MeshStandardMaterial();
    });
    if (meshCount !== 1) throw new Error(`Expected one mesh for ${fjId}`);
    model.name = fjId;
    scene.add(model);
  }
}

const bytes = Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true }));
const manifest = JSON.stringify({
  file, organs, concepts,
  source: { dataset: "BodyParts3D 4.0 PART-OF", archive, archiveSha256: archiveSha, index, indexSha256: indexSha,
    url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" },
  license: { spdx: "CC-BY-4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
  attribution: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International",
  changes: ["Subset selection", "OBJ-to-GLB conversion with source coordinates", "Runtime presentation materials"],
  scientificStatus: "Educational, not medically validated",
  output: { meshCount: used.size, bytes: bytes.length, sha256: sha256(bytes) },
}, null, 2) + "\n";

if (check) {
  if (!bytes.equals(await readFile(`${folder}/${file}`)) || manifest !== await readFile(manifestFile, "utf8")) {
    throw new Error("Organ asset or manifest differs from the reproducible build");
  }
} else {
  await writeFile(`${folder}/${file}`, bytes);
  await writeFile(manifestFile, manifest);
}
console.log(`${used.size} meshes across ${ids.size} concepts, ${bytes.length} bytes`);
