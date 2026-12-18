import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { Mesh, Vector3 } from "three";
import { SceneCamera } from "../technical-demo/SceneCamera";
import { FrameStatus } from "../technical-demo/SceneFrameStatus";
import { cellAsset, cellModels, type CellId } from "./cellCatalog";

const directions = {
  cardiomyocyte: new Vector3(0.65, -0.56, 1),
  "pyramidal-neuron": new Vector3(0.03, -0.29, 1),
};
const micrometersPerMeter = 1e6;

export function clearCellModel(id: CellId) {
  useGLTF.clear(cellAsset(id));
}

export function CellSampleModel({ id, resetRequest, onReady }: {
  id: CellId; resetRequest: number; onReady(detail: { meshes: number; triangles: number }): void;
}) {
  const { scene } = useGLTF(cellAsset(id));
  const box = useMemo(() => {
    const surface = scene.getObjectByName(id);
    if (!(surface instanceof Mesh) || surface.userData.unit !== "µm" ||
      surface.geometry.index?.count !== cellModels[id].triangles * 3) {
      throw new Error("Invalid cell mesh");
    }
    surface.geometry.computeBoundingBox();
    return surface.geometry.boundingBox!;
  }, [id, scene]);
  return <>
    <group scale={micrometersPerMeter}><primitive object={scene} /></group>
    <SceneCamera box={box} direction={directions[id]} overview resetRequest={resetRequest} />
    <FrameStatus detail={{ meshes: 1, triangles: cellModels[id].triangles }} onReady={onReady} />
  </>;
}
