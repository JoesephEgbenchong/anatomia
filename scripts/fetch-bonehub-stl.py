"""Cache the pinned CC BY 4.0 Visible Human surface meshes and verify SHA-256."""

import hashlib
import json
import re
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


REVISION = "9cdfccfc74a42ea657c2adf055513e6371239f49"
REPOSITORY = "https://huggingface.co/datasets/BoneHub/visible-human-3d-models"
SOURCE = "visible_human_3d_models/CT/Mesh"
CACHE = Path(".cache/anatomy-sources/bonehub") / REVISION
COUNTS = {"01_Male": 142, "02_Female": 143}
ENTRY = re.compile(r"(01_Male|02_Female)/[A-Z_]+/[A-Z0-9_]+\.stl")


def read_index():
    url = f"https://huggingface.co/api/datasets/BoneHub/visible-human-3d-models/tree/{REVISION}/{SOURCE}?recursive=true"
    with urllib.request.urlopen(url, timeout=30) as response:
        rows = json.load(response)
    meshes = []
    counts = dict.fromkeys(COUNTS, 0)
    for row in rows:
        if not row["path"].endswith(".stl"):
            continue
        path = row["path"].removeprefix(SOURCE + "/")
        hit = ENTRY.fullmatch(path)
        digest = row["lfs"]["oid"]
        if not hit or not re.fullmatch(r"[a-f0-9]{64}", digest):
            raise ValueError(f"Unexpected source entry {path}")
        counts[hit[1]] += 1
        meshes.append({"path": path, "sha256": digest, "bytes": row["size"]})
    if counts != COUNTS or len({mesh["path"] for mesh in meshes}) != sum(COUNTS.values()):
        raise ValueError(f"Incomplete or ambiguous source index: {counts}")
    return sorted(meshes, key=lambda mesh: mesh["path"])


def fetch(mesh):
    dest = CACHE / mesh["path"]
    if dest.exists():
        with dest.open("rb") as stream:
            if hashlib.file_digest(stream, "sha256").hexdigest() == mesh["sha256"]:
                return
    dest.parent.mkdir(parents=True, exist_ok=True)
    temp = dest.with_suffix(".partial")
    url = f"{REPOSITORY}/resolve/{REVISION}/{SOURCE}/{mesh['path']}?download=true"
    for attempt in range(3):
        digest = hashlib.sha256()
        try:
            with urllib.request.urlopen(url, timeout=45) as response, temp.open("wb") as stream:
                while chunk := response.read(1024 * 1024):
                    stream.write(chunk)
                    digest.update(chunk)
            if temp.stat().st_size != mesh["bytes"] or digest.hexdigest() != mesh["sha256"]:
                raise ValueError(f"Hash or length mismatch for {mesh['path']}")
            temp.replace(dest)
            return
        except (OSError, ValueError):
            temp.unlink(missing_ok=True)
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


if __name__ == "__main__":
    index = read_index()
    with ThreadPoolExecutor(max_workers=10) as pool:
        for count, _ in enumerate(pool.map(fetch, index), 1):
            if count % 25 == 0 or count == len(index):
                print(f"{count}/{len(index)} validated STL files", flush=True)
    (CACHE / "source-index.json").write_text(json.dumps(index, indent=2) + "\n")
