// @vitest-environment node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { Box3, Group, Mesh, PerspectiveCamera, Sphere, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";
import { heartConcepts, heartElements, heartPartElements } from "./heartParts";
import { meshSurfacePoint, projectAnnotation } from "./SceneAnnotation";
import { frameDistances } from "./SceneCamera";
import { frameHeartGeometry } from "./heartGeometry";

describe("BodyParts3D heart GLB", () => {
  it("parses into a non-empty, visible anatomical scene", async () => {
    const assetPath = path.join(process.cwd(), "public/assets/anatomy/bodyparts3d-heart.glb");
    const bytes = await readFile(assetPath);
    const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const gltf = await new GLTFLoader().parseAsync(arrayBuffer, "");
    let meshes = 0;
    let visibleMeshes = 0;
    let meshesWithNormals = 0;
    const meshIdentifiers = new Set<string>();

    gltf.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      meshes += 1;
      meshIdentifiers.add(object.name);
      if (object.geometry.getAttribute("normal")) meshesWithNormals += 1;
      if (object.visible && object.geometry.getAttribute("position")?.count > 0) visibleMeshes += 1;
    });

    const bounds = new Box3().setFromObject(gltf.scene);
    expect(meshes).toBe(83);
    expect(visibleMeshes).toBe(83);
    expect(meshesWithNormals).toBe(83);
    expect(meshIdentifiers.size).toBe(83);
    expect([...meshIdentifiers].every((name) => /^FJ\d+_mesh$/.test(name))).toBe(true);
    expect(meshIdentifiers).toEqual(new Set(heartElements.map((id) => `${id}_mesh`)));
    for (const id of heartConcepts) {
      const elements = heartPartElements(id);
      expect(elements.length).toBeGreaterThan(0);
      expect(elements.every((code) => meshIdentifiers.has(`${code}_mesh`))).toBe(true);
    }
    expect(heartPartElements("FMA7235")).toHaveLength(4);
    expect(bounds.isEmpty()).toBe(false);
  });

  it("projects an actual valve vertex through parent transforms and hides it outside the frame", async () => {
    const bytes = await readFile(path.join(process.cwd(), "public/assets/anatomy/bodyparts3d-heart.glb"));
    const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), "");
    const root = new Group();
    root.add(frameHeartGeometry(scene));
    const bounds = new Box3().setFromObject(root).getBoundingSphere(new Sphere());
    expect(bounds.radius).toBeCloseTo(1);
    expect(bounds.center.length()).toBeCloseTo(0);
    const mesh = scene.getObjectByName(`${heartPartElements("FMA7235")[0]}_mesh`) as Mesh;
    const local = meshSurfacePoint(mesh);
    const positions = mesh.geometry.getAttribute("position");
    const vertex = new Vector3();
    expect(positions.array.some((_, i) => i % 3 === 0 && vertex.fromBufferAttribute(positions, i / 3).equals(local))).toBe(true);

    const world = mesh.localToWorld(local.clone());
    const camera = new PerspectiveCamera(36, 1, 0.003, 100);
    camera.position.copy(world).add(new Vector3(0, 0, 2));
    camera.lookAt(world);
    const point = new Vector3();
    expect(projectAnnotation(mesh, local, camera, 600, 600, point)).toBe(true);
    expect(point.x).toBeCloseTo(300);
    expect(point.y).toBeCloseTo(300);
    root.position.x = 0.2;
    root.scale.setScalar(1.01);
    expect(projectAnnotation(mesh, local, camera, 600, 600, point)).toBe(true);
    expect(point.x).toBeGreaterThan(380);
    root.position.x = 100;
    expect(projectAnnotation(mesh, local, camera, 600, 600, point)).toBe(false);
  });

  it("changes zoom limits with the selected geometry and viewer width", () => {
    const whole = frameDistances(1, 36, 1.5, false);
    const piece = frameDistances(0.12, 36, 1.5, false);
    const narrow = frameDistances(0.12, 36, 0.6, false);
    expect(piece.min).toBeLessThan(piece.fit);
    expect(piece.fit).toBeLessThan(piece.max);
    expect(piece.max).toBeLessThan(whole.min);
    expect(narrow.min).toBeGreaterThan(piece.min);
  });
});

