import { structures, type Locale } from "../technical-demo/anatomyData";
import { systemPartName } from "../body-systems/systemCatalog";

export const explorationIndexUrl = "/assets/anatomy/exploration/catalog-v1.json";
export type ExplorationBody = "female" | "male" | "bodyparts";
export const explorationBodies = ["female", "male", "bodyparts"] as const;
export function explorationCatalogueUrl(body: ExplorationBody) {
  return body === "bodyparts" ? explorationIndexUrl : `/assets/anatomy/visible-human/${body}-v1.10.json`;
}
export type Bounds = [number, number, number, number, number, number];
export type ExplorationMesh = {
  name: string; ontologyId: string | null; asset: string; node: string; boundsMm: Bounds; triangles: number; reference?: string; landmark?: string;
};
export type ExplorationConcept = {
  name: string; ontologyId: string | null; meshes: string[]; children: string[]; reference?: string; initial?: string[];
};
export type ExplorationReference = { file?: string; version: string; title: string; page: string; credits: string[]; license: string };
export type ExplorationIndex = {
  meshes: Record<string, ExplorationMesh>;
  concepts: Record<string, ExplorationConcept>;
  references: Record<string, ExplorationReference>;
  bodyparts?: { count: number };
  frame?: { sex: "male" | "female"; skin: string; overview: string; reference: string; systems: string[] };
};

export const explorationRegions = {
  head: ["FMA7154", "FMA46565", "FMA50801", "FMA54449", "FMA54450", "FMA46472", "FMA12516", "FMA54640", "palatine-tonsil-female-left", "FMA7155"],
  chest: ["FMA9576", "FMA7088", "lung-male", "FMA7309", "FMA7310", "FMA7394", "FMA13295", "FMA7485", "FMA9607"],
  abdomen: ["FMA9577", "liver-male", "FMA7197", "FMA7148", "FMA7198", "FMA7196", "FMA7202", "FMA7200", "FMA7201", "FMA7203", "FMA9604", "lymph-node-male"],
  pelvis: ["FMA9578", "FMA16581", "FMA15900", "FMA14544", "FMA9600", "FMA7210", "uterus-female", "ovary-female-left", "ovary-female-right", "fallopian-tube-female-left", "fallopian-tube-female-right"],
  back: ["FMA13478", "FMA7647", "FMA22594", "FMA33581", "FMA33583"],
  arms: ["FMA7185", "FMA7186", "FMA23130", "FMA23131", "FMA37668", "FMA37669", "FMA11345", "FMA11346", "FMA9713", "FMA9714"],
  legs: ["FMA7184", "FMA24474", "FMA24475", "FMA24977", "knee-male-left", "FMA24980", "FMA24981", "FMA11343", "FMA11344"],
} as const;
export type ExplorationRegion = keyof typeof explorationRegions;

const landmarks = ["FMA20394", "FMA50801", "FMA7088", "FMA7309", "FMA7310", "FMA7197", "FMA7148", "FMA7203", "FMA7200", "FMA7201", "FMA15900", "FMA13478", "FMA9713", "FMA11344", "FMA7163"];

