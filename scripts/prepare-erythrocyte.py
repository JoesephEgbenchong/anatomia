"""Extract the published experimental volume and reconstruct the discocyte surface."""

import hashlib
from pathlib import Path

import numpy as np
import tifffile
from skimage.measure import marching_cubes

CACHE = Path('.cache/anatomy-sources/cells')
VOLUME = CACHE / 'shapr-erythrocyte.tiff'
MEMBER = 'dataset_for_3D_reconstruction/obj/0.00_discocyte000136.tif'
SHA256 = 'c544e0c0a181c71c8941f7285c0700ccca968cfeea0b7699ab8a648062df9450'
URL = 'https://zenodo.org/records/7031924/files/Datasets_for_3D_reconstruction.zip?download=1'

CACHE.mkdir(parents=True, exist_ok=True)
if VOLUME.exists():
    data = VOLUME.read_bytes()
else:
    from remotezip import RemoteZip

    with RemoteZip(URL, support_suffix_range=False, timeout=60) as archive:
        data = archive.read(MEMBER)

if hashlib.sha256(data).hexdigest() != SHA256:
    raise ValueError(f'Unexpected SHA-256 for {MEMBER}')
VOLUME.write_bytes(data)

volume = tifffile.imread(VOLUME)
if volume.shape != (64, 64, 64) or volume.dtype != np.uint8:
    raise ValueError('Unexpected SHAPR object volume')
vertices, faces, _, _ = marching_cubes(volume, level=127.5, gradient_direction='ascent', allow_degenerate=False)
vertices -= (vertices.min(axis=0) + vertices.max(axis=0)) / 2
# Use a unit diameter. The markers are deliberately enlarged in the body viewer.
vertices /= np.ptp(vertices, axis=0).max()
vertices.astype('<f4').tofile(CACHE / 'erythrocyte.positions')
faces.astype('<u4').tofile(CACHE / 'erythrocyte.indices')
print(f'{MEMBER}: {len(vertices)} vertices, {len(faces)} triangles')
