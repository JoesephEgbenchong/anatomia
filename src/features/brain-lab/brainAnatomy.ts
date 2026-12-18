import type { Locale } from "../technical-demo/anatomyData";
import manifest from "../../../public/assets/anatomy/bodyparts3d-brain.manifest.json";

export const wholeBrain = "FMA50801" satisfies keyof typeof manifest.concepts;
export const brainAsset = `/assets/anatomy/${manifest.file}`;
export const brainManifest = "/assets/anatomy/bodyparts3d-brain.manifest.json";
export const brainAttribution = manifest.attribution;
export const brainGeometry = manifest.geometry;
export const brainMeshIds = Object.keys(brainGeometry) as BrainMeshId[];
export type BrainMeshId = keyof typeof brainGeometry;
export type BrainConcept = keyof typeof manifest.concepts;
export type BrainSelection = BrainConcept | BrainMeshId;

const names = {
  FMA50801: ["Encéphale entier", "Whole brain", "Gesamtes Gehirn"],
  FMA61819: ["Hémisphère gauche", "Left cerebral hemisphere", "Linke Großhirnhemisphäre"],
  FMA67292: ["Hémisphère droit", "Right cerebral hemisphere", "Rechte Großhirnhemisphäre"],
  FMA242182: ["Cortex cérébral gauche", "Left cerebral cortex", "Linke Großhirnrinde"],
  FMA242180: ["Cortex cérébral droit", "Right cerebral cortex", "Rechte Großhirnrinde"],
  FMA67944: ["Cervelet", "Cerebellum", "Kleinhirn"],
  FMA79876: ["Tronc cérébral", "Brainstem", "Hirnstamm"],
  FMA61993: ["Mésencéphale", "Midbrain", "Mittelhirn"],
  FMA67943: ["Pont", "Pons", "Brücke (Pons)"],
  FMA62004: ["Moelle allongée", "Medulla oblongata", "Verlängertes Mark"],
  FMA72714: ["Hippocampe gauche", "Left hippocampus", "Linker Hippocampus"],
  FMA72713: ["Hippocampe droit", "Right hippocampus", "Rechter Hippocampus"],
  FMA62008: ["Hypothalamus", "Hypothalamus", "Hypothalamus"],
  FMA242787: ["Système ventriculaire", "Ventricular system", "Ventrikelsystem"],
  FMA78450: ["Ventricule latéral gauche", "Left lateral ventricle", "Linker Seitenventrikel"],
  FMA78449: ["Ventricule latéral droit", "Right lateral ventricle", "Rechter Seitenventrikel"],
  FMA78454: ["Troisième ventricule", "Third ventricle", "Dritter Ventrikel"],
  FMA78469: ["Quatrième ventricule", "Fourth ventricle", "Vierter Ventrikel"],
  FMA78467: ["Aqueduc du mésencéphale", "Cerebral aqueduct", "Aquädukt des Mittelhirns"],
} as const satisfies Record<BrainConcept, readonly [string, string, string]>;

export const brainConcepts = Object.keys(names) as BrainConcept[];
export const isBrainMesh = (id: string): id is BrainMeshId => Object.hasOwn(brainGeometry, id);
export const isBrainSelection = (id: string): id is BrainSelection => isBrainMesh(id) || Object.hasOwn(names, id);

export function selectionName(id: BrainSelection, locale: Locale) {
  if (isBrainMesh(id)) return brainGeometry[id].sourceName;
  return names[id][{ fr: 0, en: 1, de: 2 }[locale]];
}

export function selectionMeshes(id: BrainSelection): readonly BrainMeshId[] {
  return isBrainMesh(id) ? [id] : manifest.concepts[id].elements as BrainMeshId[];
}

const colorGroups = [
  ["FMA242787", "#60969a"], ["FMA79876", "#b27a70"], ["FMA67944", "#9d5a58"],
  ["FMA72713", "#b4785e"], ["FMA72714", "#b4785e"],
  ["FMA242180", "#bd837a"], ["FMA242182", "#c48d81"],
] as const;
const meshColors = new Map<BrainMeshId, string>();
for (const [concept, color] of colorGroups) {
  for (const id of selectionMeshes(concept)) meshColors.set(id, color);
}
export const brainMeshColor = (id: BrainMeshId) => meshColors.get(id) ?? "#b28779";
