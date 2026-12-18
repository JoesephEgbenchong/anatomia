import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { Box3, Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { simplifyAnatomyGeometry } from "./simplify-anatomy-geometry.mjs";

const revision = "9cdfccfc74a42ea657c2adf055513e6371239f49";
const cache = `.cache/anatomy-sources/bonehub/${revision}`;
const out = "public/assets/anatomy";
const index = JSON.parse(await readFile(`${cache}/source-index.json`, "utf8"));
const check = process.argv.includes("--check");
const source = {
  authors: "Hamid Alavi and Malte Asseln",
  title: "Visible Human Full-Skeleton 3D Bone Models",
  doi: "10.57967/hf/10464",
  url: "https://huggingface.co/datasets/BoneHub/visible-human-3d-models",
  revision,
  license: "CC-BY-4.0",
  upstreamDoi: "10.1038/s41597-022-01905-2",
};
const subjects = {
  male: { sourceId: "01_Male", age: 39, heightCm: 180, weightKg: 90, count: 142 },
  female: { sourceId: "02_Female", age: 59, heightCm: 157, weightKg: 88, count: 143 },
};

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.({ target: this });
    });
  }
};

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const loader = new STLLoader();
const material = new MeshStandardMaterial({ color: "#e5d6b7", roughness: 0.78 });
function convert(bytes) {
  const sourceTriangles = bytes.readUInt32LE(80);
  if (sourceTriangles < 4 || bytes.length !== 84 + 50 * sourceTriangles) throw new Error("Invalid binary STL");
  const geometry = loader.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  const desired = Math.min(sourceTriangles, Math.max(850, Math.round(15 * Math.sqrt(sourceTriangles))));
  const output = simplifyAnatomyGeometry(geometry, desired, 0.6);
  geometry.dispose();
  return { ...output, sourceTriangles };
}

async function save(name, bytes) {
  const file = `${out}/${name}`;
  if (check) {
    if (!Buffer.from(bytes).equals(await readFile(file))) throw new Error(`${file} differs from the rebuilt output`);
  } else {
    await writeFile(file, bytes);
  }
}

const models = {};
for (const [sex, subject] of Object.entries(subjects)) {
  const scene = new Group();
  scene.name = `VisibleHuman_${subject.sourceId}`;
  const entries = index.filter(({ path }) => path.startsWith(subject.sourceId + "/"));
  const bones = [];
  const ids = new Set();
  for (const entry of entries) {
    if (!/^(01_Male|02_Female)\/[A-Z_]+\/[A-Z0-9_]+\.stl$/.test(entry.path)) throw new Error(`Invalid path: ${entry.path}`);
    const bytes = await readFile(`${cache}/${entry.path}`);
    if (bytes.length !== entry.bytes || sha256(bytes) !== entry.sha256) throw new Error(`Invalid source hash: ${entry.path}`);
    const id = basename(entry.path, ".stl");
    if (ids.has(id)) throw new Error(`Duplicate bone label: ${id}`);
    ids.add(id);
    const region = entry.path.split("/")[1];
    const { mesh, sourceTriangles, triangles, errorMm } = convert(bytes);
    const node = new Mesh(mesh, material);
    node.name = id;
    node.userData = { sourceId: id };
    scene.add(node);
    bones.push({ id, region, sourceSha256: entry.sha256, sourceTriangles, triangles, errorMm: Number(errorMm.toPrecision(4)) });
  }
  if (ids.size !== subject.count) throw new Error(`Incomplete ${subject.sourceId} source inventory`);
  const bytes = Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true }));
  const file = `visible-human-skeleton-${sex}.glb`;
  await save(file, bytes);
  const bounds = new Box3().setFromObject(scene);
  models[sex] = {
    file, ...subject, bytes: bytes.length, sha256: sha256(bytes), boundsMm: [bounds.min.toArray(), bounds.max.toArray()],
    triangles: bones.reduce((sum, bone) => sum + bone.triangles, 0), bones,
  };
  console.log(`${file}: ${bones.length} labels, ${models[sex].triangles} triangles, ${bytes.length} bytes`);
}

await save("visible-human-skeleton.manifest.json", JSON.stringify({
  source,
  changes: ["Binary STL to indexed GLB", "Vertex welding at 0.0001 mm", "Meshopt simplification with a 0.6 mm target error and locked borders", "Recomputed normals"],
  coordinates: { units: "mm", up: "+Z", anterior: "-Y", subjectLeft: "+X" },
  models,
}, null, 2) + "\n");
