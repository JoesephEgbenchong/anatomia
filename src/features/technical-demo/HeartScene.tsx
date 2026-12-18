"use client";

import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { technicalDemoAsset } from "./assetManifest";
import { heartPartElements } from "./heartParts";
import { frameHeartGeometry } from "./heartGeometry";
import { SceneAnnotation, type AnnotationRef } from "./SceneAnnotation";
import { SceneCamera } from "./SceneCamera";

export type SceneReadyDetail = { meshes: number; triangles: number };
const front = new THREE.Vector3(0, 0.035, 1);

type HeartSceneProps = {
  onReady(detail: SceneReadyDetail): void;
  resetRequest: number;
  playing: boolean;
  speed: number;
  selectedPart: string | null;
  isolatePart: boolean;
  onSelectPart(key: string): void;
  annotationOverlay: AnnotationRef;
};

function updateHeartAppearance(mesh: THREE.Mesh, material: THREE.MeshPhysicalMaterial, ghost: boolean, isolate: boolean, highlight: boolean) {
  mesh.visible = !ghost || !isolate;
  mesh.castShadow = !ghost;
  material.transparent = ghost;
  material.depthWrite = !ghost;
  material.opacity = ghost ? 0.11 : 1;
  material.emissive.setHex(highlight ? 0x6a2a18 : 0x000000);
  material.emissiveIntensity = 0.27;
}

function AnatomicalHeart({ onReady, resetRequest, playing, speed, selectedPart, isolatePart, onSelectPart, annotationOverlay }: HeartSceneProps) {
  const { scene } = useGLTF(technicalDemoAsset.file);
  const root = useRef<THREE.Group>(null);
  const model = useMemo(() => {
    const instance = frameHeartGeometry(scene.clone(true));
    const elements = new Map<string, { mesh: THREE.Mesh; box: THREE.Box3; material: THREE.MeshPhysicalMaterial }>();
    let triangles = 0;
    let meshes = 0;
    instance.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      meshes++;
      triangles += (object.geometry.index?.count ?? object.geometry.getAttribute("position").count) / 3;
      const id = object.name.match(/^(FJ\d+)_mesh$/)?.[1];
      if (!id) return;
      const identifier = Number.parseInt(id.slice(2), 10);
      const material = new THREE.MeshPhysicalMaterial({
        name: `m0-display-${object.name}`,
        color: ["#8f3040", "#973746", "#a13d4b"][identifier % 3],
        roughness: 0.48, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.56, sheen: 0.22,
        sheenColor: new THREE.Color("#d7959d"), sheenRoughness: 0.7, side: THREE.DoubleSide,
      });
      object.material = material;
      object.receiveShadow = true;
      elements.set(id, { mesh: object, box: new THREE.Box3().setFromObject(object), material });
    });
    return { instance, elements, overview: new THREE.Box3().setFromObject(instance), meshes, triangles };
  }, [scene]);

  const focus = useMemo(() => {
    const ids = new Set(heartPartElements(selectedPart));
    const box = new THREE.Box3();
    let anchor: THREE.Mesh | undefined;
    let anchorSize = 0;
    for (const id of ids) {
      const part = model.elements.get(id);
      if (!part) continue;
      box.union(part.box);
      const size = part.box.getSize(new THREE.Vector3()).lengthSq();
      if (size > anchorSize) {
        anchor = part.mesh;
        anchorSize = size;
      }
    }
    return { ids, anchor, box: box.isEmpty() || !selectedPart ? model.overview : box };
  }, [model, selectedPart]);

  useLayoutEffect(() => {
    onReady({ meshes: model.meshes, triangles: Math.round(model.triangles) });
  }, [model, onReady]);
  useEffect(() => () => model.elements.forEach(({ material }) => material.dispose()), [model]);

  useLayoutEffect(() => {
    for (const [id, { mesh, material }] of model.elements) {
      const active = focus.ids.has(id);
      updateHeartAppearance(mesh, material, Boolean(selectedPart && !active), isolatePart, Boolean(selectedPart && active));
    }
  }, [focus, isolatePart, model, selectedPart]);

  useFrame(({ clock }, delta) => {
    if (root.current) {
      const target = playing ? 1 + Math.sin(clock.elapsedTime * speed * Math.PI * 2) * 0.018 : 1;
      root.current.scale.setScalar(THREE.MathUtils.damp(root.current.scale.x, target, 8, delta));
    }
  }, -0.25);

  return <>
    <group ref={root}>
      <primitive object={model.instance} onClick={(event: ThreeEvent<MouseEvent>) => {
        if (event.delta > 4 || !event.object.visible) return;
        const id = event.object.name.match(/^(FJ\d+)_mesh$/)?.[1];
        if (id && model.elements.has(id)) {
          event.stopPropagation();
          onSelectPart(id);
        }
      }} />
    </group>
    <SceneCamera box={focus.box} direction={front} resetRequest={resetRequest} />
    <SceneAnnotation mesh={focus.anchor} overlay={annotationOverlay} />
  </>;
}

export function clearHeartModel() { useGLTF.clear(technicalDemoAsset.file); }

export function HeartScene(props: HeartSceneProps) {
  return (
    <Canvas camera={{ position: [0, 0.15, 4.2], fov: 36, near: 0.003, far: 100 }}
      dpr={[1, 1.8]} gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => {
        gl.setClearColor("#f5f9fb", 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
      }} shadows>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#eafaff", "#ccd9df", 0.8]} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#fffaf6" castShadow />
      <directionalLight position={[-4, 2, 3]} intensity={1.35} color="#8bd9ea" />
      <directionalLight position={[0, -2, -4]} intensity={0.75} color="#d8a6ae" />
      <Suspense fallback={null}>
        <Environment resolution={128}>
          <Lightformer intensity={2.2} color="#ffffff" position={[0, 3, 4]} scale={[5, 2, 1]} />
          <Lightformer intensity={1.4} color="#7fd7e6" position={[-4, 1, 1]} scale={[2, 4, 1]} />
          <Lightformer intensity={0.8} color="#e9a5ae" position={[4, -1, -2]} scale={[2, 3, 1]} />
        </Environment>
        <AnatomicalHeart {...props} />
        <ContactShadows position={[0, -1.22, 0]} opacity={0.16} scale={5} blur={3.4} far={4} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(technicalDemoAsset.file);
