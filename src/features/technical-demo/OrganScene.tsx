"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { ACESFilmicToneMapping, Box3, DoubleSide, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { structures } from "./anatomyData";
import { organConcepts, organContextAsset, relatedPartColor, type ContextConcept, type ContextOrgan } from "./organContext";
import { SceneAnnotation, type AnnotationRef } from "./SceneAnnotation";
import { SceneCamera } from "./SceneCamera";
import type { SceneReadyDetail } from "./HeartScene";

const front = new Vector3(0, -1, 0);

type Props = {
  organ: ContextOrgan;
  selectedPart: ContextConcept | null;
  isolatePart: boolean;
  resetRequest: number;
  annotationOverlay: AnnotationRef;
  onSelectPart(id: ContextConcept): void;
  onReady(detail: SceneReadyDetail): void;
};

function OrganModel({ organ, selectedPart, isolatePart, resetRequest, annotationOverlay, onSelectPart, onReady }: Props) {
  const { scene } = useGLTF(organContextAsset);
  const model = useMemo(() => {
    const ids = organConcepts(organ);
    const primary = ids[0];
    const instance = scene.clone(true);
    instance.updateMatrixWorld(true);
    const meshes: Array<{ id: ContextConcept; mesh: Mesh; material: MeshStandardMaterial }> = [];
    const boxes = new Map<ContextConcept, Box3>();
    const anchors = new Map<ContextConcept, { size: number; mesh: Mesh }>();
    const overview = new Box3();
    let triangles = 0;
    instance.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const id = object.userData.fmaId as ContextConcept;
      if (!ids.includes(id)) {
        object.visible = false;
        object.raycast = () => undefined;
        return;
      }
      const material = new MeshStandardMaterial({
        color: relatedPartColor(id) ?? structures.find((value) => value.key === organ)!.color,
        roughness: 0.62, side: DoubleSide,
      });
      object.material = material;
      meshes.push({ id, mesh: object, material });
      const meshBox = new Box3().setFromObject(object);
      const conceptBox = boxes.get(id) ?? new Box3();
      boxes.set(id, conceptBox.union(meshBox));
      overview.union(meshBox);
      const size = meshBox.getSize(new Vector3()).lengthSq();
      if (size > (anchors.get(id)?.size ?? 0)) anchors.set(id, { size, mesh: object });
      triangles += (object.geometry.index?.count ?? object.geometry.getAttribute("position").count) / 3;
    });
    if (ids.some((id) => !boxes.has(id))) throw new Error("Incomplete organ geometry");
    return { instance, meshes, boxes, anchors, overview, primary, triangles };
  }, [organ, scene]);

  useLayoutEffect(() => {
    onReady({ meshes: model.meshes.length, triangles: Math.round(model.triangles) });
  }, [model, onReady]);
  useEffect(() => () => model.meshes.forEach(({ material }) => material.dispose()), [model]);

  useLayoutEffect(() => {
    for (const { id, mesh, material } of model.meshes) {
      const ghost = selectedPart !== null && id !== selectedPart;
      updateAppearance(mesh, material, ghost, isolatePart);
    }
  }, [isolatePart, model, selectedPart]);

  return <>
    <primitive object={model.instance} onClick={(event: ThreeEvent<MouseEvent>) => {
      if (event.delta > 4 || !event.object.visible) return;
      const id = event.object.userData.fmaId as ContextConcept;
      if (model.boxes.has(id)) {
        event.stopPropagation();
        onSelectPart(id);
      }
    }} />
    <SceneCamera box={(selectedPart && model.boxes.get(selectedPart)) || model.overview}
      direction={front} resetRequest={resetRequest} />
    <SceneAnnotation mesh={model.anchors.get(selectedPart ?? model.primary)?.mesh} overlay={annotationOverlay} />
  </>;
}

function updateAppearance(mesh: Mesh, material: MeshStandardMaterial, ghost: boolean, isolate: boolean) {
  mesh.visible = !ghost || !isolate;
  material.transparent = ghost;
  material.opacity = ghost ? 0.18 : 1;
  material.depthWrite = !ghost;
}

export function clearOrganModel() { useGLTF.clear(organContextAsset); }

export function OrganScene(props: Props) {
  return (
    <Canvas camera={{ position: [0, -1200, 900], up: [0, 0, 1], fov: 36, near: 0.5, far: 9000 }}
      dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => {
        gl.setClearColor("#f5f9fb", 0);
        gl.toneMapping = ACESFilmicToneMapping;
      }}>
      <hemisphereLight args={["#fffafa", "#a5c8d7", 1.35]} />
      <directionalLight position={[300, -500, 900]} intensity={2.25} />
      <directionalLight position={[-400, 300, 150]} intensity={0.65} color="#a9d9ea" />
      <Suspense fallback={null}><OrganModel {...props} /></Suspense>
    </Canvas>
  );
}
