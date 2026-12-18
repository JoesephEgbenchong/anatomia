import data from "./heartParts.generated.json";
import type { Locale } from "./anatomyData";

const names: Record<HeartConcept, Record<"fr" | "de", string>> = {
  FMA7096: { fr: "Atrium droit", de: "Rechter Vorhof" },
  FMA7097: { fr: "Atrium gauche", de: "Linker Vorhof" },
  FMA7098: { fr: "Ventricule droit", de: "Rechte Herzkammer" },
  FMA7101: { fr: "Ventricule gauche", de: "Linke Herzkammer" },
  FMA11359: { fr: "Cavité de l’atrium droit", de: "Hohlraum des rechten Vorhofs" },
  FMA9465: { fr: "Cavité de l’atrium gauche", de: "Hohlraum des linken Vorhofs" },
  FMA9291: { fr: "Cavité du ventricule droit", de: "Hohlraum der rechten Herzkammer" },
  FMA9466: { fr: "Cavité du ventricule gauche", de: "Hohlraum der linken Herzkammer" },
  FMA7234: { fr: "Valve tricuspide", de: "Trikuspidalklappe" },
  FMA7235: { fr: "Valve mitrale", de: "Mitralklappe" },
  FMA7236: { fr: "Valve aortique", de: "Aortenklappe" },
  FMA7246: { fr: "Valve pulmonaire", de: "Pulmonalklappe" },
  FMA7259: { fr: "Muscles papillaires droits", de: "Rechte Papillarmuskeln" },
  FMA9352: { fr: "Muscles papillaires gauches", de: "Linke Papillarmuskeln" },
  FMA50039: { fr: "Artère coronaire droite", de: "Rechte Koronararterie" },
  FMA50040: { fr: "Artère coronaire gauche", de: "Linke Koronararterie" },
  FMA4706: { fr: "Sinus coronaire", de: "Koronarsinus" },
};

export type HeartConcept = keyof typeof data.concepts;
export const heartConcepts = Object.keys(data.concepts) as HeartConcept[];
export const heartElements: readonly string[] = data.elements;

export function isHeartConcept(key: string): key is HeartConcept {
  return Object.hasOwn(data.concepts, key);
}

export function heartPartName(key: string, locale: Locale) {
  if (!isHeartConcept(key)) return key;
  return locale === "en" ? data.concepts[key].sourceName : names[key][locale];
}

export function heartPartElements(key: string | null): readonly string[] {
  if (key === null) return heartElements;
  if (isHeartConcept(key)) return data.concepts[key].elements;
  return heartElements.includes(key) ? [key] : [];
}

export const inspectionText = {
  fr: {
    part: "Structure ou pièce à examiner", wholeHeart: "Cœur entier", concepts: "Structures indexées",
    elements: "Pièces individuelles · ID technique", isolate: "Isoler la sélection", context: "Afficher le contexte",
    singleMesh: "Un seul maillage est disponible pour cet organe. Ses parties internes ne sont pas séparées.",
    annotation: "Afficher la fiche", count: "Pièces sélectionnées", loading: "Chargement du modèle anatomique",
    isolated: "Organe isolé", detached: "Organe détaché", flow: "Flux illustratif",
  },
  en: {
    part: "Structure or mesh to inspect", wholeHeart: "Whole heart", concepts: "Indexed structures",
    elements: "Individual meshes · technical ID", isolate: "Isolate selection", context: "Show context",
    singleMesh: "This organ is available as a single mesh. Its internal parts are not separate.",
    annotation: "Show structure details", count: "Selected meshes", loading: "Loading the anatomical model",
    isolated: "Isolated organ", detached: "Detached organ", flow: "Illustrative flow",
  },
  de: {
    part: "Struktur oder Mesh untersuchen", wholeHeart: "Ganzes Herz", concepts: "Indexierte Strukturen",
    elements: "Einzelne Meshes · technische ID", isolate: "Auswahl isolieren", context: "Kontext anzeigen",
    singleMesh: "Für dieses Organ gibt es ein einziges Mesh. Innere Strukturen sind nicht getrennt.",
    annotation: "Strukturdetails anzeigen", count: "Ausgewählte Meshes", loading: "Anatomisches Modell wird geladen",
    isolated: "Isoliertes Organ", detached: "Abgelöstes Organ", flow: "Veranschaulichter Fluss",
  },
} satisfies Record<Locale, Record<string, string>>;
