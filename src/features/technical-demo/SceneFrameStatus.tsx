import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

type SceneDetail = { meshes: number; triangles: number };

export function FrameStatus({ onReady, detail }: { onReady(detail: SceneDetail): void; detail: SceneDetail }) {
  const announced = useRef(false);
  const frames = useRef(0);
  useFrame(({ gl, invalidate }) => {
    if (announced.current) return;
    if (frames.current > 0 && gl.info.render.triangles > 0) {
      announced.current = true;
      onReady(detail);
    } else {
      frames.current += 1;
      invalidate();
    }
  });
  return null;
}
