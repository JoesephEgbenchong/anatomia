import fs from "node:fs/promises";
import path from "node:path";
import { Group, Mesh, MeshStandardMaterial } from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

class NodeFileReader {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((value) => {
      this.result = value;
      this.onloadend?.({ target: this });
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((value) => {
      const base64 = Buffer.from(value).toString("base64");
      this.result = `data:${blob.type};base64,${base64}`;
      this.onloadend?.({ target: this });
    });
  }
}
globalThis.FileReader = NodeFileReader;

const [inputDirectory, outputFile] = process.argv.slice(2);
if (!inputDirectory || !outputFile) {
  throw new Error("Usage: node scripts/convert-objs-to-glb.mjs <obj-directory> <output.glb>");
}

const loader = new OBJLoader();
const scene = new Group();
scene.name = "BodyParts3D_FMA7088_heart";
const files = (await fs.readdir(inputDirectory)).filter((file) => file.endsWith(".obj")).sort();

for (const file of files) {
  const object = loader.parse(await fs.readFile(path.join(inputDirectory, file), "utf8"));
  object.name = path.basename(file, ".obj");
  object.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    child.name = `${object.name}_mesh`;
    child.geometry.computeVertexNormals();
    child.material = new MeshStandardMaterial({ color: 0xa9424e, roughness: 0.68 });
  });
  scene.add(object);
}

const exporter = new GLTFExporter();
const result = await exporter.parseAsync(scene, { binary: true, onlyVisible: true });
await fs.writeFile(outputFile, Buffer.from(result));
console.log(`Wrote ${outputFile} from ${files.length} BodyParts3D elements.`);
