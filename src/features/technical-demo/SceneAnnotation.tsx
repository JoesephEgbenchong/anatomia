import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { MathUtils, Mesh, Vector3, type Camera } from "three";

export type AnnotationRef = RefObject<HTMLDivElement | null>;
const vertex = new Vector3();
const center = new Vector3();
const surfacePoints = new WeakMap<Mesh["geometry"], Vector3>();

export function meshSurfacePoint(mesh: Mesh) {
  const cached = surfacePoints.get(mesh.geometry);
  if (cached) return cached;
  const geometry = mesh.geometry;
  if (!geometry.boundingBox) geometry.computeBoundingBox();
  geometry.boundingBox!.getCenter(center);
  const positions = geometry.getAttribute("position");
  const anchor = new Vector3();
  let best = Infinity;
  for (let index = 0; index < (geometry.index?.count ?? positions.count); index++) {
    vertex.fromBufferAttribute(positions, geometry.index?.getX(index) ?? index);
    const distance = vertex.distanceToSquared(center);
    if (distance < best) {
      best = distance;
      anchor.copy(vertex);
    }
  }
  surfacePoints.set(geometry, anchor);
  return anchor;
}

export function projectAnnotation(
  mesh: Mesh, localPoint: Vector3, camera: Camera, width: number, height: number, point: Vector3,
) {
  if (!mesh.visible || width <= 0 || height <= 0) return false;
  camera.updateMatrixWorld();
  mesh.updateWorldMatrix(true, false);
  point.copy(localPoint).applyMatrix4(mesh.matrixWorld).project(camera);
  if (!Number.isFinite(point.z) || Math.abs(point.z) > 1 || Math.abs(point.x) >= 1 || Math.abs(point.y) >= 1) return false;
  point.x = (point.x + 1) * width / 2;
  point.y = (1 - point.y) * height / 2;
  return true;
}

export function SceneAnnotation({ mesh, overlay }: { mesh: Mesh | undefined; overlay: AnnotationRef }) {
  const point = useRef(new Vector3());

  useLayoutEffect(() => {
    const element = overlay.current;
    return () => { element?.style.setProperty("visibility", "hidden"); };
  }, [mesh, overlay]);

  useFrame(({ camera, size }) => {
    const element = overlay.current;
    if (!element) return;
    const { width, height } = size;
    if (!mesh || !projectAnnotation(mesh, meshSurfacePoint(mesh), camera, width, height, point.current)) {
      element.style.setProperty("visibility", "hidden");
      return;
    }
    const { x, y } = point.current;
    const right = x <= width / 2;
    const room = Math.min(164, width * 0.38) + 8;
    const labelX = right ? Math.min(x + 108, width - room) : Math.max(x - 108, room);
    const labelY = MathUtils.clamp(y - 38, 80, Math.max(80, height - 106));
    const dx = labelX - x;
    const dy = labelY - y;
    element.style.setProperty("--anchor-x", `${x}px`);
    element.style.setProperty("--anchor-y", `${y}px`);
    element.style.setProperty("--label-x", `${labelX}px`);
    element.style.setProperty("--label-y", `${labelY}px`);
    element.style.setProperty("--label-offset", right ? "0%" : "-100%");
    element.style.setProperty("--line-length", `${Math.hypot(dx, dy)}px`);
    element.style.setProperty("--line-angle", `${Math.atan2(dy, dx)}rad`);
    element.style.setProperty("visibility", "visible");
  });
  return null;
}
