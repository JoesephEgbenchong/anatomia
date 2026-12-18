import { useGLTF } from "@react-three/drei";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import { Box3, DoubleSide, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Sphere, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { SceneAnnotation, type AnnotationRef } from "../technical-demo/SceneAnnotation";
import { SceneCamera, type ViewRequest } from "../technical-demo/SceneCamera";
import { FrameStatus } from "../technical-demo/SceneFrameStatus";
import type { ExplorationMesh } from "./explorationCatalog";

const front = new Vector3(0, -1, 0);
type Parts = Record<string, ExplorationMesh>;

export type ExplorationSceneProps = {
  id: string;
  visible: string[];
  parts: Parts;
  envelope: ExplorationMesh;
  selected: string | null;
  isolated: boolean;
  outline: boolean;
  zoomed: boolean;
  reset: number;
  view: ViewRequest | null;
  annotation: AnnotationRef;
  onSelect(id: string): void;
  onReady(detail: { meshes: number; triangles: number }): void;
};

export function clearExplorationAssets(visible: string[], parts: Parts, envelope: ExplorationMesh) {
  const files = new Set([envelope.asset, ...visible.map((id) => parts[id].asset)]);
  for (const asset of files) useGLTF.clear(asset);
}

function ViewOutline({ asset, node }: ExplorationMesh) {
  const { scene } = useGLTF(asset);
  const envelope = scene.getObjectByName(node);
  const material = useMemo(() => new MeshStandardMaterial({ color: "#8198a4", transparent: true, opacity: 0.23, depthWrite: false }), []);
  useEffect(() => () => material.dispose(), [material]);
  if (!(envelope instanceof Mesh)) throw new Error("Missing atlas envelope");
  return <mesh dispose={null} geometry={envelope.geometry} material={material} />;
}

function addBounds(box: Box3, part: ExplorationMesh) {
  const [x0, y0, z0, x1, y1, z1] = part.boundsMm;
  box.expandByPoint(new Vector3(x0, y0, z0)).expandByPoint(new Vector3(x1, y1, z1));
  return box;
}

function setNearPlane(camera: PerspectiveCamera, value: number) {
  camera.near = value;
  camera.updateProjectionMatrix();
}

function AdaptiveNear({ box }: { box: Box3 }) {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const previous = camera.near;
    setNearPlane(camera, Math.min(2, Math.max(0.001, box.getBoundingSphere(new Sphere()).radius * 0.02)));
    return () => setNearPlane(camera, previous);
  }, [box, camera]);
  return null;
}

function packMeshes(scene: Group, entries: [string, ExplorationMesh][]) {
  const nodes = new Map<string, Mesh>();
  scene.traverse((node) => {
    if (node instanceof Mesh) nodes.set(node.name, node);
  });
  return entries.map(([id, part]) => {
    const node = nodes.get(part.node);
    if (!node || !(node.material instanceof MeshStandardMaterial)) throw new Error(`Missing atlas mesh: ${part.node}`);
    return { id, geometry: node.geometry, color: node.material.color, triangles: part.triangles };
  });
}

type PackProps = {
  asset: string; entries: [string, ExplorationMesh][]; selected: string | null;
  annotation: AnnotationRef; onSelect(id: string): void;
};

function ExplorationPack({ asset, entries, selected, annotation, onSelect }: PackProps) {
  const { scene } = useGLTF(asset);
  const source = useMemo(() => packMeshes(scene, entries), [entries, scene]);
  const batches = useMemo(() => {
    const palette = new Map<number, typeof source>();
    for (const part of source) {
      const color = part.color.getHex();
      const members = palette.get(color) ?? [];
      members.push(part);
      palette.set(color, members);
    }
    return [...palette].map(([color, members]) => {
      const merged = members.length > 1;
      const geometry = merged ? mergeGeometries(members.map((part) => part.geometry)) : members[0].geometry;
      if (!geometry) throw new Error(`Incompatible atlas geometry: ${asset}`);
      let triangles = 0;
      const ranges = members.map(({ id, triangles: count }) => ({ id, end: (triangles += count) }));
      return { geometry, merged, ranges, color,
      normal: new MeshStandardMaterial({ color, roughness: 0.76, side: DoubleSide }),
      faded: new MeshStandardMaterial({ color, roughness: 0.76, side: DoubleSide, transparent: true, opacity: 0.24, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
      };
    });
  }, [asset, source]);
  const active = source.find(({ id }) => id === selected);
  const highlight = useMemo(() => active ? new Mesh(active.geometry,
    new MeshStandardMaterial({ color: "#169b9a", roughness: 0.66, side: DoubleSide })) : null, [active]);

  useEffect(() => () => highlight?.material.dispose(), [highlight]);
  useEffect(() => () => {
    for (const { geometry, merged, normal, faded } of batches) {
      if (merged) geometry.dispose();
      normal.dispose();
      faded.dispose();
    }
  }, [batches]);

  function pick(event: ThreeEvent<MouseEvent>, id: string) {
    if (event.delta > 4) return;
    event.stopPropagation();
    onSelect(id);
  }

  return <>
    {batches.filter(({ ranges }) => ranges.length > 1 || ranges[0].id !== selected).map(({ color, geometry, normal, faded, ranges }) =>
      <mesh key={color} dispose={null} geometry={geometry} material={selected ? faded : normal} onClick={(event) => {
      const face = event.faceIndex;
      if (typeof face !== "number") return;
      const part = ranges.find(({ end }) => face < end);
      if (part) pick(event, part.id);
    }} />)}
    {highlight && active && <>
      <primitive object={highlight} onClick={(event: ThreeEvent<MouseEvent>) => pick(event, active.id)} />
      <SceneAnnotation mesh={highlight} overlay={annotation} />
    </>}
  </>;
}

export function ExplorationScene({ visible, parts, envelope, selected, isolated, outline, zoomed, reset, view, annotation, onSelect, onReady }: ExplorationSceneProps) {
  const packs = useMemo(() => {
    const byAsset = new Map<string, [string, ExplorationMesh][]>();
    for (const id of visible) {
      const part = parts[id];
      const list = byAsset.get(part.asset) ?? [];
      list.push([id, part]);
      byAsset.set(part.asset, list);
    }
    return byAsset;
  }, [parts, visible]);
  const overview = useMemo(() => addBounds(new Box3(), envelope), [envelope]);
  const focus = useMemo(() => {
    if (!isolated && !zoomed) return overview;
    if (selected) return addBounds(new Box3(), parts[selected]);
    return visible.reduce((box, id) => addBounds(box, parts[id]), new Box3());
  }, [isolated, overview, parts, selected, visible, zoomed]);
  const detail = useMemo(() => ({ meshes: visible.length, triangles: visible.reduce((sum, id) => sum + parts[id].triangles, 0) }), [parts, visible]);

  return <>
    {outline && !isolated && !packs.has(envelope.asset) && <ViewOutline {...envelope} />}
    {[...packs].map(([asset, entries]) => <ExplorationPack key={asset} asset={asset} entries={entries}
      selected={selected} annotation={annotation} onSelect={onSelect} />)}
    <AdaptiveNear box={focus} />
    <SceneCamera box={focus} direction={front} overview={!isolated} upright={focus === overview} resetRequest={reset} viewRequest={view} />
    <FrameStatus onReady={onReady} detail={detail} />
  </>;
}
