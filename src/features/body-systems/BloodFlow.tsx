import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Box3, Color, InstancedMesh, Mesh, Object3D, Vector3 } from "three";
import paths from "./flowPaths.generated.json";
import { systemAsset, type Circuit, type FlowSettings } from "./systemCatalog";

const high = new Color("#d62c42");
const low = new Color("#1d6b9f");
const pathsByCircuit = { ...paths, both: [...paths.pulmonary, ...paths.systemic] };

function prepareRoute(circuit: Circuit) {
  const points = pathsByCircuit[circuit].flatMap(({ points, oxygen }) => points.map(([x, y, z]) => ({
    position: new Vector3(x, y, z), color: oxygen === "high" ? high : low,
  })));
  if (circuit === "both") points.push(points[0]);
  let distance = 0;
  const segments = points.slice(1).map((next, index) => {
    const previous = points[index];
    const length = previous.position.distanceTo(next.position);
    const start = distance;
    distance += length;
    return { previous, next, length, start, end: distance };
  }).filter(({ length }) => length > 0);
  return { segments, distance, bounds: new Box3().setFromPoints(points.map(({ position }) => position)) };
}

const routes = { both: prepareRoute("both"), pulmonary: prepareRoute("pulmonary"), systemic: prepareRoute("systemic") };
export const pulmonaryFrame = routes.pulmonary.bounds.clone().expandByVector(new Vector3(34, 30, 42));

export function BloodFlow({ circuit, running, speed, reset, visible }: FlowSettings & { visible: boolean }) {
  const { scene } = useGLTF(systemAsset("erythrocyte"));
  const invalidate = useThree((state) => state.invalidate);
  const cell = scene.getObjectByName("Experimental_discocyte");
  const instances = useRef<InstancedMesh>(null);
  const elapsed = useRef(0);
  const { object, tint } = useMemo(() => ({ object: new Object3D(), tint: new Color() }), []);
  const route = routes[circuit];
  const count = circuit === "pulmonary" ? 9 : 19;
  useLayoutEffect(() => {
    elapsed.current = 0;
    invalidate();
  }, [circuit, invalidate, reset]);

  useFrame((_, delta) => {
    if (!instances.current) return;
    if (running) elapsed.current += Math.min(delta, 0.045) * speed;
    const drift = elapsed.current * 57 / route.distance;
    for (let index = 0; index < count; index++) {
      const progress = (drift + index / count) % 1;
      const distance = progress * route.distance;
      const segment = route.segments.find(({ end }) => distance < end) ?? route.segments[route.segments.length - 1];
      const t = (distance - segment.start) / segment.length;
      object.position.lerpVectors(segment.previous.position, segment.next.position, t);
      object.rotation.set(index * 0.73 + elapsed.current * 0.32, index * 1.94, elapsed.current * 0.58);
      const fade = circuit === "both" ? 1 : Math.min(1, progress * 24, (1 - progress) * 24);
      object.scale.setScalar((circuit === "pulmonary" ? 9 : 15) * fade);
      object.updateMatrix();
      instances.current.setMatrixAt(index, object.matrix);
      instances.current.setColorAt(index, tint.lerpColors(segment.previous.color, segment.next.color, t));
    }
    instances.current.instanceMatrix.needsUpdate = true;
    if (instances.current.instanceColor) instances.current.instanceColor.needsUpdate = true;
  });

  if (!(cell instanceof Mesh)) throw new Error("Missing experimental discocyte surface");
  return <instancedMesh ref={instances} args={[cell.geometry, undefined, count]} visible={visible} frustumCulled={false} renderOrder={3}>
    <meshStandardMaterial roughness={0.69} transparent depthWrite={false} />
  </instancedMesh>;
}