const labels: Record<string, readonly [string, string, string]> = {
  FMA20394: ["Corps humain", "Human body", "Menschlicher Körper"],
  FMA7154: ["Tête", "Head", "Kopf"], FMA7155: ["Cou", "Neck", "Hals"],
  FMA46565: ["Crâne", "Skull", "Schädel"], FMA12516: ["Dents", "Teeth", "Zähne"],
  FMA46472: ["Nez", "Nose", "Nase"], FMA54640: ["Langue", "Tongue", "Zunge"],
  FMA54449: ["Œil droit", "Right eye", "Rechtes Auge"], FMA54450: ["Œil gauche", "Left eye", "Linkes Auge"],
  FMA9576: ["Thorax", "Thorax", "Brustkorb"], FMA9577: ["Abdomen", "Abdomen", "Bauch"], FMA9578: ["Bassin", "Pelvis", "Becken"],
  FMA7200: ["Intestin grêle", "Small intestine", "Dünndarm"], FMA7201: ["Gros intestin", "Large intestine", "Dickdarm"],
  FMA7197: ["Foie · secteurs et vaisseaux", "Liver · regions and vessels", "Leber · Regionen und Gefäße"],
  FMA7309: ["Poumon droit · bronches et vaisseaux", "Right lung · airways and vessels", "Rechte Lunge · Atemwege und Gefäße"],
  FMA7310: ["Poumon gauche · bronches et vaisseaux", "Left lung · airways and vessels", "Linke Lunge · Atemwege und Gefäße"],
  FMA7485: ["Sternum", "Sternum", "Brustbein"], FMA9607: ["Thymus", "Thymus", "Thymus"],
  FMA9604: ["Glandes surrénales", "Adrenal glands", "Nebennieren"], FMA16581: ["Ceinture pelvienne", "Pelvic girdle", "Beckengürtel"],
  FMA14544: ["Rectum", "Rectum", "Mastdarm"], FMA9600: ["Prostate", "Prostate", "Prostata"], FMA7210: ["Testicules", "Testes", "Hoden"],
  FMA13478: ["Colonne vertébrale", "Vertebral column", "Wirbelsäule"],
  FMA22594: ["Muscles de la colonne vertébrale", "Muscles of the vertebral column", "Muskeln der Wirbelsäule"],
  FMA33581: ["Trapèze droit · partie ascendante", "Right trapezius · ascending part", "Rechter Trapezmuskel · aufsteigender Teil"],
  FMA33583: ["Trapèze gauche · partie ascendante", "Left trapezius · ascending part", "Linker Trapezmuskel · aufsteigender Teil"],
  FMA7185: ["Membre supérieur droit", "Right upper limb", "Rechte obere Extremität"], FMA7186: ["Membre supérieur gauche", "Left upper limb", "Linke obere Extremität"],
  FMA23130: ["Humérus droit", "Right humerus", "Rechter Oberarmknochen"], FMA23131: ["Humérus gauche", "Left humerus", "Linker Oberarmknochen"],
  FMA37668: ["Muscle brachial droit", "Right brachialis", "Rechter Oberarmmuskel"], FMA37669: ["Muscle brachial gauche", "Left brachialis", "Linker Oberarmmuskel"],
  FMA11345: ["Avant-bras droit", "Right forearm", "Rechter Unterarm"], FMA11346: ["Avant-bras gauche", "Left forearm", "Linker Unterarm"],
  FMA9713: ["Main droite", "Right hand", "Rechte Hand"], FMA9714: ["Main gauche", "Left hand", "Linke Hand"],
  FMA7184: ["Membres inférieurs", "Lower limbs", "Untere Extremitäten"],
  FMA24474: ["Fémur droit", "Right femur", "Rechter Oberschenkelknochen"], FMA24475: ["Fémur gauche", "Left femur", "Linker Oberschenkelknochen"],
  FMA24977: ["Genou droit", "Right knee", "Rechtes Knie"], FMA24980: ["Jambe droite", "Right leg", "Rechter Unterschenkel"],
  FMA24981: ["Jambe gauche", "Left leg", "Linker Unterschenkel"],
  FMA11343: ["Pied droit", "Right foot", "Rechter Fuß"], FMA11344: ["Pied gauche", "Left foot", "Linker Fuß"],
  "lung-male": ["Poumons · lobes et bronches", "Lungs · lobes and bronchi", "Lunge · Lappen und Bronchien"],
  "lung-male/VH_M_lungs_L": ["Poumon gauche", "Left lung", "Linke Lunge"], "lung-male/VH_M_lungs_R": ["Poumon droit", "Right lung", "Rechte Lunge"],
  "lung-male/VH_M_lungs_L_upper_lobe": ["Lobe supérieur gauche", "Left upper lobe", "Linker Oberlappen"],
  "lung-male/VH_M_lungs_L_lower_lobe": ["Lobe inférieur gauche", "Left lower lobe", "Linker Unterlappen"],
  "lung-male/VH_M_lungs_R_upper_lobe": ["Lobe supérieur droit", "Right upper lobe", "Rechter Oberlappen"],
  "lung-male/VH_M_lungs_R_middle_lobe": ["Lobe moyen droit", "Right middle lobe", "Rechter Mittellappen"],
  "lung-male/VH_M_lungs_R_lower_lobe": ["Lobe inférieur droit", "Right lower lobe", "Rechter Unterlappen"],
  "lung-male/VH_M_tracheobronchial_tree": ["Arbre trachéobronchique", "Tracheobronchial tree", "Tracheobronchialbaum"],
  "liver-male": ["Foie · surface et segments", "Liver · surface and segments", "Leber · Oberfläche und Segmente"],
  "liver-male/VH_M_liver_capsule": ["Capsule du foie", "Liver capsule", "Leberkapsel"],
  "liver-male/VH_M_couinaud_liver_segment": ["Segments du foie", "Liver segments", "Lebersegmente"],
  "liver-male/VH_M_ligament_of_liver": ["Ligaments du foie", "Liver ligaments", "Leberbänder"],
  "uterus-female": ["Utérus", "Uterus", "Gebärmutter"],
  "uterus-female/VH_F_cervix": ["Col de l’utérus", "Cervix", "Gebärmutterhals"],
  "uterus-female/VH_F_body_of_uterus": ["Corps de l’utérus", "Body of uterus", "Gebärmutterkörper"],
  "ovary-female-left": ["Ovaire gauche", "Left ovary", "Linker Eierstock"], "ovary-female-right": ["Ovaire droit", "Right ovary", "Rechter Eierstock"],
  "fallopian-tube-female-left": ["Trompe utérine gauche", "Left uterine tube", "Linker Eileiter"],
  "fallopian-tube-female-right": ["Trompe utérine droite", "Right uterine tube", "Rechter Eileiter"],
  "knee-male-left": ["Genou gauche · articulation", "Left knee · joint", "Linkes Knie · Gelenk"],
  "knee-male-left/VH_M_knee_joint_L": ["Articulation du genou gauche", "Left knee joint", "Linkes Kniegelenk"],
  "knee-male-left/VH_M_meniscus_L": ["Ménisque du genou gauche", "Left knee meniscus", "Meniskus des linken Knies"],
  "lymph-node-male": ["Ganglion lymphatique mésentérique", "Mesenteric lymph node", "Mesenterialer Lymphknoten"],
  "palatine-tonsil-female-left": ["Amygdale palatine gauche", "Left palatine tonsil", "Linke Gaumenmandel"],
};

