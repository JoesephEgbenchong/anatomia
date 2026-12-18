"""Export an Anny adult atlas as two indexed glTF morph grids."""

import hashlib
import json
import struct
import sys
from importlib.metadata import version
from pathlib import Path

import anny
import numpy as np
import torch


OUT = Path("public/assets/anatomy")
CHECK = "--check" in sys.argv
REVISION = "8f35dc2df1c4062fd2fae86734f9705de50c0c2b"
WEIGHTS = (0.0, 0.5, 1.0)
AGE_YEARS = (18, 64, 90)
MUSCLE = 0.125
HEIGHT = 0.5


def save(name, content):
    dest = OUT / name
    if CHECK:
        if dest.read_bytes() != content:
            raise ValueError(f"{dest} differs from rebuild")
    else:
        dest.write_bytes(content)


def pack_gltf(faces, samples, sex):
    binary = bytearray()
    views = []
    accessors = []

    def attribute(values, target, component, dtype, kind):
        while len(binary) % 4:
            binary.append(0)
        values = values.astype(dtype)
        raw = values.tobytes()
        views.append({"buffer": 0, "byteOffset": len(binary), "byteLength": len(raw), "target": target})
        binary.extend(raw)
        accessors.append({
            "bufferView": len(views) - 1, "componentType": component, "count": len(values),
            "type": kind, "min": values.min(axis=0).reshape(-1).tolist(), "max": values.max(axis=0).reshape(-1).tolist(),
        })
        return len(accessors) - 1

    base = samples[0]
    primitive = {
        "attributes": {"POSITION": attribute(base, 34962, 5126, "<f4", "VEC3")},
        "indices": attribute(faces.reshape(-1), 34963, 5123, "<u2", "SCALAR"),
        "targets": [
            {"POSITION": attribute(sample - base, 34962, 5126, "<f4", "VEC3")}
            for sample in samples[1:]
        ],
    }
    doc = {
        "asset": {"version": "2.0", "generator": "Anatomia Anny 0.6.2 export",
                  "copyright": "NAVER Corp. (Anny, Apache-2.0); MakeHuman / MPFB2 assets (CC0-1.0)"},
        "scene": 0, "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0, "name": f"Anny_{sex}"}],
        "meshes": [{"primitives": [primitive], "weights": [0] * len(primitive["targets"])}],
        "buffers": [{"byteLength": len(binary)}],
        "bufferViews": views, "accessors": accessors,
    }
    json_chunk = json.dumps(doc, separators=(",", ":")).encode()
    json_chunk += b" " * (-len(json_chunk) % 4)
    binary.extend(b"\0" * (-len(binary) % 4))
    return (struct.pack("<4sII", b"glTF", 2, 28 + len(json_chunk) + len(binary))
            + struct.pack("<I4s", len(json_chunk), b"JSON") + json_chunk
            + struct.pack("<I4s", len(binary), b"BIN\0") + binary)


if __name__ == "__main__":
    if version("anny") != "0.6.2":
        raise ValueError("Anny 0.6.2 is required")
    torch.set_num_threads(2)
    package = Path(anny.__file__).parent
    calibration_file = package / "data/shape_calibration/boys.pth"
    calibration = torch.load(calibration_file, map_location="cpu", weights_only=True)["morphological_age_mapping"]
    ages = np.interp(AGE_YEARS, calibration["morphological_age_anchors"], calibration["anny_age_anchors"])
    model = anny.Anny(local_changes="none", facial_actions="none")
    faces = model.faces.cpu().numpy()
    models = {}
    with torch.inference_mode():
        for sex, marker in (("male", 0.0), ("female", 1.0)):
            # Only adult coordinates in Anny's last age-blend interval are exported.
            params = [(a, w) for a in (ages[0], ages[-1]) for w in WEIGHTS]
            config = {
                "gender": torch.full((len(params),), marker, dtype=model.dtype),
                "age": torch.tensor([a for a, _ in params], dtype=model.dtype),
                "weight": torch.tensor([w for _, w in params], dtype=model.dtype),
                "height": torch.full((len(params),), HEIGHT, dtype=model.dtype),
                "muscle": torch.full((len(params),), MUSCLE, dtype=model.dtype),
            }
            frames = model(phenotype_kwargs=config)["rest_vertices"].cpu().numpy()
            if not np.isfinite(frames).all() or frames.shape[1] > 65536:
                raise ValueError(f"Unexpected {sex} morphology")
            frames = np.asarray(frames, dtype="<f4")
            # Verify the exported grid on a point that was not used as a blend anchor.
            direct = model(phenotype_kwargs={"gender": marker, "age": float(np.mean(ages[[0, -1]])),
                                             "weight": 0.75, "height": HEIGHT, "muscle": MUSCLE})["rest_vertices"][0].cpu().numpy()
            interpolated = (frames[1] + frames[2] + frames[4] + frames[5]) * 0.25
            maximum_error = np.max(np.abs(direct - interpolated))
            if maximum_error > 2e-6:
                raise ValueError(f"Anny sample needs a finer interpolation grid: {maximum_error}")
            bytes_ = pack_gltf(faces, frames, sex)
            file = f"anny-adult-{sex}.glb"
            save(file, bytes_)
            models[sex] = {"file": file, "bytes": len(bytes_), "sha256": hashlib.sha256(bytes_).hexdigest(),
                           "vertices": frames.shape[1], "triangles": len(faces)}
            print(f"{file}: {len(bytes_)} bytes; interpolated control error {maximum_error:.3g} m")

    manifest = {
        "source": {"name": "Human Mesh Modeling for Anny Body", "version": version("anny"), "revision": REVISION,
                   "url": "https://github.com/naver/anny/tree/v0.6.2", "paper": "https://arxiv.org/abs/2511.03589",
                   "license": "Apache-2.0", "baseAssetsLicense": "CC0-1.0",
                   "calibrationSha256": hashlib.sha256(calibration_file.read_bytes()).hexdigest()},
        "generator": {"torch": torch.__version__, "topology": "anny", "localChanges": "none", "facialActions": "none",
                      "fixedParameters": {"height": HEIGHT, "muscle": MUSCLE}},
        "ageMapping": [{"years": a, "parameter": f} for a, f in zip(AGE_YEARS, ages)],
        "frameOrder": [f"{age}-{weight}" for age in ("younger", "older") for weight in WEIGHTS],
        "densityKgM3": 980,
        "coordinates": {"unit": "m", "up": "+Z", "anterior": "-Y"},
        "models": models,
    }
    save("anny-adult.manifest.json", (json.dumps(manifest, indent=2) + "\n").encode())
