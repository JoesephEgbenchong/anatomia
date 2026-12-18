import inventory from "../../../public/assets/anatomy/visible-human-skeleton.manifest.json";
import type { Locale } from "../technical-demo/anatomyData";

export type Reference = keyof typeof inventory.models;
export const references = ["female", "male"] as const satisfies readonly Reference[];
export const skeletonModels = inventory.models;
export const skeletonSource = inventory.source;
export const skeletonManifest = "/assets/anatomy/visible-human-skeleton.manifest.json";
export type Bone = (typeof skeletonModels)[Reference]["bones"][number];
export const regions = ["head", "spine", "chest", "arms", "hands", "pelvis", "legs", "feet"] as const;
export type Region = (typeof regions)[number];
type Names = readonly [string, string, string];

const localized = (name: Names, locale: Locale) => name[{ fr: 0, en: 1, de: 2 }[locale]];
const regionNames: Record<Region, Names> = {
  head: ["Crâne", "Skull", "Schädel"],
  spine: ["Colonne vertébrale", "Spine", "Wirbelsäule"],
  chest: ["Cage thoracique", "Rib cage", "Brustkorb"],
  arms: ["Épaules et bras", "Shoulders and arms", "Schultern und Arme"],
  hands: ["Mains", "Hands", "Hände"],
  pelvis: ["Bassin", "Pelvis", "Becken"],
  legs: ["Jambes", "Legs", "Beine"],
  feet: ["Pieds", "Feet", "Füße"],
};

const boneNames: Record<string, Names> = {
  CALCANEUS: ["Calcanéus", "Calcaneus", "Fersenbein"],
  CAPITATE: ["Grand os", "Capitate", "Kopfbein"],
  CLAVICLE: ["Clavicule", "Clavicle", "Schlüsselbein"],
  CUBOID: ["Cuboïde", "Cuboid", "Würfelbein"],
  FEMUR: ["Fémur", "Femur", "Oberschenkelknochen"],
  FIBULA: ["Fibula", "Fibula", "Wadenbein"],
  HAMATE: ["Os crochu", "Hamate", "Hakenbein"],
  HIP: ["Os coxal", "Hip bone", "Hüftbein"],
  HUMERUS: ["Humérus", "Humerus", "Oberarmknochen"],
  INTERMEDIATE_CUNEIFORM: ["Cunéiforme intermédiaire", "Intermediate cuneiform", "Mittleres Keilbein"],
  LATERAL_CUNEIFORM: ["Cunéiforme latéral", "Lateral cuneiform", "Seitliches Keilbein"],
  LUNATE: ["Lunatum", "Lunate", "Mondbein"],
  MEDIAL_CUNEIFORM: ["Cunéiforme médial", "Medial cuneiform", "Inneres Keilbein"],
  NAVICULAR: ["Os naviculaire", "Navicular", "Kahnbein des Fußes"],
  PATELLA: ["Rotule", "Patella", "Kniescheibe"],
  PISIFORM: ["Pisiforme", "Pisiform", "Erbsenbein"],
  RADIUS: ["Radius", "Radius", "Speiche"],
  SACRUM: ["Sacrum et coccyx", "Sacrum and coccyx", "Kreuzbein und Steißbein"],
  SCAPHOID: ["Scaphoïde du carpe", "Scaphoid", "Kahnbein der Hand"],
  SCAPULA: ["Scapula", "Scapula", "Schulterblatt"],
  SKULL_CRANIAL_MAXILLA: ["Crâne et maxillaire", "Cranium and maxilla", "Schädel und Oberkiefer"],
  SKULL_MANDIBLE: ["Mandibule", "Mandible", "Unterkiefer"],
  STERNUM: ["Sternum", "Sternum", "Brustbein"],
  TALUS: ["Talus", "Talus", "Sprungbein"],
  TIBIA: ["Tibia", "Tibia", "Schienbein"],
  TRAPEZIUM: ["Trapèze", "Trapezium", "Großes Vieleckbein"],
  TRAPEZOID: ["Trapézoïde", "Trapezoid", "Kleines Vieleckbein"],
  TRIQUETRUM: ["Triquétrum", "Triquetrum", "Dreiecksbein"],
  ULNA: ["Ulna", "Ulna", "Elle"],
  VERTEBRA: ["Vertèbre", "Vertebra", "Wirbel"],
  RIB: ["Côte", "Rib", "Rippe"],
  METACARPAL: ["Métacarpien", "Metacarpal", "Mittelhandknochen"],
  METATARSAL: ["Métatarsien", "Metatarsal", "Mittelfußknochen"],
  PHALANGE_HAND: ["Phalanges du doigt", "Finger phalanges", "Fingerglieder"],
  PHALANGE_FOOT: ["Phalanges de l’orteil", "Toe phalanges", "Zehenglieder"],
};

export function boneRegion(bone: Pick<Bone, "id" | "region">): Region {
  if (bone.id.startsWith("HIP_")) return "pelvis";
  switch (bone.region) {
    case "SKULL": return "head";
    case "SPINAL_COLUMN": return "spine";
    case "THORAX": return "chest";
    case "UPPER_EXTREMITY_LEFT":
    case "UPPER_EXTREMITY_RIGHT": return "arms";
    case "LOWER_EXTREMITY_LEFT":
    case "LOWER_EXTREMITY_RIGHT": return "legs";
    case "HAND_LEFT":
    case "HAND_RIGHT": return "hands";
    case "FOOT_LEFT":
    case "FOOT_RIGHT": return "feet";
    default: throw new Error(`Unknown skeletal region ${bone.region}`);
  }
}

export function regionName(region: Region, locale: Locale) {
  return localized(regionNames[region], locale);
}

export function boneName(id: string, locale: Locale) {
  const side = id.match(/_(LEFT|RIGHT)$/)?.[1];
  const base = id.replace(/_(LEFT|RIGHT)$/, "");
  const numbered = base.match(/^(.+)_([CTL]?\d+)$/);
  const label = boneNames[base] ?? (numbered && boneNames[numbered[1]]);
  if (!label) return id;
  const name = localized(label, locale) + (numbered ? ` ${numbered[2]}` : "");
  if (!side) return name;
  const qualifier = side === "LEFT" ? ["côté gauche", "left", "links"] : ["côté droit", "right", "rechts"];
  return `${name} · ${qualifier[{ fr: 0, en: 1, de: 2 }[locale]]}`;
}

export function isCompoundBone(id: string) {
  return id === "SKULL_CRANIAL_MAXILLA" || id === "SACRUM" || id.startsWith("PHALANGE_");
}

function searchKey(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/_/g, " ");
}

export function visibleBones(reference: Reference, locale: Locale, region: Region | "all", query: string) {
  const normalized = searchKey(query).trim().split(/\s+/);
  const collator = new Intl.Collator(locale, { numeric: true });
  return skeletonModels[reference].bones.filter((bone) => {
    if (region !== "all" && boneRegion(bone) !== region) return false;
    const text = searchKey(`${bone.id} ${boneName(bone.id, locale)} ${regionName(boneRegion(bone), locale)}`);
    return normalized.every((token) => text.includes(token));
  }).sort((a, b) => collator.compare(boneName(a.id, locale), boneName(b.id, locale)));
}