const bodyLabels: Record<string, readonly [string, string, string]> = {
  overview: ["Corps entier", "Whole body", "Ganzer Körper"],
  Allen_brain: ["Cerveau", "Brain", "Gehirn"],
  eyes: ["Yeux", "Eyes", "Augen"], mouth: ["Bouche", "Mouth", "Mund"],
  larynx: ["Larynx", "Larynx", "Kehlkopf"], trachea: ["Trachée", "Trachea", "Luftröhre"],
  palatine_tonsil: ["Amygdales palatines", "Palatine tonsils", "Gaumenmandeln"],
  heart: ["Cœur", "Heart", "Herz"], lungs: ["Poumons", "Lungs", "Lunge"],
  lungs_L: ["Poumon gauche", "Left lung", "Linke Lunge"], left_lungs_L: ["Poumon gauche", "Left lung", "Linke Lunge"],
  lungs_R: ["Poumon droit", "Right lung", "Rechte Lunge"], tracheobronchial_tree: ["Arbre trachéobronchique", "Tracheobronchial tree", "Tracheobronchialbaum"],
  liver: ["Foie", "Liver", "Leber"], liver_capsule: ["Capsule du foie", "Liver capsule", "Leberkapsel"],
  capsule_of_the_liver: ["Capsule du foie", "Liver capsule", "Leberkapsel"], couinaud_liver_segment: ["Segments du foie", "Liver segments", "Lebersegmente"],
  pancreas: ["Pancréas", "Pancreas", "Bauchspeicheldrüse"], spleen: ["Rate", "Spleen", "Milz"],
  thymus: ["Thymus", "Thymus", "Thymus"], gallbladder_: ["Vésicule biliaire", "Gallbladder", "Gallenblase"],
  small_intestine: ["Intestin grêle", "Small intestine", "Dünndarm"], colon: ["Gros intestin", "Large intestine", "Dickdarm"],
  kidney: ["Reins", "Kidneys", "Nieren"], left_kidney: ["Rein gauche", "Left kidney", "Linke Niere"],
  right_kidney: ["Rein droit", "Right kidney", "Rechte Niere"], urinary_bladder: ["Vessie", "Urinary bladder", "Harnblase"],
  pelvis: ["Bassin osseux", "Bony pelvis", "Knöchernes Becken"], vertebral_column: ["Colonne vertébrale", "Spine", "Wirbelsäule"],
  spinal_cord: ["Moelle épinière", "Spinal cord", "Rückenmark"], skin: ["Peau", "Skin", "Haut"],
  uterus: ["Utérus", "Uterus", "Gebärmutter"], cervix: ["Col de l’utérus", "Cervix", "Gebärmutterhals"],
  body_of_uterus: ["Corps de l’utérus", "Body of uterus", "Gebärmutterkörper"],
  ovary: ["Ovaires", "Ovaries", "Eierstöcke"], left_ovary: ["Ovaire gauche", "Left ovary", "Linker Eierstock"],
  right_ovary: ["Ovaire droit", "Right ovary", "Rechter Eierstock"],
  fallopian_tube: ["Trompes utérines", "Uterine tubes", "Eileiter"], vagina: ["Vagin", "Vagina", "Vagina"],
  mammary_gland: ["Glandes mammaires", "Mammary glands", "Brustdrüsen"],
  prostate_gland: ["Prostate", "Prostate", "Prostata"], male_genital_duct: ["Voies génitales masculines", "Male genital ducts", "Männliche Genitalgänge"],
  seminal_vesicle: ["Vésicules séminales", "Seminal vesicles", "Samenbläschen"],
  reproductive_system: ["Appareil reproducteur féminin", "Female reproductive system", "Weibliches Fortpflanzungssystem"],
  male_reproductive_system: ["Appareil reproducteur masculin", "Male reproductive system", "Männliches Fortpflanzungssystem"],
  knee_L: ["Genou gauche", "Left knee", "Linkes Knie"], knee_R: ["Genou droit", "Right knee", "Rechtes Knie"],
  lower_limb: ["Membres inférieurs", "Lower limbs", "Untere Extremitäten"],
  nervous_system: ["Système nerveux", "Nervous system", "Nervensystem"], muscular_system: ["Système musculaire", "Muscular system", "Muskelsystem"],
  respiratory_system: ["Système respiratoire", "Respiratory system", "Atmungssystem"], circulatory_system: ["Système circulatoire", "Circulatory system", "Kreislaufsystem"],
  digestive_system: ["Système digestif", "Digestive system", "Verdauungssystem"], urinary_system: ["Système urinaire", "Urinary system", "Harnsystem"],
  lymphatic_system: ["Système lymphatique", "Lymphatic system", "Lymphsystem"], skeletal_system: ["Squelette", "Skeleton", "Skelett"],
  integumentary_system: ["Téguments", "Integumentary system", "Hautsystem"], blood_vasculature: ["Vaisseaux sanguins", "Blood vessels", "Blutgefäße"],
  Yao_lymph_node: ["Ganglion lymphatique mésentérique", "Mesenteric lymph node", "Mesenterialer Lymphknoten"],
};

