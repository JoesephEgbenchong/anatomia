"use client";

import { useGLTF } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import { Box3, BufferAttribute, BufferGeometry, Color, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { SceneAnnotation, type AnnotationRef } from "../technical-demo/SceneAnnotation";
import { SceneCamera, type ViewRequest } from "../technical-demo/SceneCamera";
import { FrameStatus } from "../technical-demo/SceneFrameStatus";
import { morphologyModels, fitSurface, type MassFit, type Profile } from "./morphology";
import { skeletonModels, type Reference } from "./skeleton";

export type BodyMode = "organs" | "exploration" | "systems" | "skeleton" | "morphology" | "cells";
type ModelMode = Extract<BodyMode, "skeleton" | "morphology">;
const front = new Vector3(0, -1, 0);
const morphologyFrame = new Box3(new Vector3(-710, -480, 0), new Vector3(710, 140, 2100));
const boneColor = new Color("#dec59c");
const selectedColor = new Color("#389da3");

type SceneDetail = { meshes: number; triangles: number };
export type BodyAtlasModelProps = {
  mode: ModelMode;
  reference: Reference;
  selected: string | null;
  isolated: boolean;
  profile: Profile;
  reset: number;
  view: ViewRequest | null;
  annotation: AnnotationRef;
  onSelect(id: string): void;
  onReady(detail: SceneDetail): void;
  onFit(fit: MassFit): void;
};

function assetUrl(mode: ModelMode, reference: Reference) {
  const model = mode === "skeleton" ? skeletonModels[reference] : morphologyModels[reference];
  return `/assets/anatomy/${model.file}`;
}

export function clearBodyAtlasAsset(mode: ModelMode, reference: Reference) {
  useGLTF.clear(assetUrl(mode, reference));
}

function setBoneAppearance(mesh: Mesh, material: MeshStandardMaterial, selected: boolean, visible: boolean) {
  mesh.visible = visible;
  material.color.copy(selected ? selectedColor : boneColor);
}

function SkeletonModel({ reference, selected, isolated, reset, view, annotation, onSelect, onReady }: BodyAtlasModelProps) {
  const { scene } = useGLTF(assetUrl("skeleton", reference));
  const invalidate = useThree((state) => state.invalidate);
  const model = useMemo(() => {
    const root = scene.clone(true);
    const required = new Set(skeletonModels[reference].bones.map((bone) => bone.id));
    const bones = new Map<string, { mesh: Mesh; material: MeshStandardMaterial; bounds: Box3 }>();
    root.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const id: unknown = object.userData.sourceId;
      if (typeof id !== "string" || !required.delete(id)) throw new Error("Unmapped skeleton mesh");
      const bounds = new Box3().setFromObject(object);
      if (bounds.isEmpty()) throw new Error("Empty skeleton mesh");
      const material = new MeshStandardMaterial({ color: boneColor, roughness: 0.78 });
      object.material = material;
      bones.set(id, { mesh: object, material, bounds });
    });
    if (required.size) throw new Error("Incomplete skeleton GLB");
    return { root, bones, bounds: new Box3().setFromObject(root) };
  }, [reference, scene]);
  const active = selected ? model.bones.get(selected) : undefined;
  const closeUp = Boolean(active && isolated);

  useEffect(() => () => {
    for (const { material } of model.bones.values()) material.dispose();
  }, [model]);
  useLayoutEffect(() => {
    for (const [id, { mesh, material }] of model.bones) {
      setBoneAppearance(mesh, material, id === selected, !closeUp || id === selected);
    }
    invalidate();
  }, [closeUp, invalidate, model, selected]);

  function pick(event: ThreeEvent<MouseEvent>) {
    const id = event.object.userData.sourceId;
    if (event.delta > 4 || !event.object.visible || !model.bones.has(id)) return;
    event.stopPropagation();
    onSelect(id);
  }

  return <>
    <primitive object={model.root} onClick={pick} />
    <SceneCamera box={closeUp && active ? active.bounds : model.bounds} direction={front}
      upright overview={!closeUp} resetRequest={reset} viewRequest={view} />
    <SceneAnnotation mesh={active?.mesh} overlay={annotation} />
    <FrameStatus onReady={onReady} detail={{ meshes: model.bones.size, triangles: skeletonModels[reference].triangles }} />
  </>;
}

function MorphologyModel({ reference, profile, reset, view, onReady, onFit }: BodyAtlasModelProps) {
  const { scene } = useGLTF(assetUrl("morphology", reference));
  const source = useMemo(() => {
    const mesh = scene.getObjectByName(`Anny_${reference}`);
    if (!(mesh instanceof Mesh)) throw new Error("Missing Anny surface");
    const position = mesh.geometry.getAttribute("position");
    const targets = mesh.geometry.morphAttributes.position;
    const indices = mesh.geometry.index?.array;
    if (!(position.array instanceof Float32Array) || targets?.length !== 5 || !indices ||
        !mesh.geometry.morphTargetsRelative || targets.some((attribute: BufferAttribute) => attribute.count !== position.count)) {
      throw new Error("Invalid Anny blend grid");
    }
    const base: Float32Array = position.array;
    return { indices, basis: [base, ...targets.map((attribute: BufferAttribute) =>
      base.map((value, i) => value + attribute.array[i]))] };
  }, [reference, scene]);
  const model = useMemo(() => {
    const result = fitSurface(source.basis, source.indices, profile);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(result.positions, 3));
    geometry.setIndex(new BufferAttribute(source.indices, 1));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return { geometry, fit: result.fit };
  }, [profile, source]);
  useEffect(() => () => model.geometry.dispose(), [model]);
  useLayoutEffect(() => onFit(model.fit), [model, onFit]);

  return <>
    <mesh geometry={model.geometry}>
      <meshStandardMaterial color="#c39480" roughness={0.75} />
    </mesh>
    <SceneCamera box={morphologyFrame} direction={front} upright overview resetRequest={reset} viewRequest={view} />
    <FrameStatus onReady={onReady} detail={{ meshes: 1, triangles: source.indices.length / 3 }} />
  </>;
}

export function BodyAtlasModel(props: BodyAtlasModelProps) {
  return props.mode === "skeleton" ? <SkeletonModel {...props} /> : <MorphologyModel {...props} />;
}
