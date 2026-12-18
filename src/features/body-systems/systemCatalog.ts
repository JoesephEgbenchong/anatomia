import type { Locale } from "../technical-demo/anatomyData";

export const systemLayers = ["flow", "heart", "arteries", "veins", "muscles", "bones", "respiratory", "digestive",
  "urinary", "nervous", "endocrine", "reproductive", "skin", "other"] as const;
export type SystemLayer = typeof systemLayers[number];
export type SystemPart = { id: string; fma: string; name: string; layer: Exclude<SystemLayer, "flow">; groups?: string[] };
export const circuits = ["both", "pulmonary", "systemic"] as const;
export type Circuit = typeof circuits[number];
export type FlowSettings = { circuit: Circuit; running: boolean; speed: number; reset: number };

export const systemAsset = (layer: SystemLayer | "erythrocyte") => `/assets/anatomy/systems/${layer}.glb`;
export const systemsManifest = "/assets/anatomy/systems/manifest.json";
export const bloodCellSource = "https://doi.org/10.5281/zenodo.7031924";
export const circulationReference = "https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways";

export const systemCopy = {
  fr: {
    title: "Systèmes du corps", layer: "Couche anatomique", search: "Rechercher une structure", structures: "structures",
    empty: "Aucune structure trouvée.", choose: "Sélectionnez une structure sur le corps ou dans la liste.",
    isolate: "Isoler", restore: "Rétablir le contexte", clear: "Désélectionner", skinContext: "Enveloppe du corps",
    source: "Sources et licence", sourceNames: "Libellés d’origine en anglais lorsqu’une traduction est indisponible.",
    coverage: "La couverture varie selon le système. Certaines structures sont partielles ou absentes.",
    limitations: "Atlas pédagogique sans validation clinique.",
    flow: "Circulation du sang", heart: "Cœur", arteries: "Artères", veins: "Veines", muscles: "Muscles", bones: "Squelette",
    respiratory: "Système respiratoire", digestive: "Système digestif", urinary: "Système urinaire", nervous: "Système nerveux",
    endocrine: "Système endocrinien", reproductive: "Organes reproducteurs", skin: "Peau", other: "Autres structures",
    openFlow: "Voir la circulation du sang", start: "Animer le sang", pause: "Mettre en pause", rewind: "Reprendre au début",
    circuit: "Circuit sanguin", both: "Cycle complet", pulmonary: "Pulmonaire", systemic: "Systémique", speed: "Vitesse d’animation",
    high: "Plus oxygéné", low: "Moins oxygéné",
    flowNote: "Trajets schématiques · hématies agrandies",
    description: "Le cœur droit envoie le sang aux poumons. Le sang revient au cœur gauche qui l’envoie aux tissus, puis les veines le ramènent au cœur droit.",
    exchanges: "Les échanges pulmonaires et tissulaires sont schématisés. La vitesse d’animation est illustrative.",
    bloodCell: "Hématie expérimentale · SHAPR · CC BY 4.0", reference: "Circuits sanguins · OpenStax",
  },
  en: {
    title: "Body systems", layer: "Anatomical layer", search: "Find a structure", structures: "structures",
    empty: "No matching structures.", choose: "Pick a structure on the body or from the list.",
    isolate: "Isolate", restore: "Restore context", clear: "Clear selection", skinContext: "Body outline",
    source: "Sources and licence", sourceNames: "Original English labels appear where translations are unavailable.",
    coverage: "Coverage varies by system. Some structures are incomplete or missing.", limitations: "Educational atlas without clinical validation.",
    flow: "Blood circulation", heart: "Heart", arteries: "Arteries", veins: "Veins", muscles: "Muscles", bones: "Skeleton",
    respiratory: "Respiratory system", digestive: "Digestive system", urinary: "Urinary system", nervous: "Nervous system",
    endocrine: "Endocrine system", reproductive: "Reproductive organs", skin: "Skin", other: "Other structures",
    openFlow: "View blood circulation", start: "Animate blood", pause: "Pause", rewind: "Restart",
    circuit: "Circulatory route", both: "Full cycle", pulmonary: "Pulmonary", systemic: "Systemic", speed: "Animation speed",
    high: "More oxygenated", low: "Less oxygenated", flowNote: "Schematic routes · enlarged red cells",
    description: "The right heart sends blood to the lungs. Blood returns to the left heart, which sends it to the tissues. Veins carry it back to the right heart.",
    exchanges: "Lung and tissue exchanges are shown schematically. Animation speed is illustrative.",
    bloodCell: "Experimental red cell · SHAPR · CC BY 4.0", reference: "Circulatory pathways · OpenStax",
  },
  de: {
    title: "Körpersysteme", layer: "Anatomische Ebene", search: "Struktur suchen", structures: "Strukturen",
    empty: "Keine passenden Strukturen.", choose: "Wählen Sie eine Struktur am Körper oder in der Liste.",
    isolate: "Isolieren", restore: "Kontext wiederherstellen", clear: "Auswahl aufheben", skinContext: "Körperkontur",
    source: "Quellen und Lizenz", sourceNames: "Ohne Übersetzung wird die englische Originalbezeichnung angezeigt.",
    coverage: "Der Umfang variiert je nach System. Einige Strukturen fehlen oder sind unvollständig.", limitations: "Lehratlas ohne klinische Validierung.",
    flow: "Blutkreislauf", heart: "Herz", arteries: "Arterien", veins: "Venen", muscles: "Muskeln", bones: "Skelett",
    respiratory: "Atmungssystem", digestive: "Verdauungssystem", urinary: "Harnsystem", nervous: "Nervensystem",
    endocrine: "Hormonsystem", reproductive: "Fortpflanzungsorgane", skin: "Haut", other: "Weitere Strukturen",
    openFlow: "Blutkreislauf ansehen", start: "Blutfluss starten", pause: "Pause", rewind: "Neu starten",
    circuit: "Kreislauf", both: "Gesamter Kreislauf", pulmonary: "Lungenkreislauf", systemic: "Körperkreislauf", speed: "Animationsgeschwindigkeit",
    high: "Sauerstoffreicher", low: "Sauerstoffärmer", flowNote: "Schematische Wege · vergrößerte Erythrozyten",
    description: "Das rechte Herz pumpt Blut zur Lunge. Es fließt zum linken Herzen zurück und von dort ins Gewebe. Die Venen führen es zum rechten Herzen zurück.",
    exchanges: "Der Austausch in Lunge und Gewebe ist schematisch. Die Animationsgeschwindigkeit dient der Veranschaulichung.",
    bloodCell: "Experimenteller Erythrozyt · SHAPR · CC BY 4.0", reference: "Blutkreisläufe · OpenStax",
  },
} as const;

