export type AnatomicalAsset = {
  id: string;
  label: string;
  latinLabel: string;
  file: string;
  sourceUrl: string;
  license: string;
  attribution: string;
  modifications: readonly string[];
};

export const technicalDemoAsset: AnatomicalAsset = {
  id: "bodyparts3d-heart-partof-v4",
  label: "Cœur humain — démonstrateur technique",
  latinLabel: "Cor",
  file: "/assets/anatomy/bodyparts3d-heart.glb",
  sourceUrl: "https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html",
  license: "CC BY 4.0",
  attribution:
    "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International",
  modifications: [
    "Extraction des éléments PART-OF composant FMA7088 (heart)",
    "Conversion Wavefront OBJ vers glTF Binary (GLB)",
    "Centrage, rotation technique et matériaux de démonstration appliqués à l'exécution",
  ],
};
