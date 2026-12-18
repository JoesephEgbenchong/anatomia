import { useMemo } from "react";
import type { Locale } from "../technical-demo/anatomyData";
import { bloodCellSource, circulationReference, circuits, matchesSystemPart, systemCopy, systemLayers, systemPartName, systemsManifest,
  type FlowSettings, type SystemLayer, type SystemPart } from "./systemCatalog";

export function SystemLayerPicker({ layer, locale, onChange }: { layer: SystemLayer; locale: Locale; onChange(layer: SystemLayer): void }) {
  const copy = systemCopy[locale];
  return <label className="system-layer-picker">
    <span className="sr-only">{copy.layer}</span>
    <select className="body-reference-select" value={layer} onChange={(event) => {
      const next = systemLayers.find((item) => item === event.target.value);
      if (next) onChange(next);
    }}>
      {systemLayers.map((item) => <option value={item} key={item}>{copy[item]}</option>)}
    </select>
  </label>;
}

export function SystemCatalog({ layer, parts, selected, query, locale, ready, onQuery, onSelect }: {
  layer: SystemLayer; parts: SystemPart[]; selected: string | null; query: string; locale: Locale;
  ready: boolean; onQuery(value: string): void; onSelect(id: string): void;
}) {
  const copy = systemCopy[locale];
  const shown = useMemo(() => parts.filter((part) => matchesSystemPart(part, query, locale))
    .sort((a, b) => systemPartName(a, locale).localeCompare(systemPartName(b, locale), locale)), [locale, parts, query]);

  return <section className="body-bones body-systems-catalog" aria-labelledby="system-catalog-heading">
    <div className="panel-heading">
      <span>BodyParts3D 4.0</span><strong id="system-catalog-heading">{copy[layer]}</strong>
      {ready && <small>{shown.length} / {parts.length} {copy.structures}</small>}
    </div>
    <label className="search-field"><span className="sr-only">{copy.search}</span>
      <input type="search" value={query} onChange={(event) => onQuery(event.target.value)} placeholder={copy.search} />
    </label>
    {shown.length > 0 && <ul className="body-bone-list" aria-label={copy[layer]}>
      {shown.map((part) => <li key={part.id}>
        <button type="button" aria-pressed={selected === part.id} disabled={!ready} onClick={() => onSelect(part.id)}>
          <span>{systemPartName(part, locale)}</span><small>{part.fma} · {part.id}</small>
        </button>
      </li>)}
    </ul>}
    {ready && shown.length === 0 && <p role="status">{copy.empty}</p>}
  </section>;
}

export function SystemDetails({ layer, part, locale, isolated, skin, ready, onClear, onIsolate, onSkin, exploreLabel, onExplore }: {
  layer: SystemLayer; part: SystemPart | undefined; locale: Locale; isolated: boolean; skin: boolean; ready: boolean;
  onClear(): void; onIsolate(): void; onSkin(): void; exploreLabel: string; onExplore(id: string): void;
}) {
  const copy = systemCopy[locale];
  return <>
    <div className="structure-card">
      <span className="section-kicker">{copy.title}</span>
      <h2 id="structure-heading" tabIndex={-1} aria-live="polite">{part ? systemPartName(part, locale) : copy[layer]}</h2>
      {part && <p className="latin-name">{part.fma} · {part.id}</p>}
      <span className="review-chip">{copy.limitations}</span>
    </div>
    <div className="info-block system-info">
      {layer === "flow" && <><p>{copy.description}</p><p>{copy.exchanges}</p></>}
      {!part && layer !== "flow" && <p>{copy.choose}</p>}
      <div className="body-bone-actions">
        {part && <><button type="button" onClick={onClear}>{copy.clear}</button>
          <button type="button" aria-pressed={isolated} disabled={!ready} onClick={onIsolate}>{isolated ? copy.restore : copy.isolate}</button></>}
        {layer !== "skin" && <button type="button" aria-pressed={skin} disabled={isolated} onClick={onSkin}>{copy.skinContext}</button>}
      </div>
      {part && <button type="button" className="cell-shortcut" onClick={() => onExplore(part.id)}>{exploreLabel}</button>}
    </div>
    <div className="provenance-card">
      <span className="section-kicker">{copy.source}</span>
      <p>{copy.coverage} {copy.sourceNames}</p>
      <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noreferrer">BodyParts3D, © The Database Center for Life Science · CC BY 4.0 ↗</a>
      <a href={systemsManifest}>{locale === "fr" ? "Manifeste des maillages" : locale === "de" ? "Mesh-Manifest" : "Mesh manifest"} ↗</a>
      {layer === "flow" && <>
        <a href={bloodCellSource} target="_blank" rel="noreferrer">{copy.bloodCell} ↗</a>
        <a href={circulationReference} target="_blank" rel="noreferrer">{copy.reference} ↗</a>
      </>}
    </div>
  </>;
}

export function CirculationPlayer({ flow, locale, enabled, onChange }: {
  flow: FlowSettings; locale: Locale; enabled: boolean; onChange(next: FlowSettings): void;
}) {
  const copy = systemCopy[locale];
  return <div className="circulation-player" aria-label={copy.flow} role="group">
    <div className="circulation-controls">
      <button className="circulation-play" type="button" disabled={!enabled} aria-pressed={flow.running}
        aria-label={flow.running ? copy.pause : copy.start} title={flow.running ? copy.pause : copy.start}
        onClick={() => onChange({ ...flow, running: !flow.running })}>
        <span aria-hidden="true">{flow.running ? "Ⅱ" : "▶"}</span><span className="circulation-play-label">{flow.running ? copy.pause : copy.start}</span>
      </button>
      <label className="circulation-select"><span className="sr-only">{copy.circuit}</span>
        <select value={flow.circuit} disabled={!enabled} onChange={(event) => {
          const circuit = circuits.find((item) => item === event.target.value);
          if (circuit) onChange({ ...flow, circuit });
        }}>
          {circuits.map((circuit) => <option key={circuit} value={circuit}>{copy[circuit]}</option>)}
        </select>
      </label>
      <label className="circulation-select"><span className="sr-only">{copy.speed}</span>
        <select value={flow.speed} disabled={!enabled} onChange={(event) => onChange({ ...flow, speed: Number(event.target.value) })}>
          {[0.5, 1, 1.5, 2].map((speed) => <option value={speed} key={speed}>{speed.toLocaleString(locale)}×</option>)}
        </select>
      </label>
      <button type="button" disabled={!enabled} aria-label={copy.rewind} title={copy.rewind} onClick={() => onChange({ ...flow, reset: flow.reset + 1 })}>↺</button>
    </div>
    <div className="circulation-legend">
      <span className="oxygen-high">{copy.high}</span><span className="oxygen-low">{copy.low}</span>
      <p>{copy.flowNote}</p>
    </div>
  </div>;
}
