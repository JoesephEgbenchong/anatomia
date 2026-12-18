import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { Group, BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { simplifyAnatomyGeometry } from "./simplify-anatomy-geometry.mjs";

const cache = ".cache/anatomy-sources/cells";
const output = "public/assets/anatomy/cells";
const check = process.argv.includes("--check");
const definitions = {
  cardiomyocyte: {
    color: "#b75058", tolerance: 0.20, target: 48000, organ: "heart",
    source: {
      citation: "Greiner, Frangiamore, Sonak, Madl, Seidel, Kohl & Rog-Zielinska. Human ventricular cardiomyocyte segmentation, v3.",
      url: "https://doi.org/10.5281/zenodo.16362349",
      paper: "https://doi.org/10.1113/JP288557",
      license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      identifier: "human/test/labels/160129_2.nrrd · label 315",
      inputSha256: "2a4cfc4a2fce8758be6e7945d4bfb52ede22d137e5c4ae8b7e349944d6c425f5",
      changes: "Label 315 isosurface at 0.2 µm/voxel, mesh centering, simplification and GLB conversion",
    },
  },
  "pyramidal-neuron": {
    color: "#7862ae", tolerance: 0.28, target: 130000, organ: "brain",
    source: {
      citation: "Shapson-Coe et al. H01, Lichtman Lab at Harvard & Connectomics at Google, Science 384 (2024).",
      url: "https://h01-release.storage.googleapis.com/data.html",
      paper: "https://doi.org/10.1126/science.adk4858",
      example: "https://h01-dot-neuroglancer-demo.appspot.com/#gs://h01-release/assets/neuroglancer_states/20210601/figs/fig2d.json",
      license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      identifier: "20210601/c3 · 5390777283 · LOD 1",
      inputSha256: "5bc173993ff22fc0600a4544f08d1c4548fc6866f41d98b300d9ea5e9063b3d9",
      changes: "LOD 1 fragment merge, nm to µm conversion, mesh centering, simplification and GLB conversion",
    },
  },
};

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((result) => {
      this.result = result;
      this.onloadend?.({ target: this });
    });
  }
};

async function save(name, bytes) {
  const file = `${output}/${name}`;
  if (check) {
    if (!bytes.equals(await readFile(file))) throw new Error(`${file} differs from rebuild`);
  } else {
    await writeFile(file, bytes);
  }
}

await mkdir(output, { recursive: true });
const models = {};
for (const [id, { color, tolerance, target, organ, source }] of Object.entries(definitions)) {
  const [positions, indices] = await Promise.all([readFile(`${cache}/${id}.positions`), readFile(`${cache}/${id}.indices`)]);
  const raw = new BufferGeometry();
  raw.setAttribute("position", new BufferAttribute(new Float32Array(positions.buffer, positions.byteOffset, positions.length / 4), 3));
  raw.setIndex(new BufferAttribute(new Uint32Array(indices.buffer, indices.byteOffset, indices.length / 4), 1));
  const sourceTriangles = raw.index.count / 3;
  const { mesh, triangles, errorMm: errorUm } = simplifyAnatomyGeometry(raw, target, tolerance);
  mesh.computeBoundingBox();
  const sizeUm = mesh.boundingBox.getSize(new Vector3()).toArray().map((extent) => Number(extent.toFixed(5)));
  const material = new MeshStandardMaterial({ color, roughness: 0.69, side: DoubleSide });
  const node = new Mesh(mesh, material);
  node.name = id;
  node.userData = { sourceId: source.identifier, unit: "µm", sourceUrl: source.url,
    attribution: source.citation, license: source.license, licenseUrl: source.licenseUrl, changes: source.changes };
  const scene = new Group();
  // glTF world distances are in meters. Preserve micrometre-space vertex data.
  scene.scale.setScalar(1e-6);
  scene.add(node);
  const file = `${id}.glb`;
  const glb = Buffer.from(await new GLTFExporter().parseAsync(scene, { binary: true }));
  models[id] = { file, organ, sizeUm, triangles, sourceTriangles, simplificationErrorUm: errorUm, bytes: glb.length,
    sha256: createHash("sha256").update(glb).digest("hex"), source };
  await save(file, glb);
  console.log(`${id}: ${triangles} triangles, ${glb.length} bytes, simplification error ${errorUm.toFixed(4)} µm`);
}

await save("manifest.json", Buffer.from(JSON.stringify({ unit: "µm", models }, null, 2) + "\n"));
