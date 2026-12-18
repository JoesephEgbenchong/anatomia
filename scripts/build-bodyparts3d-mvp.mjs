import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

const exec = promisify(execFile);
const source = ".cache/anatomy-sources";
const archive = path.join(source, "partof_BP3D_4.0_obj_99.zip");
const elementsFile = path.join(source, "partof_element_parts.txt");
const output = "public/assets/anatomy/bodyparts3d-mvp.glb";
const selected = new Map([
  ["FMA7163", { key: "body", name: "skin" }],
  ["FMA7088", { key: "heart", name: "heart" }],
  ["FMA7148", { key: "stomach", name: "stomach" }],
  ["FMA7204", { key: "right-kidney", name: "right kidney" }],
  ["FMA7205", { key: "left-kidney", name: "left kidney" }],
  ["FMA15900", { key: "bladder", name: "urinary bladder" }],
]);

class NodeFileReader {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((value) => { this.result = value; this.onloadend?.({ target: this }); }); }
  readAsDataURL(blob) { blob.arrayBuffer().then((value) => { this.result = `data:${blob.type};base64,${Buffer.from(value).toString("base64")}`; this.onloadend?.({ target: this }); }); }
}
globalThis.FileReader = NodeFileReader;

const rows = (await fs.readFile(elementsFile, "utf8")).trim().split("\n").slice(1);
const owner = new Map();
for (const row of rows) {
  const [fmaId, , fjId] = row.split("\t");
  if (selected.has(fmaId) && !owner.has(fjId)) owner.set(fjId, fmaId);
}

const work = await fs.mkdtemp(path.join(os.tmpdir(), "bp3d-mvp-"));
try {
  for (const fjId of [...owner.keys()].sort()) {
    await exec("unzip", ["-j", "-q", archive, `*/${fjId}.obj`, "-d", work]);
  }
  const loader = new OBJLoader();
  const scene = new Group();
  scene.name = "BodyParts3D_MVP_FMA20394_subset";
  for (const [fjId, fmaId] of [...owner.entries()].sort()) {
    const definition = selected.get(fmaId);
    const object = loader.parse(await fs.readFile(path.join(work, `${fjId}.obj`), "utf8"));
    object.name = `${definition.key}__${fmaId}__${fjId}`;
    object.userData = { structureKey: definition.key, fmaId, fjId, completeness: "BodyParts3D compound elements" };
    object.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.name = `${definition.key}__${fmaId}__${fjId}__mesh`;
      child.userData = object.userData;
      child.material = new MeshStandardMaterial({ color: 0xffffff });
    });
    scene.add(object);
  }
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(scene, { binary: true, onlyVisible: true });
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, Buffer.from(result));
  console.log(`Wrote ${output}: ${owner.size} elements, ${Buffer.byteLength(result)} bytes`);
} finally {
  await fs.rm(work, { recursive: true, force: true });
}