function bodyLandmarks(index: ExplorationIndex, region: ExplorationRegion | "all") {
  if (!index.frame) return region === "all" ? landmarks : explorationRegions[region];
  const { reference, sex, overview } = index.frame;
  const reproductive = sex === "female" ? ["reproductive_system", "uterus", "ovary", "fallopian_tube", "vagina"] : ["male_reproductive_system", "prostate_gland", "male_genital_duct"];
  const regions = {
    all: ["lungs", "heart", "liver", "kidney", "small_intestine", ...reproductive.slice(0, 3), "blood_vasculature", "skeletal_system"],
    head: ["eyes", "mouth", "larynx", "palatine_tonsil"], chest: ["lungs", "heart", "tracheobronchial_tree", "thymus", "mammary_gland"],
    abdomen: ["liver", "kidney", "pancreas", "small_intestine", "colon", "spleen", "gallbladder_"],
    pelvis: [...reproductive, "urinary_bladder", "pelvis"], back: ["spinal_cord", "vertebral_column"], arms: [],
    legs: ["lower_limb", "knee_L", "knee_R"],
  };
  const prefixed = regions[region].map((name) => `${reference}/VH_${sex === "female" ? "F" : "M"}_${name}`);
  if (region === "all") return [overview, `${reference}/Allen_brain`, ...prefixed];
  if (region === "head" || region === "abdomen") prefixed.unshift(`${reference}/${region === "head" ? "Allen_brain" : "Yao_lymph_node"}`);
  return prefixed;
}

