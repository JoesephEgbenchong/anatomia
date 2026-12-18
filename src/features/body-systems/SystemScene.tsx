import { useGLTF } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { Box3, DoubleSide, FrontSide, Group, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { SceneAnnotation, type AnnotationRef } from "../technical-demo/SceneAnnotation";
import { SceneCamera, type ViewRequest } from "../technical-demo/SceneCamera";
import { FrameStatus } from "../technical-demo/SceneFrameStatus";
import { BloodFlow, pulmonaryFrame } from "./BloodFlow";
import { systemAsset, type FlowSettings, type SystemLayer, type SystemPart } from "./systemCatalog";

const front = new Vector3(0, -1, 0);
export type SystemSceneDetail = { meshes: number; triangles: number; systemParts: SystemPart[] };
export type SystemSceneProps = {
  layer: SystemLayer;
  selected: string | null;
  isolated: boolean;
  skin: boolean;
  flow: FlowSettings;
  reset: number;
  view: ViewRequest | null;
  annotation: AnnotationRef;
  onSelect(id: string): void;
  onReady(detail: SystemSceneDetail): void;
};

type PartMesh = { mesh: Mesh; base: MeshStandardMaterial; metadata: SystemPart };

function prepareLayer(source: Group, relativeOpacity: number, envelope = false) {
  const root = source.clone(true);
  const parts = new Map<string, PartMesh>();
  const palette = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  const highlight = new MeshStandardMaterial({ color: "#179899", roughness: 0.67, side: DoubleSide });
  let triangles = 0;
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const metadata = object.userData as SystemPart;
    if (!/^FJ\d+M?$/.test(metadata.id) || !/^FMA\d+$/.test(metadata.fma) || !metadata.name || parts.has(metadata.id)) {
      throw new Error("Invalid anatomical mesh metadata");
    }
    const sourceMaterial = object.material as MeshStandardMaterial;
    let base = palette.get(sourceMaterial);
    if (!base) {
      base = sourceMaterial.clone();
      base.opacity = relativeOpacity;
      base.transparent = relativeOpacity < 1;
      base.depthWrite = relativeOpacity === 1;
      base.side = envelope ? FrontSide : DoubleSide;
      palette.set(sourceMaterial, base);
    }
    object.material = base;
    object.renderOrder = envelope ? 0 : 1;
    const position = object.geometry.getAttribute("position");
    triangles += (object.geometry.index?.count ?? position.count) / 3;
    parts.set(metadata.id, { mesh: object, metadata, base });
  });
  if (parts.size === 0 || !triangles) throw new Error("Empty anatomical layer");
  const bounds = new Box3().setFromObject(root);
  return { root, bounds, parts, highlight, palette, triangles };
}

function setPartAppearance(part: PartMesh, highlight: MeshStandardMaterial, selected: boolean, visible: boolean) {
  part.mesh.visible = visible;
  part.mesh.material = selected ? highlight : part.base;
}

export function clearSystemAsset(layer: SystemLayer) {
  useGLTF.clear(systemAsset(layer));
  useGLTF.clear(systemAsset("skin"));
  if (layer === "flow") useGLTF.clear(systemAsset("erythrocyte"));
}

export function SystemScene({ layer, selected, isolated, skin, flow, reset, view, annotation, onSelect, onReady }: SystemSceneProps) {
  const { scene } = useGLTF(systemAsset(layer));
  const { scene: skinScene } = useGLTF(systemAsset("skin"));
  return <SystemLayerModel source={scene} skinSource={skinScene} {...{ layer, selected, isolated, skin, flow, reset, view, annotation, onSelect, onReady }} />;
}

function SystemLayerModel({ source, skinSource, layer, selected, isolated, skin, flow, reset, view, annotation, onSelect, onReady }:
  SystemSceneProps & { source: Group; skinSource: Group }) {
  const invalidate = useThree((state) => state.invalidate);
  const model = useMemo(() => prepareLayer(source, layer === "flow" ? 0.38 : 1), [source, layer]);
  const envelope = useMemo(() => prepareLayer(skinSource, 0.16, true), [skinSource]);
  const part = selected ? model.parts.get(selected) : undefined;
  const closeUp = Boolean(part && isolated);
  const focus = useMemo(() => closeUp && part ? new Box3().setFromObject(part.mesh)
    : layer === "flow" && flow.circuit === "pulmonary" ? pulmonaryFrame : envelope.bounds, [closeUp, envelope, flow.circuit, layer, part]);
  const detail = useMemo(() => ({ meshes: model.parts.size, triangles: model.triangles,
    systemParts: Array.from(model.parts.values(), ({ metadata }) => metadata) }), [model]);

  useEffect(() => () => {
    for (const prepared of [model, envelope]) {
      for (const material of prepared.palette.values()) material.dispose();
      prepared.highlight.dispose();
      for (const { mesh } of prepared.parts.values()) mesh.geometry.dispose();
    }
  }, [envelope, model]);
  useLayoutEffect(() => {
    for (const [id, value] of model.parts) setPartAppearance(value, model.highlight, id === selected, !closeUp || id === selected);
    invalidate();
  }, [closeUp, invalidate, model, selected]);

  function pick(event: ThreeEvent<MouseEvent>) {
    const id = event.object.userData.id;
    if (event.delta > 4 || !event.object.visible || !model.parts.has(id)) return;
    event.stopPropagation();
    onSelect(id);
  }

  return <>
    {skin && !closeUp && layer !== "skin" && <primitive object={envelope.root} />}
    <primitive object={model.root} onClick={pick} />
    <SceneCamera box={focus} direction={front} upright overview={!closeUp} resetRequest={reset} viewRequest={view} />
    <SceneAnnotation mesh={part?.mesh} overlay={annotation} />
    <Suspense fallback={null}>
      {layer === "flow" && <BloodFlow {...flow} running={flow.running && !closeUp} visible={!closeUp} />}
      <FrameStatus onReady={() => onReady(detail)} detail={detail} />
    </Suspense>
  </>;
}
