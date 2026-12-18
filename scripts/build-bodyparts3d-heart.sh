#!/usr/bin/env bash
set -euo pipefail

ARCHIVE="${1:-.cache/anatomy-sources/partof_BP3D_4.0_obj_99.zip}"
OUTPUT="${2:-public/assets/anatomy/bodyparts3d-heart.glb}"
ELEMENTS_FILE="${3:-.cache/anatomy-sources/partof_element_parts.txt}"

if [[ ! -f "$ARCHIVE" || ! -f "$ELEMENTS_FILE" ]]; then
  echo "Missing BodyParts3D source archive or element index." >&2
  echo "See docs/assets/PIPELINE.md for verified source URLs." >&2
  exit 1
fi

work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT

awk -F $'\t' '$1 == "FMA7088" { print $3 }' "$ELEMENTS_FILE" | sort -u > "$work_dir/elements.txt"
while IFS= read -r element; do
  unzip -j -q "$ARCHIVE" "*/${element}.obj" -d "$work_dir/objs"
done < "$work_dir/elements.txt"

mkdir -p "$(dirname "$OUTPUT")"
node scripts/convert-objs-to-glb.mjs "$work_dir/objs" "$OUTPUT"

