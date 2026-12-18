import inventory from "../../../public/assets/anatomy/anny-adult.manifest.json";

export const morphologyModels = inventory.models;
export const morphologySource = inventory.source;
export const morphologyManifest = "/assets/anatomy/anny-adult.manifest.json";
const anchors = inventory.ageMapping;

export const profileBounds = { age: [18, 90], heightCm: [140, 210], weightKg: [25, 230] } as const;
export type Profile = { age: number; heightCm: number; weightKg: number };
export type MassFit = { massKg: number; minKg: number; maxKg: number; limited: boolean };
type Basis = readonly Float32Array[];
type Indices = ArrayLike<number>;

export function validProfile(profile: Profile) {
  return (Object.keys(profileBounds) as (keyof Profile)[]).every((key) => {
    const [min, max] = profileBounds[key];
    return Number.isInteger(profile[key]) && profile[key] >= min && profile[key] <= max;
  });
}

function ageFraction(years: number) {
  const [a, middle, b] = anchors;
  const [left, right] = years < middle.years ? [a, middle] : [middle, b];
  const t = (years - left.years) / (right.years - left.years);
  const parameter = left.parameter + (right.parameter - left.parameter) * t;
  return (parameter - a.parameter) / (b.parameter - a.parameter);
}

export function volumeM3(vertices: Float32Array, indices: Indices) {
  let total = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = 3 * indices[i];
    const b = 3 * indices[i + 1];
    const c = 3 * indices[i + 2];
    total += vertices[a] * (vertices[b + 1] * vertices[c + 2] - vertices[b + 2] * vertices[c + 1])
      + vertices[a + 1] * (vertices[b + 2] * vertices[c] - vertices[b] * vertices[c + 2])
      + vertices[a + 2] * (vertices[b] * vertices[c + 1] - vertices[b + 1] * vertices[c]);
  }
  return Math.abs(total / 6);
}

export function fitSurface(basis: Basis, indices: Indices, profile: Profile) {
  if (!validProfile(profile) || basis.length !== 6 || basis.some((frame) => frame.length !== basis[0].length)) {
    throw new Error("Invalid morphology input");
  }
  const positions = new Float32Array(basis[0].length);
  const age = ageFraction(profile.age);
  const aged = basis.slice(0, 3).map((frame, k) =>
    frame.map((value, i) => value * (1 - age) + basis[k + 3][i] * age));

  function measure(weight: number) {
    const index = weight < 0.5 ? 0 : 1;
    const t = weight * 2 - index;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = aged[index][i] * (1 - t) + aged[index + 1][i] * t;
      positions[i + 1] = aged[index][i + 1] * (1 - t) + aged[index + 1][i + 1] * t;
      const z = aged[index][i + 2] * (1 - t) + aged[index + 1][i + 2] * t;
      positions[i + 2] = z;
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }
    const scale = profile.heightCm * 0.01 / (maxZ - minZ);
    const massKg = volumeM3(positions, indices) * inventory.densityKgM3 * scale ** 3;
    return { massKg, scale, minZ };
  }

  const minKg = measure(0).massKg;
  const maxKg = measure(1).massKg;
  if (!(Number.isFinite(minKg) && Number.isFinite(maxKg) && minKg > 0 && maxKg > minKg)) {
    throw new Error("Invalid Anny mass range");
  }
  const target = Math.min(maxKg, Math.max(minKg, profile.weightKg));
  let lower = 0;
  let upper = 1;
  // The documented blend grid is monotone in volume. Solve mass after applying stature.
  for (let i = 0; i < 15; i++) {
    const midpoint = (lower + upper) / 2;
    if (measure(midpoint).massKg < target) lower = midpoint;
    else upper = midpoint;
  }
  const result = measure((lower + upper) / 2);
  const scaleMm = 1000 * result.scale;
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] *= scaleMm;
    // The viewer's source frame faces -Y, like the Visible Human STL files.
    positions[i + 1] *= scaleMm;
    positions[i + 2] = (positions[i + 2] - result.minZ) * scaleMm;
  }
  return {
    positions,
    fit: { massKg: result.massKg, minKg, maxKg, limited: Math.abs(target - profile.weightKg) > 0.01 },
  };
}
