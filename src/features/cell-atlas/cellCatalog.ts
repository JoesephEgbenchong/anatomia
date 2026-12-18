import inventory from "../../../public/assets/anatomy/cells/manifest.json";
import type { Locale, StructureKey } from "../technical-demo/anatomyData";

export const cellIds = ["cardiomyocyte", "pyramidal-neuron"] as const;
export type CellId = (typeof cellIds)[number];
export const cellModels = inventory.models;

const organCells: Partial<Record<StructureKey, CellId>> = { heart: "cardiomyocyte", brain: "pyramidal-neuron" };
export const cellForOrgan = (organ: StructureKey | null) => organ ? organCells[organ] : undefined;

export const cellAtlasCopy = {
  fr: {
    title: "Cellules dans le corps",
    panel: "Échantillons cellulaires",
    location: "Repères du corps",
    tissue: "Tissu",
    extent: "Dimensions du maillage",
    source: "Source du maillage",
    dataset: "Données originales",
    explore: "Explorer les cellules",
    return: "Revenir aux repères du corps",
    scale: "Microscopie 3D",
    choose: "Choisir un échantillon cellulaire",
    scope: "Sélectionnez le cœur ou le cerveau sur le corps pour examiner un échantillon 3D.",
    precision: "Le repère situe l’organe. Les reconstructions proviennent d’échantillons humains distincts du corps BodyParts3D.",
    ready: "Échantillon prêt",
    samples: {
      cardiomyocyte: { name: "Cardiomyocyte", tissue: "Muscle du ventricule gauche", region: "Cœur",
        description: "Cellule musculaire cardiaque. Le maillage suit le contour segmenté en microscopie confocale." },
      "pyramidal-neuron": { name: "Neurone pyramidal", tissue: "Cortex temporal", region: "Cerveau",
        description: "Reconstruction par microscopie électronique. Le maillage couvre les prolongements présents dans le volume observé." },
    },
  },
  en: {
    title: "Cells in the body",
    panel: "Cell samples",
    location: "Body landmarks",
    tissue: "Tissue",
    extent: "Mesh dimensions",
    source: "Mesh source",
    dataset: "Original data",
    explore: "Explore cells",
    return: "Back to body landmarks",
    scale: "3D microscopy",
    choose: "Choose a cell sample",
    scope: "Select the heart or brain on the body to examine a 3D sample.",
    precision: "Each landmark locates an organ. The cells were reconstructed from human specimens separate from the BodyParts3D body.",
    ready: "Sample ready",
    samples: {
      cardiomyocyte: { name: "Cardiomyocyte", tissue: "Left ventricular muscle", region: "Heart",
        description: "Cardiac muscle cell. The mesh follows the contour segmented from confocal microscopy." },
      "pyramidal-neuron": { name: "Pyramidal neuron", tissue: "Temporal cortex", region: "Brain",
        description: "Electron microscopy reconstruction. The mesh includes the processes present in the imaged volume." },
    },
  },
  de: {
    title: "Zellen im Körper",
    panel: "Zellproben",
    location: "Position im Körper",
    tissue: "Gewebe",
    extent: "Abmessungen des 3D-Modells",
    source: "Quelle des 3D-Modells",
    dataset: "Originaldaten",
    explore: "Zellen erkunden",
    return: "Zurück zur Körperansicht",
    scale: "3D-Mikroskopie",
    choose: "Zellprobe auswählen",
    scope: "Wählen Sie Herz oder Gehirn am Körper aus, um eine 3D-Probe zu untersuchen.",
    precision: "Die Markierungen zeigen die Organe. Die Zellen wurden aus menschlichen Proben rekonstruiert, die vom BodyParts3D-Körper unabhängig sind.",
    ready: "Probe bereit",
    samples: {
      cardiomyocyte: { name: "Kardiomyozyt", tissue: "Muskel der linken Herzkammer", region: "Herz",
        description: "Herzmuskelzelle. Das 3D-Modell folgt der segmentierten Kontur aus der Konfokalmikroskopie." },
      "pyramidal-neuron": { name: "Pyramidenzelle", tissue: "Temporaler Kortex", region: "Gehirn",
        description: "Elektronenmikroskopische Rekonstruktion. Das 3D-Modell zeigt die Fortsätze im erfassten Bildvolumen." },
    },
  },
} satisfies Record<Locale, { samples: Record<CellId, { name: string; tissue: string; region: string; description: string }> } & Record<string, unknown>>;

export type CellAtlasCopy = (typeof cellAtlasCopy)[Locale];

export function cellAsset(id: CellId) {
  return `/assets/anatomy/cells/${cellModels[id].file}`;
}
