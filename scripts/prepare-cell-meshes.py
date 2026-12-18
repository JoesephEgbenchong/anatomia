"""Prepare micrometre-space meshes from the two pinned human cell samples."""

import argparse
from hashlib import sha256
from pathlib import Path

import nrrd
import numpy as np
from scipy import ndimage
from skimage.measure import marching_cubes


CACHE = Path(".cache/anatomy-sources/cells")
HEART = "cardiac-160129_2.nrrd"
NEURON = "h01-pyramidal-5390777283.npz"
HEART_HASH = "2a4cfc4a2fce8758be6e7945d4bfb52ede22d137e5c4ae8b7e349944d6c425f5"
NEURON_HASH = "5bc173993ff22fc0600a4544f08d1c4548fc6866f41d98b300d9ea5e9063b3d9"
HEART_ENTRY = "human/test/labels/160129_2.nrrd"
HEART_LABEL = 315
HEART_SPACING_UM = (0.2, 0.2, 0.2)
H01_SEGMENT = 5390777283
H01_VOLUME = "precomputed://https://storage.googleapis.com/h01-release/data/20210601/c3"


def verify(filename, digest):
    source = CACHE / filename
    with source.open("rb") as stream:
        actual = sha256(stream.read()).hexdigest()
    if actual != digest:
        raise ValueError(f"{filename} differs from the pinned input")
    return source


def fetch():
    from cloudvolume import CloudVolume
    from remotezip import RemoteZip

    if not (CACHE / HEART).exists():
        url = "https://zenodo.org/records/16362349/files/human.zip?download=1"
        with RemoteZip(url, timeout=30) as archive:
            data = archive.read(HEART_ENTRY)
        if sha256(data).hexdigest() != HEART_HASH:
            raise ValueError("Unexpected heart annotation bytes")
        (CACHE / HEART).write_bytes(data)
    if not (CACHE / NEURON).exists():
        mesh = CloudVolume(H01_VOLUME, progress=False).mesh.get(H01_SEGMENT, lod=1)[H01_SEGMENT]
        temporary = CACHE / "h01-download.npz"
        np.savez_compressed(temporary, vertices=np.asarray(mesh.vertices, dtype=np.float64), faces=mesh.faces)
        verify(temporary.name, NEURON_HASH).replace(CACHE / NEURON)


def export_mesh(name, vertices, faces):
    if vertices.ndim != 2 or faces.ndim != 2 or vertices.shape[1] != 3 or faces.shape[1] != 3:
        raise ValueError(f"Invalid surface arrays for {name}")
    if not np.isfinite(vertices).all() or faces.min() < 0 or faces.max() >= len(vertices):
        raise ValueError(f"Invalid vertex or index in {name}")
    center = (vertices.min(axis=0) + vertices.max(axis=0)) / 2
    (vertices - center).astype("<f4").tofile(CACHE / f"{name}.positions")
    faces.astype("<u4").tofile(CACHE / f"{name}.indices")
    print(name, f"{len(faces):,} source triangles", "extent in µm", np.ptp(vertices, axis=0).round(2).tolist())


def cardiac_mesh():
    voxels, _ = nrrd.read(verify(HEART, HEART_HASH), index_order="F")
    if voxels.shape != (1024, 1024, 252):
        raise ValueError("Unexpected heart volume shape")
    crop = ndimage.find_objects(voxels, max_label=HEART_LABEL)[HEART_LABEL - 1]
    if crop is None or any(axis.start <= 0 or axis.stop >= length for axis, length in zip(crop, voxels.shape)):
        raise ValueError("Cardiac label missing or touches volume boundary")
    mask = voxels[crop] == HEART_LABEL
    if int(mask.sum()) != 4487250:
        raise ValueError("Unexpected heart label voxel count")
    vertices, faces, _, _ = marching_cubes(np.pad(mask, 1), level=0.5, spacing=HEART_SPACING_UM, allow_degenerate=False)
    a, b, c = vertices[faces].transpose(1, 0, 2)
    if np.einsum("ni,ni->", a, np.cross(b, c)) < 0:
        faces = faces[:, [0, 2, 1]]
    export_mesh("cardiomyocyte", vertices, faces)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true", help="Acquire the two licensed samples if they are absent")
    CACHE.mkdir(parents=True, exist_ok=True)
    if parser.parse_args().fetch:
        fetch()
    with np.load(verify(NEURON, NEURON_HASH), allow_pickle=False) as neuron:
        export_mesh("pyramidal-neuron", neuron["vertices"] / 1000, neuron["faces"])
    cardiac_mesh()
