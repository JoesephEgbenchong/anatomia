"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { ACESFilmicToneMapping, Box3, DoubleSide, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { SceneAnnotation, type AnnotationRef } from "../technical-demo/SceneAnnotation";
import { SceneCamera } from "../technical-demo/SceneCamera";
import {
  brainAsset, brainMeshColor, brainMeshIds, isBrainMesh, selectionMeshes, wholeBrain,
  type BrainMeshId, type BrainSelection,
} from "./brainAnatomy";

const direction = new Vector3(0.82, -0.55, 0.32);
const camera = {
  position: [160, -140, 1710] as [number, number, number],
  up: [0, 0, 1] as [number, number, number],
  fov: 34, near: 0.25, far: 4000,
};

type Props = {
  selected: BrainSelection;
  isolated: boolean;
  reset: number;
  annotation: AnnotationRef;
  onSelect(id: BrainMeshId): void;
  onReady(): void;
  onError(): void;
};

function showPart(mesh: Mesh, material: MeshStandardMaterial, background: boolean, isolated: boolean) {
  mesh.visible = !background || !isolated;
  mesh.renderOrder = background ? 1 : 0;
  material.transparent = background;
  material.depthWrite = !background;
  material.opacity = background ? 0.12 : 1;
}

function BrainModel({ selected, isolated, reset, annotation, onSelect, onReady }: Props) {
  const { scene } = useGLTF(brainAsset);
  const invalidate = useThree((state) => state.invalidate);
  const model = useMemo(() => {
    const root = scene.clone(true);
    root.updateMatrixWorld(true);
    const parts = new Map<BrainMeshId, { mesh: Mesh; material: MeshStandardMaterial; bounds: Box3; size: number }>();
    root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const id: unknown = object.userData.fjId;
      if (typeof id !== "string" || !isBrainMesh(id) || parts.has(id)) throw new Error("Unmapped brain mesh");
      const bounds = new Box3().setFromObject(object);
      if (bounds.isEmpty()) throw new Error(`Empty brain mesh ${id}`);
      const material = new MeshStandardMaterial({ color: brainMeshColor(id), roughness: 0.68, side: DoubleSide });
      object.material = material;
      parts.set(id, { mesh: object, material, bounds, size: bounds.getSize(new Vector3()).lengthSq() });
    });
    if (parts.size !== brainMeshIds.length) throw new Error("Incomplete brain GLB");
    return { root, parts };
  }, [scene]);
  const focus = useMemo(() => {
    const ids = new Set(selectionMeshes(selected));
    const bounds = new Box3();
    let anchor: Mesh | undefined;
    let largest = 0;
    for (const id of ids) {
      const part = model.parts.get(id)!;
      bounds.union(part.bounds);
      if (part.size > largest) {
        largest = part.size;
        anchor = part.mesh;
      }
    }
    return { ids, bounds, anchor: selected === wholeBrain ? undefined : anchor };
  }, [model, selected]);
  const framed = useRef(false);
  const announced = useRef(false);

  useFrame(({ gl, invalidate }) => {
    if (announced.current) return;
    if (framed.current && gl.info.render.triangles > 0) {
      announced.current = true;
      onReady();
    } else {
      framed.current = true;
      invalidate();
    }
  });
  useEffect(() => () => {
    for (const { material } of model.parts.values()) material.dispose();
  }, [model]);
  useLayoutEffect(() => {
    for (const [id, { mesh, material }] of model.parts) {
      showPart(mesh, material, !focus.ids.has(id), isolated);
    }
    invalidate();
  }, [focus, invalidate, isolated, model]);

  function selectMesh(event: ThreeEvent<MouseEvent>) {
    if (event.delta > 4 || !event.object.visible) return;
    const id = event.object.userData.fjId as string;
    if (!isBrainMesh(id)) return;
    event.stopPropagation();
    onSelect(id);
  }

  return <>
    <primitive object={model.root} onClick={selectMesh} />
    <SceneCamera box={focus.bounds} direction={direction} overview={selected === wholeBrain} resetRequest={reset} />
    <SceneAnnotation mesh={focus.anchor} overlay={annotation} />
  </>;
}

function ContextMonitor({ onError }: Pick<Props, "onError">) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onError);
    return () => canvas.removeEventListener("webglcontextlost", onError);
  }, [canvas, onError]);
  return null;
}

export function clearBrainAsset() { useGLTF.clear(brainAsset); }

export function BrainScene(props: Props) {
  return <Canvas camera={camera} frameloop="demand" dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => {
    gl.setClearColor(0, 0);
    gl.toneMapping = ACESFilmicToneMapping;
  }}>
    <hemisphereLight args={["#fff6ee", "#b0c7d7", 1.7]} />
    <directionalLight position={[100, -130, 1950]} intensity={2.2} />
    <directionalLight position={[-90, 130, 1580]} intensity={0.75} color="#c6e4ff" />
    <ContextMonitor onError={props.onError} />
    <Suspense fallback={null}><BrainModel {...props} /></Suspense>
  </Canvas>;
}
