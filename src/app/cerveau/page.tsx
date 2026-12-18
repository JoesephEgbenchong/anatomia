import { Suspense } from "react";
import { BrainLab } from "@/features/brain-lab/BrainLab";
import { shareMetadata } from "../share-metadata";
import "./brain-lab.css";

export const metadata = shareMetadata({
  path: "/cerveau",
  title: "Laboratoire cérébral",
  description: "Explorez l’encéphale en 3D et expérimentez un modèle neuronal pédagogique.",
  image: "/share/anatomia-cerveau-v1.jpg",
  alt: "Modèle 3D de l’encéphale vu de trois quarts.",
});

export default function BrainPage() {
  return <Suspense fallback={<main className="lab-route-loading" role="status">Chargement du laboratoire…</main>}>
    <BrainLab />
  </Suspense>;
}
