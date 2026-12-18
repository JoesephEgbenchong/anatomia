import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import {
  experimentCsv, experimentJson, experimentSchema, importProtocol, modelDoi,
  presetIds, presetProtocol, simulate,
} from "../src/features/brain-lab/simulation.ts";

function digest(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function run() {
  const { values } = parseArgs({
    options: {
      protocol: { type: "string" },
      preset: { type: "string" },
      out: { type: "string", default: "results" },
      help: { type: "boolean" },
    },
  });
  const usage = "npm run research -- [--preset " + presetIds.join("|") + " | --protocol file.json] [--out directory]";
  if (values.help) return console.log(usage);
  if (values.protocol !== undefined && values.preset !== undefined) throw new Error(usage);
  const preset = values.preset ?? "pulse";
  if (!presetIds.includes(preset)) throw new Error(usage);

  const protocol = values.protocol === undefined
    ? presetProtocol(preset)
    : importProtocol(await readFile(values.protocol, "utf8"));
  const run = simulate(protocol);
  const csv = experimentCsv(run);
  const json = experimentJson(run);
  const solver = await readFile(new URL("../src/features/brain-lab/simulation.ts", import.meta.url));
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  const peak = run.samples.reduce((best, sample) =>
    Math.abs(sample.e - sample.controlE) > Math.abs(best.e - best.controlE) ? sample : best);
  const summary = {
    schema: "anatomia.run.v1",
    software: { name: pkg.name, version: pkg.version, node: process.version, solverSha256: digest(solver) },
    protocolSchema: experimentSchema,
    modelDoi,
    sampleCount: run.samples.length,
    peakAbsoluteDeltaE: { timeMs: peak.timeMs, value: Math.abs(peak.e - peak.controlE) },
    maxStepDifference: run.diagnostics.maxStepDifference,
    sha256: { "protocol.json": digest(json), "series.csv": digest(csv) },
  };

  await mkdir(values.out, { recursive: true });
  const directory = await mkdtemp(join(values.out, "wilson-cowan-"));
  try {
    await writeFile(join(directory, "protocol.json"), json);
    await writeFile(join(directory, "series.csv"), csv);
    await writeFile(join(directory, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  } catch (error) {
    await rm(directory, { recursive: true, force: true });
    throw error;
  }
  console.log(directory);
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
