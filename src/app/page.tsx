import { TechnicalDemo } from "@/features/technical-demo/TechnicalDemo";
import { shareMetadata } from "./share-metadata";

export const metadata = shareMetadata({
  path: "/",
  title: "Le corps humain en 3D",
  description: "Explorez les organes, le squelette et la morphologie du corps humain en 3D.",
  image: "/share/anatomia-atlas-v1.jpg",
  alt: "Corps humain en 3D avec les os et les organes visibles sous la peau, et un gros plan du thorax.",
});

export default function Home() {
  return <TechnicalDemo />;
}
