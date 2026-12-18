import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const source = ".cache/anatomy-sources/partof_element_parts.txt";
const indexSha = "3f5f6df1028eb122b30de77c711597b6bb8e5541658e5985859fd228adbf88ea";
const organ = "FMA7088";
const groups = [
  "FMA7096", "FMA7097", "FMA7098", "FMA7101",
  "FMA11359", "FMA9465", "FMA9291", "FMA9466",
  "FMA7234", "FMA7235", "FMA7236", "FMA7246",
  "FMA7259", "FMA9352", "FMA50039", "FMA50040", "FMA4706",
];

const bytes = await readFile(source);
if (createHash("sha256").update(bytes).digest("hex") !== indexSha) {
  throw new Error("Unexpected BodyParts3D 4.0 PART-OF index");
}
const rows = bytes.toString("utf8").trimEnd().split(/\r?\n/).slice(1).map((row) => row.split("\t"));
const elementsFor = (id) => [...new Set(rows.filter(([fma]) => fma === id).map(([, , fj]) => fj))].sort();
const elements = elementsFor(organ);
const glb = await readFile("public/assets/anatomy/bodyparts3d-heart.glb");
const json = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
const meshIds = json.nodes.filter((node) => Number.isInteger(node.mesh)).map((node) => node.name.replace(/_mesh$/, "")).sort();
if (meshIds.length !== 83 || meshIds.join() !== elements.join()) {
  throw new Error("Heart GLB and PART-OF index disagree");
}

const concepts = Object.fromEntries(groups.map((id) => {
  const ids = elementsFor(id);
  if (!ids.length || ids.some((fj) => !elements.includes(fj))) {
    throw new Error(`No complete representation for ${id} in the heart GLB`);
  }
  return [id, { sourceName: rows.find(([fma]) => fma === id)[1], elements: ids }];
}));
const data = { source: "BodyParts3D 4.0 PART-OF", indexSha256: indexSha, elements, concepts };
const output = "src/features/technical-demo/heartParts.generated.json";
const contents = JSON.stringify(data, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (await readFile(output, "utf8") !== contents) throw new Error("Heart mapping must be regenerated");
} else {
  await writeFile(output, contents);
}
console.log(`${elements.length} heart elements, ${groups.length} source concepts`);
