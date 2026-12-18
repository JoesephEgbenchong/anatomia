import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { Box3, Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { simplifyAnatomyGeometry } from "./simplify-anatomy-geometry.mjs";

const dir = ".cache/anatomy-sources";
const output = "public/assets/anatomy";
const file = "bodyparts3d-skeletal-overlay.glb";
const manifestFile = "bodyparts3d-skeletal-overlay.manifest.json";
const source = {
  dataset: "BodyParts3D 4.0 PART-OF",
  archive: "partof_BP3D_4.0_obj_99.zip",
  archiveSha256: "9fbc713fffeee924a5a657d9813d84d7eb957bded63adb854931dd5e3eb61c97",
  index: "partof_element_parts.txt",
  indexSha256: "3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea",
  url: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html",
  license: "CC-BY-4.0",
};
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const archivePath = `${dir}/${source.archive}`;
const rowsFile = await readFile(`${dir}/${source.index}`);
if (sha256(rowsFile) !== source.indexSha256 || sha256(await readFile(archivePath)) !== source.archiveSha256) {
  throw new Error("Unexpected BodyParts3D PART-OF inputs");
}

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.({ target: this });
    });
  }
};

const composite = "FMA23876";
const rows = rowsFile.toString("utf8").trim().split(/\r?\n/).slice(1).map((row) => row.split("\t"));
const fullBody = new Set(rows.filter(([fma]) => fma === "FMA20394").map(([, , fj]) => fj));
const selection = new Map(rows.filter(([fma]) => fma === composite).map(([fma, name, fj]) => [fj, { fma, name }]));
const limbs = /^(left|right) (femur|tibia|fibula|patella|humerus|radius|ulna|talus|calcaneus)$/;
for (const [fma, name, fj] of rows) {
  if (limbs.test(name)) selection.set(fj, { fma, name });
}
if (selection.size !== 156 || [...selection.keys()].some((fj) => !fullBody.has(fj) || !/^FJ\d+$/.test(fj))) {
  throw new Error("Invalid BodyParts3D skeletal inventory");
}
const exec = promisify(execFile);
const scene = new Group();
scene.name = "BodyParts3D_4_0_skeletal_overlay";
const loader = new OBJLoader();
const material = new MeshStandardMaterial({ color: "#e1cba5", roughness: 0.8 });
const elements = [];
for (const [fjId, { fma, name }] of [...selection.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  const { stdout } = await exec("unzip", ["-p", archivePath, `*/${fjId}.obj`], { maxBuffer: 32 * 1024 * 1024 });
  const object = loader.parse(stdout);
  const meshes = object.children.filter((child) => child instanceof Mesh);
  if (meshes.length !== 1) throw new Error(`Expected one mesh for ${fjId}`);
  const geometry = meshes[0].geometry;
  const sourceTriangles = geometry.getAttribute("position").count / 3;
  const budget = Math.min(sourceTriangles, 1300);
  const { mesh, triangles, errorMm } = simplifyAnatomyGeometry(geometry, budget, 0.7);
  mesh.computeBoundingBox();
  const bounds = mesh.boundingBox;
  const node = new Mesh(mesh, material);
  node.name = fjId;
  node.userData = { fjId, sourceConcept: fma };
  scene.add(node);
  elements.push({ fjId, sourceConcept: fma, sourceName: name, sourceTriangles, triangles, errorMm,
    boundsMm: [bounds.min.toArray(), bounds.max.toArray()] });
  geometry.dispose();
}

const bytes = Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true }));
const bounds = new Box3().setFromObject(scene);
const manifest = {
  file, source, composite,
  coordinates: { units: "mm", alignment: "native FMA20394 PART-OF, unchanged" },
  scope: "Skeletal composite, including associated cartilage and discs, with individually identified limb bones. Partial anatomical coverage.",
  changes: ["OBJ to indexed GLB", "Vertex welding at 0.0001 mm", "Simplification with a 0.7 mm target error and locked borders", "Recomputed normals"],
  boundsMm: [bounds.min.toArray(), bounds.max.toArray()],
  count: elements.length, triangles: elements.reduce((sum, item) => sum + item.triangles, 0),
  bytes: bytes.length, sha256: sha256(bytes), elements,
};
for (const [name, content] of [[file, bytes], [manifestFile, Buffer.from(JSON.stringify(manifest, null, 2) + "\n")]]) {
  const target = `${output}/${name}`;
  if (process.argv.includes("--check")) {
    if (!content.equals(await readFile(target))) throw new Error(`${target} differs from rebuild`);
  } else {
    await writeFile(target, content);
  }
}
console.log(`${file}: ${manifest.count} elements, ${manifest.triangles} triangles, ${manifest.bytes} bytes`);