const translatedParts: Record<string, { fr: string; de: string }> = {
  FMA3736: { fr: "Aorte ascendante", de: "Aufsteigende Aorta" },
  FMA3768: { fr: "Crosse de l’aorte", de: "Aortenbogen" },
  FMA3789: { fr: "Aorte abdominale", de: "Bauchaorta" },
  FMA4720: { fr: "Veine cave supérieure", de: "Obere Hohlvene" },
  FMA7148: { fr: "Estomac", de: "Magen" },
  FMA7163: { fr: "Peau", de: "Haut" },
  FMA7196: { fr: "Rate", de: "Milz" },
  FMA7197: { fr: "Foie", de: "Leber" },
  FMA7198: { fr: "Pancréas", de: "Bauchspeicheldrüse" },
  FMA7202: { fr: "Vésicule biliaire", de: "Gallenblase" },
  FMA7203: { fr: "Rein", de: "Niere" },
  FMA7204: { fr: "Rein droit", de: "Rechte Niere" },
  FMA7205: { fr: "Rein gauche", de: "Linke Niere" },
  FMA7309: { fr: "Poumon droit", de: "Rechte Lunge" },
  FMA7310: { fr: "Poumon gauche", de: "Linke Lunge" },
  FMA7394: { fr: "Trachée", de: "Luftröhre" },
  FMA7647: { fr: "Moelle épinière", de: "Rückenmark" },
  FMA8612: { fr: "Tronc pulmonaire", de: "Lungenstamm" },
  FMA9291: { fr: "Cavité du ventricule droit", de: "Hohlraum der rechten Herzkammer" },
  FMA9465: { fr: "Cavité de l’atrium gauche", de: "Hohlraum des linken Vorhofs" },
  FMA9466: { fr: "Cavité du ventricule gauche", de: "Hohlraum der linken Herzkammer" },
  FMA10951: { fr: "Veine cave inférieure", de: "Untere Hohlvene" },
  FMA11359: { fr: "Cavité de l’atrium droit", de: "Hohlraum des rechten Vorhofs" },
  FMA13295: { fr: "Diaphragme", de: "Zwerchfell" },
  FMA13365: { fr: "Lobe caudé du foie", de: "Schwanzlappen der Leber" },
  FMA15900: { fr: "Vessie", de: "Harnblase" },
  FMA49914: { fr: "Veine pulmonaire supérieure droite", de: "Rechte obere Lungenvene" },
  FMA50872: { fr: "Artère pulmonaire droite", de: "Rechte Lungenarterie" },
  FMA50873: { fr: "Artère pulmonaire gauche", de: "Linke Lungenarterie" },
  FMA87217: { fr: "Aorte thoracique descendante", de: "Absteigende Brustaorta" },
};
const groupNames: Record<string, string> = {
  FMA7197: "liver", FMA7309: "right lung", FMA7310: "left lung", FMA7198: "pancreas", FMA7203: "kidney", FMA15900: "urinary bladder",
};

export function systemPartName(part: Pick<SystemPart, "fma" | "name">, locale: Locale) {
  return locale === "en" ? part.name : translatedParts[part.fma]?.[locale] ?? part.name;
}

export function matchesSystemPart(part: SystemPart, query: string, locale: Locale) {
  const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const groups = part.groups?.flatMap((fma) => [groupNames[fma], locale === "en" ? undefined : translatedParts[fma]?.[locale], fma]);
  return normalize([systemPartName(part, locale), part.name, part.fma, part.id, ...(groups ?? [])].join(" ")).includes(normalize(query.trim()));
}
