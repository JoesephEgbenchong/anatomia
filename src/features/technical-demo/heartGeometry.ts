import { Box3, Group, Sphere, type Object3D } from "three";

export function frameHeartGeometry(instance: Object3D) {
  instance.rotation.set(-Math.PI / 2, 0, Math.PI);
  const { center, radius } = new Box3().setFromObject(instance).getBoundingSphere(new Sphere());
  if (!Number.isFinite(radius) || radius <= 0) throw new Error("Empty heart geometry");

  // The source uses body coordinates. Center and scale the instance for its dedicated viewer.
  // The animated parent then scales around the heart's center.
  const centered = new Group();
  centered.add(instance);
  centered.scale.setScalar(1 / radius);
  centered.position.copy(center).multiplyScalar(-1 / radius);
  centered.updateMatrixWorld(true);
  return centered;
}
