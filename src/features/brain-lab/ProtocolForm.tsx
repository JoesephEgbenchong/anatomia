import { useRef, type ChangeEvent, type FormEvent } from "react";
import type { LabCopy } from "./brainCopy";
import {
  populationRules, presetIds, presetProtocol, stepChoices, stimulusRules, timingRules, weightRules, type Protocol,
} from "./simulation";

type Props = {
  copy: LabCopy;
  draft: Protocol;
  dirty: boolean;
  error: string;
  importing: boolean;
  onChange(next: Protocol): void;
  onCompute(): void;
  onReset(): void;
  onImport(file: File): void;
};
const presets = presetIds.map((id) => ({ id, json: JSON.stringify(presetProtocol(id)) }));
const populations = ["excitatory", "inhibitory"] as const;
const populationFields = Object.keys(populationRules) as (keyof typeof populationRules)[];
const stimulusFields = Object.keys(stimulusRules) as (keyof typeof stimulusRules)[];
const weights = [
  ["ee", "wEE · E → E"], ["ie", "wIE · I → E"],
  ["ei", "wEI · E → I"], ["ii", "wII · I → I"],
] as const;

function NumberField({ label, value, rule, onChange, disabled }: {
  label: string;
  value: number;
  rule: { min: number; max: number; integer?: boolean };
  onChange(value: number): void;
  disabled?: boolean;
}) {
  return <label className="lab-field">
    <span>{label}</span>
    <input type="number" value={Number.isFinite(value) ? value : ""} min={rule.min} max={rule.max}
      step={rule.integer ? 1 : "any"} disabled={disabled} title={`[${rule.min}, ${rule.max}]`}
      onChange={(event) => onChange(event.target.valueAsNumber)} />
  </label>;
}

export function ProtocolForm({ copy, draft, dirty, error, importing, onChange, onCompute, onReset, onImport }: Props) {
  const file = useRef<HTMLInputElement>(null);
  const preset = presets.find(({ json }) => json === JSON.stringify(draft))?.id ?? "";
  const singlePulse = draft.stimulus.count === 1;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onCompute();
  }

  function importFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (selected) onImport(selected);
  }

  return <form className="lab-card lab-protocol" aria-labelledby="brain-protocol" onSubmit={submit} noValidate>
    <div className="lab-card-heading">
      <h2 id="brain-protocol">{copy.protocol}</h2>
      <label className="lab-field lab-preset"><span>{copy.preset}</span>
        <select value={preset} onChange={(event) => {
          const next = presetIds.find((id) => id === event.target.value);
          if (next) onChange(presetProtocol(next));
        }} disabled={importing}>
          <option value="" disabled>{copy.custom}</option>
          {presetIds.map((id) => <option key={id} value={id}>{copy.presets[id]}</option>)}
        </select>
      </label>
    </div>
    <fieldset className="lab-field-grid" disabled={importing} aria-label={copy.protocol}>
      <NumberField label={copy.fields.durationMs} value={draft.durationMs} rule={timingRules.durationMs}
        onChange={(durationMs) => onChange({ ...draft, durationMs })} />
      {stimulusFields.map((key) => <NumberField key={key} label={copy.fields[key]} value={draft.stimulus[key]} rule={stimulusRules[key]}
        disabled={key === "periodMs" && singlePulse}
        onChange={(value) => onChange({ ...draft, stimulus: { ...draft.stimulus, [key]: value } })} />)}
    </fieldset>
    <details className="lab-advanced">
      <summary>{copy.advanced}</summary>
      <p>{copy.bounds}</p>
      <div className="lab-advanced-grid">
        {populations.map((key) => <fieldset disabled={importing} key={key}>
          <legend>{key === "excitatory" ? `E · ${copy.excitation}` : `I · ${copy.inhibition}`}</legend>
          <div className="lab-field-grid">
            {populationFields.map((field) => <NumberField key={field}
              label={copy.fields[field]} value={draft[key][field]} rule={populationRules[field]}
              onChange={(value) => onChange({ ...draft, [key]: { ...draft[key], [field]: value } })} />)}
          </div>
        </fieldset>)}
        <fieldset disabled={importing}>
          <legend>{copy.fields.weights}</legend>
          <div className="lab-field-grid">
            {weights.map(([key, label]) => <NumberField key={key} label={label} value={draft.weights[key]} rule={weightRules[key]}
              onChange={(value) => onChange({ ...draft, weights: { ...draft.weights, [key]: value } })} />)}
            <label className="lab-field"><span>{copy.fields.stepMs}</span>
              <select value={draft.stepMs} onChange={(event) => onChange({ ...draft, stepMs: Number(event.target.value) })}>
                {stepChoices.map((step) => <option key={step} value={step}>{step}</option>)}
              </select>
            </label>
          </div>
        </fieldset>
      </div>
    </details>
    {error && <p className="lab-form-error" role="alert">{error}</p>}
    {dirty && <p className="lab-edited" role="status">{copy.edited}</p>}
    <div className="lab-form-actions">
      <button className="lab-primary" type="submit" disabled={importing}>{copy.compute}</button>
      <button type="button" onClick={onReset} disabled={importing}>{copy.default}</button>
      <button type="button" onClick={() => file.current?.click()} disabled={importing}>{copy.import}</button>
      <input ref={file} type="file" accept=".json,application/json" hidden onChange={importFile} />
    </div>
  </form>;
}
