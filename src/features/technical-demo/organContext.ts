import data from "../../../public/assets/anatomy/bodyparts3d-organ-context.manifest.json";
import type { Locale, StructureKey } from "./anatomyData";

export type ContextOrgan = keyof typeof data.organs;
export type ContextConcept = keyof typeof data.concepts;
export const organContextAsset = `/assets/anatomy/${data.file}`;

export function hasOrganContext(key: StructureKey): key is ContextOrgan {
  return Object.hasOwn(data.organs, key);
}

export function organConcepts(key: ContextOrgan): readonly ContextConcept[] {
  return data.organs[key] as readonly ContextConcept[];
}

const relatedNames: Partial<Record<ContextConcept, { fr: string; de: string; color: string }>> = {
  FMA7131: { fr: "Œsophage", de: "Speiseröhre", color: "#927484" },
  FMA7206: { fr: "Duodénum", de: "Zwölffingerdarm", color: "#b3825c" },
  FMA14768: { fr: "Artère gastrique gauche", de: "Linke Magenarterie", color: "#9d3e4c" },
  FMA14776: { fr: "Artère gastrique droite", de: "Rechte Magenarterie", color: "#be4f61" },
  FMA14752: { fr: "Artère rénale droite", de: "Rechte Nierenarterie", color: "#ae364f" },
  FMA14753: { fr: "Artère rénale gauche", de: "Linke Nierenarterie", color: "#ae364f" },
  FMA15571: { fr: "Uretère droit", de: "Rechter Harnleiter", color: "#b88a52" },
  FMA15572: { fr: "Uretère gauche", de: "Linker Harnleiter", color: "#9e7649" },
  FMA19667: { fr: "Urètre", de: "Harnröhre", color: "#987c95" },
};

export function relatedPartName(id: ContextConcept, locale: Locale) {
  return locale === "en" ? data.concepts[id].name : relatedNames[id]?.[locale] ?? data.concepts[id].name;
}

export function relatedPartColor(id: ContextConcept) {
  return relatedNames[id]?.color;
}

export function organPartMeshCount(id: ContextConcept) {
  return data.concepts[id].elements.length;
}

export const organText = {
  fr: { explore: "Explorer en 3D", overview: "Vue d’ensemble", related: "Structures voisines", whole: "Organe", detail: "Exploration de l’organe" },
  en: { explore: "Explore in 3D", overview: "Overview", related: "Nearby structures", whole: "Organ", detail: "Organ exploration" },
  de: { explore: "In 3D erkunden", overview: "Übersicht", related: "Benachbarte Strukturen", whole: "Organ", detail: "Organ erkunden" },
} satisfies Record<Locale, Record<string, string>>;
