import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, type ComponentRef } from "react";
import { Box3, MathUtils, PerspectiveCamera, Quaternion, Sphere, Spherical, Vector3 } from "three";

export type ViewRequest = { side: "front" | "back"; nonce: number };

type Movement = {
  from: Spherical; to: Spherical; azimuth: number; fromTarget: Vector3; toTarget: Vector3;
  upRotation: Quaternion; elapsed: number; min: number; max: number;
};
const yUp = new Vector3(0, 1, 0);

export function frameDistances(radius: number, fov: number, aspect: number, overview: boolean, sideRadius?: number) {
  const vertical = MathUtils.degToRad(fov) / 2;
  const horizontal = Math.atan(Math.tan(vertical) * aspect);
  // With Z up, the screen's horizontal axis stays in the XY plane throughout the orbit.
  const fit = sideRadius === undefined ? radius / Math.sin(Math.min(vertical, horizontal))
    : Math.max(radius / Math.sin(vertical), radius + sideRadius / Math.tan(horizontal));
  return { fit: fit * (overview ? 1.05 : 1.47), min: fit * (overview ? 0.54 : 1.08), max: fit * (overview ? 1.65 : 2.22) };
}

export function SceneCamera({ box, direction, overview = false, upright = false, resetRequest, viewRequest }: {
  box: Box3;
  direction: Vector3;
  overview?: boolean;
  upright?: boolean;
  resetRequest: number;
  viewRequest?: ViewRequest | null;
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const { width, height } = useThree((state) => state.size);
  const movement = useRef<Movement | null>(null);
  const previous = useRef<{ reset: number; view?: ViewRequest | null } | null>(null);
  const offset = useRef(new Spherical());

  useLayoutEffect(() => {
    const orbit = controls.current;
    if (!orbit || !height || !width || !(camera instanceof PerspectiveCamera)) return;
    const { center: target, radius } = box.getBoundingSphere(new Sphere());
    const sideRadius = upright && overview ? Math.hypot(box.max.x - box.min.x, box.max.y - box.min.y) / 2 : undefined;
    const { fit, min, max } = frameDistances(radius, camera.fov, width / height, overview, sideRadius);
    const orientation = camera.position.clone().sub(orbit.target).normalize();
    const last = previous.current;
    if (!last || last.reset !== resetRequest || orientation.lengthSq() === 0) orientation.copy(direction);
    if (viewRequest && last?.view !== viewRequest) {
      orientation.copy(direction);
      if (viewRequest.side === "back") orientation.negate();
    }
    const position = target.clone().addScaledVector(orientation.normalize(), fit);
    previous.current = { reset: resetRequest, view: viewRequest };

    if (!last || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      movement.current = null;
      orbit.minDistance = min;
      orbit.maxDistance = max;
      camera.position.copy(position);
      orbit.target.copy(target);
      orbit.update();
      invalidate();
      return;
    }
    orbit.enableDamping = false;
    orbit.update();
    orbit.minDistance = 0;
    orbit.maxDistance = Infinity;
    const toYUp = new Quaternion().setFromUnitVectors(camera.up, yUp);
    const from = new Spherical().setFromVector3(camera.position.clone().sub(orbit.target).applyQuaternion(toYUp));
    const to = new Spherical().setFromVector3(position.sub(target).applyQuaternion(toYUp));
    const azimuth = MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, 2 * Math.PI) - Math.PI;
    movement.current = { from, to, azimuth, fromTarget: orbit.target.clone(), toTarget: target,
      upRotation: toYUp.invert(), elapsed: 0, min, max };
    invalidate();
  }, [box, camera, direction, height, invalidate, overview, resetRequest, upright, viewRequest, width]);

  function stop() {
    const orbit = controls.current;
    const active = movement.current;
    if (!orbit || !active) return;
    orbit.enableDamping = true;
    orbit.minDistance = active.min;
    orbit.maxDistance = active.max;
    movement.current = null;
  }

  useFrame((_, delta) => {
    const orbit = controls.current;
    const active = movement.current;
    if (!orbit || !active) return;
    active.elapsed += delta;
    const progress = Math.min(active.elapsed / 0.64, 1);
    const ease = MathUtils.smoothstep(progress, 0, 1);
    // Interpolate around the target instead of crossing through the model on a 180° turn.
    offset.current.set(
      MathUtils.lerp(active.from.radius, active.to.radius, ease),
      MathUtils.lerp(active.from.phi, active.to.phi, ease),
      active.from.theta + active.azimuth * ease,
    );
    orbit.target.lerpVectors(active.fromTarget, active.toTarget, ease);
    camera.position.setFromSpherical(offset.current).applyQuaternion(active.upRotation).add(orbit.target);
    if (progress === 1) stop();
    else invalidate();
    orbit.update();
  }, -0.5);

  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.09}
    rotateSpeed={0.68} zoomSpeed={0.8} enablePan={false}
    minPolarAngle={0.12} maxPolarAngle={Math.PI - 0.12} onStart={stop} />;
}
