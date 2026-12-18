// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  experimentCsv, experimentJson, importProtocol, presetProtocol, simulate, validateProtocol,
} from "./simulation";

describe("Wilson–Cowan reference model", () => {
  it("keeps the zero state fixed and the unstimulated trace equal to its control", () => {
    const protocol = presetProtocol();
    protocol.stimulus.amplitudeE = 0;
    const run = simulate(protocol);
    expect(run.samples).toHaveLength(2001);
    expect(run.samples.every(({ e, i, controlE, controlI }) => e === 0 && i === 0 && controlE === 0 && controlI === 0)).toBe(true);
    expect(run.diagnostics.maxStepDifference).toBe(0);
  });

  it("matches the analytic response of decoupled linear populations through pulse boundaries", () => {
    const protocol = presetProtocol();
    protocol.durationMs = 120;
    protocol.weights = { ee: 0, ie: 0, ei: 0, ii: 0 };
    protocol.excitatory.refractory = 0;
    protocol.inhibitory.refractory = 0;
    Object.assign(protocol.stimulus, { onsetMs: 32, widthMs: 30, amplitudeE: 2, amplitudeI: -1 });
    const run = simulate(protocol);
    const at = (ms: number) => run.samples[ms / protocol.stepMs];
    const logistic = (value: number) => 1 / (1 + Math.exp(-value));
    for (const [population, amplitude, signal] of [
      [protocol.excitatory, 2, "e"], [protocol.inhibitory, -1, "i"],
    ] as const) {
      const { tauMs, gain, threshold } = population;
      const zero = logistic(-gain * threshold);
      const asymptote = (1 - zero) * (logistic(gain * (amplitude - threshold)) - zero);
      const valueAtEnd = asymptote * (1 - Math.exp(-30 / tauMs));
      expect(at(32)[signal]).toBe(0);
      expect(at(62)[signal]).toBeCloseTo(valueAtEnd, 8);
      expect(at(82)[signal]).toBeCloseTo(valueAtEnd * Math.exp(-20 / tauMs), 8);
    }
    expect(at(31.5)).toMatchObject({ p: 0, q: 0 });
    expect(at(32)).toMatchObject({ p: 2, q: -1 });
    expect(at(62)).toMatchObject({ p: 0, q: 0, controlE: 0, controlI: 0 });
  });

  it("retains background input and initial conditions in the control for a stimulus train", () => {
    const protocol = presetProtocol("train");
    protocol.excitatory.baseline = 0.3;
    protocol.inhibitory.initial = 0.1;
    const run = simulate(protocol);
    const at = (ms: number) => run.samples[ms / protocol.stepMs];
    expect(at(0)).toMatchObject({ i: 0.1, controlI: 0.1, p: 0.3 });
    expect(at(160).e).toBe(at(160).controlE);
    expect(at(160.5).e).toBeGreaterThan(at(160.5).controlE);
    expect(at(225).p).toBe(0.3);
    expect(at(400).p).toBeCloseTo(0.65);
    expect(at(640).p).toBeCloseTo(0.65);
    expect(at(705).p).toBe(0.3);
    const unstimulated = simulate({ ...protocol, stimulus: { ...protocol.stimulus, amplitudeE: 0 } });
    expect(run.samples.map(({ controlE, controlI }) => [controlE, controlI]))
      .toEqual(unstimulated.samples.map(({ e, i }) => [e, i]));
  });

  it("reports step refinement and reproduces all samples after protocol export and import", () => {
    const run = simulate(presetProtocol("balanced"));
    const refined = simulate({ ...run.protocol, stepMs: 0.25 });
    expect(run.diagnostics.maxStepDifference).toBeGreaterThan(0);
    expect(refined.diagnostics.maxStepDifference).toBeLessThan(run.diagnostics.maxStepDifference / 8);
    expect(simulate(importProtocol(experimentJson(run)))).toEqual(run);
    const rows = experimentCsv(run).trimEnd().split("\n");
    expect(rows).toHaveLength(run.samples.length + 1);
    expect(rows[0]).toBe("time_ms,input_e_model,input_i_model,e_model,i_model,control_e_model,control_i_model");
    expect(rows[1]).toBe("0,0,0,0,0,0,0");
    expect(rows.at(-1)?.startsWith("1000,")).toBe(true);
  });

  it("rejects malformed, out-of-range and time-inconsistent protocols before calculation", () => {
    const protocol = presetProtocol("train");
    const legacy = { schema: "anatomia.wilson-cowan.v1", protocol };
    expect(importProtocol(JSON.stringify(legacy))).toEqual(protocol);
    expect(() => importProtocol(JSON.stringify({ ...legacy, modelDoi: "another-model" }))).toThrow("format");
    expect(() => importProtocol('{"schema":"another-version"}')).toThrow("format");
    expect(() => importProtocol("{broken")).toThrow("format");
    expect(() => validateProtocol({ ...protocol, durationMs: NaN })).toThrow("durationMs");
    expect(() => validateProtocol({ ...protocol, stepMs: 0.3 })).toThrow("step");
    expect(() => validateProtocol({ ...protocol, stepMs: 1, inhibitory: { ...protocol.inhibitory, tauMs: 5 } })).toThrow("step");
    expect(() => validateProtocol({ ...protocol, stimulus: { ...protocol.stimulus, count: 11 } })).toThrow("stimulus.count");
    expect(() => validateProtocol({ ...protocol, stimulus: { ...protocol.stimulus, periodMs: 50 } })).toThrow("overlap");
    expect(() => validateProtocol({ ...protocol, durationMs: 600 })).toThrow("duration");
  });
});
