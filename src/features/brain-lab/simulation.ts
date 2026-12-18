export const experimentSchema = "anatomia.wilson-cowan.v1";
export const modelDoi = "10.1016/S0006-3495(72)86068-5";
const solverMetadata = { method: "RK4", timeUnit: "ms", activityUnit: "dimensionless", pulseInterval: "[start,end)" };
export const stepChoices = [0.125, 0.25, 0.5, 1] as const;

type Rule = { min: number; max: number; integer?: boolean };
type Values<T> = { -readonly [K in keyof T]: number };

export const timingRules = {
  durationMs: { min: 100, max: 4000, integer: true },
  stepMs: { min: 0.125, max: 1 },
} as const satisfies Record<string, Rule>;

export const stimulusRules = {
  onsetMs: { min: 0, max: 3999, integer: true },
  widthMs: { min: 1, max: 4000, integer: true },
  count: { min: 1, max: 10, integer: true },
  periodMs: { min: 1, max: 4000, integer: true },
  amplitudeE: { min: -10, max: 10 },
  amplitudeI: { min: -10, max: 10 },
} as const satisfies Record<string, Rule>;

export const populationRules = {
  tauMs: { min: 5, max: 200 },
  gain: { min: 0.25, max: 4 },
  threshold: { min: 0, max: 12 },
  refractory: { min: 0, max: 2 },
  baseline: { min: -10, max: 10 },
  initial: { min: -1, max: 1 },
} as const satisfies Record<string, Rule>;

export const weightRules = {
  ee: { min: 0, max: 30 }, ie: { min: 0, max: 30 },
  ei: { min: 0, max: 30 }, ii: { min: 0, max: 30 },
} as const satisfies Record<string, Rule>;

type Population = Values<typeof populationRules>;
export type Protocol = Values<typeof timingRules> & {
  stimulus: Values<typeof stimulusRules>;
  excitatory: Population;
  inhibitory: Population;
  weights: Values<typeof weightRules>;
};

const defaultProtocol: Protocol = {
  durationMs: 1000, stepMs: 0.5,
  stimulus: { onsetMs: 160, widthMs: 110, count: 1, periodMs: 240, amplitudeE: 2, amplitudeI: 0 },
  excitatory: { tauMs: 10, gain: 1.2, threshold: 2.8, refractory: 1, baseline: 0, initial: 0 },
  inhibitory: { tauMs: 20, gain: 1, threshold: 4, refractory: 1, baseline: 0, initial: 0 },
  weights: { ee: 12, ie: 4, ei: 13, ii: 11 },
};

export const presetIds = ["pulse", "train", "balanced"] as const;
export function presetProtocol(preset: (typeof presetIds)[number] = "pulse"): Protocol {
  const protocol = structuredClone(defaultProtocol);
  if (preset === "train") Object.assign(protocol.stimulus, { count: 3, widthMs: 65, amplitudeE: 0.35 });
  if (preset === "balanced") Object.assign(protocol.stimulus, { amplitudeE: 0.45, amplitudeI: 1.5 });
  return protocol;
}

export class ProtocolError extends Error {
  readonly code: "value" | "step" | "overlap" | "duration" | "format" | "numeric";
  readonly field: string;

  constructor(code: ProtocolError["code"], field = "") {
    super(field ? `${code}: ${field}` : code);
    this.code = code;
    this.field = field;
  }
}

function record(input: unknown): Record<string, unknown> {
  if (typeof input !== "object" || input === null || Array.isArray(input)) throw new ProtocolError("format");
  return input as Record<string, unknown>;
}

function readValues<T extends Record<string, Rule>>(input: unknown, rules: T, prefix = ""): Values<T> {
  const object = record(input);
  const values = {} as Values<T>;
  for (const key of Object.keys(rules) as (keyof T & string)[]) {
    const value = object[key];
    const { min, max, integer } = rules[key];
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max ||
        (integer && !Number.isInteger(value))) {
      throw new ProtocolError("value", `${prefix}${key}`);
    }
    values[key] = value;
  }
  return values;
}

export function validateProtocol(input: unknown): Protocol {
  const object = record(input);
  const protocol = {
    ...readValues(object, timingRules),
    stimulus: readValues(object.stimulus, stimulusRules, "stimulus."),
    excitatory: readValues(object.excitatory, populationRules, "excitatory."),
    inhibitory: readValues(object.inhibitory, populationRules, "inhibitory."),
    weights: readValues(object.weights, weightRules, "weights."),
  };
  const { stepMs, durationMs, stimulus, excitatory, inhibitory } = protocol;
  if (!stepChoices.some((value) => value === stepMs) || stepMs * 10 > Math.min(excitatory.tauMs, inhibitory.tauMs)) {
    throw new ProtocolError("step");
  }
  if (stimulus.count > 1 && stimulus.periodMs < stimulus.widthMs) throw new ProtocolError("overlap");
  if (stimulus.onsetMs + (stimulus.count - 1) * stimulus.periodMs + stimulus.widthMs > durationMs) {
    throw new ProtocolError("duration");
  }
  return protocol;
}