export function explorationName(id: string, entry: ExplorationConcept | ExplorationMesh, locale: Locale): string {
  const key = entry.ontologyId?.replace(/^FMA:/, "FMA") ?? id;
  const nodeLabel = id.startsWith("united-") ? bodyLabels[id.split("/").at(-1)?.replace(/^VH_[MF]_/, "") ?? ""] : undefined;
  const label = nodeLabel ?? labels[id] ?? labels[key];
  if (label) return label[locale === "fr" ? 0 : locale === "en" ? 1 : 2];
  const familiar = structures.find(({ fma }) => fma === key);
  if (familiar) return familiar.name[locale];
  return systemPartName({ fma: key, name: entry.name }, locale);
}

export function explorationEntry(index: ExplorationIndex, id: string): ExplorationConcept | undefined {
  const mesh = index.meshes[id];
  return index.concepts[id] ?? (mesh ? { name: mesh.name, ontologyId: mesh.ontologyId, meshes: [id], children: [], reference: mesh.reference } : undefined);
}

export function visibleExplorationMeshes(entry: ExplorationConcept, selected: string | null, isolated: boolean, skin: string) {
  if (isolated && selected) return [selected];
  const initial = entry.initial ?? entry.meshes;
  return [...new Set([...initial, ...(selected ? [selected] : [])])].filter((id) => entry.meshes.length === 1 || id !== skin || selected === skin);
}

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
  .replaceAll("œ", "oe").replace(/\b(fma|fj):/g, "$1").trim();

export type ExplorationResult = { id: string; name: string; label: string | null; count: number; reference?: string; mesh?: boolean };

export function buildExplorationSearch(index: ExplorationIndex, locale: Locale, includeIndependent = true) {
  const result = (id: string, entry: ExplorationConcept | ExplorationMesh): ExplorationResult => ({
    id, name: explorationName(id, entry, locale), label: entry.ontologyId,
    count: "meshes" in entry ? entry.meshes.length : 1, reference: entry.reference, mesh: "node" in entry,
  });
  const rows = [...Object.entries(index.concepts), ...Object.entries(index.meshes).filter(([id]) => !index.concepts[id])]
    .filter(([, entry]) => includeIndependent || index.frame || !entry.reference).map(([id, entry]) => {
    const item = result(id, entry);
    const root = entry.reference ? index.concepts[entry.reference] : undefined;
    const sameReference = root?.ontologyId && id !== entry.reference && root.ontologyId === entry.ontologyId;
    return { item, sameReference, key: normalize(id), label: normalize(item.label ?? ""), name: normalize(item.name),
      search: normalize(`${item.name} ${entry.name} ${id} ${item.label ?? ""}`) };
  });
  return {
    guide: (region: ExplorationRegion | "all") => bodyLandmarks(index, region).flatMap((id) => {
      const entry = explorationEntry(index, id);
      return entry && (includeIndependent || index.frame || !entry.reference) ? [result(id, entry)] : [];
    }),
    query: (value: string) => {
      const query = normalize(value);
      const words = query.split(/\s+/);
      return rows.flatMap((row) => {
        if ((row.sameReference && row.key !== query) || !words.every((word) => row.search.includes(word))) return [];
        const score = row.key === query ? 0 : row.label === query || row.name === query ? 1 : row.name.startsWith(query) ? 2 : 3;
        return [{ ...row, score }];
      }).sort((a, b) => a.score - b.score || Number(a.item.mesh) - Number(b.item.mesh) || a.item.name.localeCompare(b.item.name, locale))
        .map(({ item }) => item);
    },
  };
}
