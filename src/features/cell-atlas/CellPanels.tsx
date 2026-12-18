import { ui, type Locale } from "../technical-demo/anatomyData";
import { cellIds, cellModels, type CellAtlasCopy, type CellId } from "./cellCatalog";

export function CellCatalog({ id, copy, onOpen }: { id: CellId | null; copy: CellAtlasCopy; onOpen(id: CellId): void }) {
  return <section aria-labelledby="cell-catalog-heading">
    <div className="panel-heading">
      <span>{copy.scale}</span>
      <strong id="cell-catalog-heading">{copy.panel}</strong>
    </div>
    <ul className="structure-list">
      {cellIds.map((sampleId) => {
        const sample = copy.samples[sampleId];
        return <li key={sampleId}>
          <button type="button" className={id === sampleId ? "active" : ""} aria-pressed={id === sampleId} onClick={() => onOpen(sampleId)}>
            <span className={`cell-swatch cell-swatch-${sampleId}`} />
            <span>{sample.name}<small>{sample.region}</small></span>
          </button>
        </li>;
      })}
    </ul>
    {!id && <p className="scope-note-static">{copy.scope}</p>}
  </section>;
}

export function CellDetails({ id, copy, locale, onReturn }: { id: CellId | null; copy: CellAtlasCopy; locale: Locale; onReturn(): void }) {
  if (!id) return <div className="structure-card">
    <h2 id="structure-heading" tabIndex={-1}>{copy.title}</h2>
    <span className="review-chip">{ui[locale].provenance}</span>
    <p className="scope-note-static">{copy.precision}</p>
    <div className="provenance-card">
      <p>BodyParts3D, © The Database Center for Life Science licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC Attribution 4.0 International</a>.</p>
      <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noreferrer">{copy.dataset} ↗</a>
    </div>
  </div>;

  const sample = copy.samples[id];
  const model = cellModels[id];
  const decimals = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  return <>
    <div className="structure-card">
      <span className="section-kicker">{copy.scale}</span>
      <h2 id="structure-heading" tabIndex={-1}>{sample.name}</h2>
      <p className="latin-name">{sample.region}</p>
      <span className="review-chip">{ui[locale].provenance}</span>
    </div>
    <div className="info-block">
      <p>{sample.description}</p>
      <dl>
        <div><dt>{copy.tissue}</dt><dd>{sample.tissue}</dd></div>
        <div><dt>{copy.extent}</dt><dd>{model.sizeUm.map((size) => decimals.format(size)).join(" × ")} µm</dd></div>
      </dl>
    </div>
    <button type="button" className="primary-action cell-return" onClick={onReturn}>{copy.return}</button>
    <div className="provenance-card">
      <span className="section-kicker">{copy.source}</span>
      <p>{model.source.citation}</p>
      <a href={model.source.url} target="_blank" rel="noreferrer">{copy.dataset} ↗</a>
      <a href={model.source.licenseUrl} target="_blank" rel="noreferrer">{model.source.license} ↗</a>
      <p>{copy.precision}</p>
    </div>
  </>;
}