export function pulseWindows(protocol: Protocol) {
  const { count, onsetMs, periodMs, widthMs } = protocol.stimulus;
  return Array.from({ length: count }, (_, pulse) => {
    const start = onsetMs + pulse * periodMs;
    return { start, end: start + widthMs };
  });
}

type State = { e: number; i: number };
type Input = { p: number; q: number };
export type Sample = State & Input & { timeMs: number; controlE: number; controlI: number };
export type Experiment = {
  protocol: Protocol;
  samples: Sample[];
  diagnostics: { maxStepDifference: number };
};

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

function makeStepper(protocol: Protocol) {
  const { excitatory, inhibitory, weights } = protocol;
  const restE = sigmoid(-excitatory.gain * excitatory.threshold);
  const restI = sigmoid(-inhibitory.gain * inhibitory.threshold);
  const capE = 1 - restE;
  const capI = 1 - restI;

  function derivative(e: number, i: number, { p, q }: Input): State {
    const responseE = sigmoid(excitatory.gain * (weights.ee * e - weights.ie * i + p - excitatory.threshold)) - restE;
    const responseI = sigmoid(inhibitory.gain * (weights.ei * e - weights.ii * i + q - inhibitory.threshold)) - restI;
    return {
      e: (-e + (capE - excitatory.refractory * e) * responseE) / excitatory.tauMs,
      i: (-i + (capI - inhibitory.refractory * i) * responseI) / inhibitory.tauMs,
    };
  }

  return ({ e, i }: State, h: number, input: Input): State => {
    // Hold the rectangular input constant through all four RK stages on this interval.
    const a = derivative(e, i, input);
    const b = derivative(e + h * a.e / 2, i + h * a.i / 2, input);
    const c = derivative(e + h * b.e / 2, i + h * b.i / 2, input);
    const d = derivative(e + h * c.e, i + h * c.i, input);
    return { e: e + h * (a.e + 2 * b.e + 2 * c.e + d.e) / 6, i: i + h * (a.i + 2 * b.i + 2 * c.i + d.i) / 6 };
  };
}

export function simulate(input: unknown): Experiment {
  const protocol = validateProtocol(input);
  const { durationMs, stepMs, stimulus, excitatory, inhibitory } = protocol;
  const windows = pulseWindows(protocol);
  const controlInput = { p: excitatory.baseline, q: inhibitory.baseline };
  const stimulatedInput = { p: controlInput.p + stimulus.amplitudeE, q: controlInput.q + stimulus.amplitudeI };
  const step = makeStepper(protocol);
  const samples: Sample[] = [];
  let state = { e: excitatory.initial, i: inhibitory.initial };
  let control = state;
  let fine = state;
  let fineControl = control;
  let maxStepDifference = 0;
  const half = stepMs / 2;
  const intervals = durationMs / stepMs;

  for (let index = 0; index <= intervals; index++) {
    const timeMs = index * stepMs;
    const active = windows.some(({ start, end }) => start <= timeMs && timeMs < end);
    const applied = active ? stimulatedInput : controlInput;
    maxStepDifference = Math.max(maxStepDifference, Math.abs(state.e - fine.e), Math.abs(state.i - fine.i),
      Math.abs(control.e - fineControl.e), Math.abs(control.i - fineControl.i));
    if (!Number.isFinite(maxStepDifference)) throw new ProtocolError("numeric");
    samples.push({ timeMs, ...state, ...applied, controlE: control.e, controlI: control.i });
    if (index === intervals) break;
    state = step(state, stepMs, applied);
    control = step(control, stepMs, controlInput);
    fine = step(step(fine, half, applied), half, applied);
    fineControl = step(step(fineControl, half, controlInput), half, controlInput);
  }
  return { protocol, samples, diagnostics: { maxStepDifference } };
}

export function experimentCsv({ samples }: Experiment) {
  const rows = samples.map(({ timeMs, p, q, e, i, controlE, controlI }) =>
    [timeMs, p, q, e, i, controlE, controlI].join(","));
  return ["time_ms,input_e_model,input_i_model,e_model,i_model,control_e_model,control_i_model", ...rows].join("\n") + "\n";
}

export function experimentJson({ protocol, diagnostics }: Experiment) {
  return JSON.stringify({
    schema: experimentSchema,
    modelDoi,
    solver: solverMetadata,
    protocol,
    diagnostics,
  }, null, 2) + "\n";
}

export function importProtocol(json: string): Protocol {
  let contents: unknown;
  try { contents = JSON.parse(json); }
  catch { throw new ProtocolError("format"); }
  const file = record(contents);
  if (file.schema !== experimentSchema) throw new ProtocolError("format");
  if (file.modelDoi !== undefined && file.modelDoi !== modelDoi) throw new ProtocolError("format");
  // Early v1 files can omit metadata. Explicit units and method must match the solver.
  if (file.solver !== undefined) {
    const solver = record(file.solver);
    for (const [key, value] of Object.entries(solverMetadata)) {
      if (key in solver && solver[key] !== value) throw new ProtocolError("format");
    }
  }
  return validateProtocol(file.protocol);
}
