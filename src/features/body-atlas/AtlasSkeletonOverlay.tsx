"use client";

import { useGLTF } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo } from "react";
import { Mesh, MeshStandardMaterial } from "three";
import inventory from "../../../public/assets/anatomy/bodyparts3d-skeletal-overlay.manifest.json";

export type OverlayStatus = "loading" | "ready" | "error";
const asset = `/assets/anatomy/${inventory.file}`;
export function clearAtlasSkeletalOverlay() {
  useGLTF.clear(asset);
}

export function AtlasSkeletonOverlay({ visible, faded, onReady }: { visible: boolean; faded: boolean; onReady(): void }) {
  const { scene } = useGLTF(asset);
  const overlay = useMemo(() => {
    const root = scene.clone(true);
    const ids = new Set(inventory.elements.map(({ fjId }) => fjId));
    const meshes: Mesh[] = [];
    root.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      if (!ids.delete(node.userData.fjId)) throw new Error("Unmapped BodyParts3D skeletal mesh");
      meshes.push(node);
    });
    if (ids.size) throw new Error("Incomplete BodyParts3D skeletal overlay");
    const material = new MeshStandardMaterial({ color: "#d8bc8e", roughness: 0.79, transparent: true });
    for (const mesh of meshes) {
      mesh.material = material;
      // The layer provides spatial context while the organ viewer retains its picking rules.
      mesh.raycast = () => undefined;
    }
    return { root, material };
  }, [scene]);

  useEffect(() => () => overlay.material.dispose(), [overlay]);
  useLayoutEffect(() => {
    overlay.material.setValues({ opacity: faded ? 0.28 : 0.82, depthWrite: !faded });
  }, [faded, overlay]);
  useLayoutEffect(() => onReady(), [onReady]);

  return <group visible={visible}><primitive object={overlay.root} /></group>;
}
