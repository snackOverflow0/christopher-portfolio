"""Writes src/ar/canonical-face.json from the geometry file inside face_landmarker.task.

The .task file is a zip. Its geometry_pipeline_metadata_landmarks.binarypb holds MediaPipe's
canonical face: 468 vertices (x, y, z in centimetres, plus u, v) and 898 triangles.
Usage: python3 scripts/extract-face-mesh.py
"""
import json
import struct
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def varint(data, i):
    result = shift = 0
    while True:
        byte = data[i]
        i += 1
        result |= (byte & 127) << shift
        shift += 7
        if byte < 128:
            return result, i


def fields(data):
    i, out = 0, []
    while i < len(data):
        key, i = varint(data, i)
        number, wire = key >> 3, key & 7
        if wire == 0:
            value, i = varint(data, i)
        elif wire == 2:
            size, i = varint(data, i)
            value = data[i:i + size]
            i += size
        elif wire == 5:
            value = struct.unpack("<f", data[i:i + 4])[0]
            i += 4
        else:
            raise ValueError(f"unexpected wire type {wire}")
        out.append((number, value))
    return out


with zipfile.ZipFile(ROOT / "public/models/face_landmarker.task") as task:
    raw = task.read("geometry_pipeline_metadata_landmarks.binarypb")

mesh = fields(fields(raw)[0][1])
vertices = [v for n, v in mesh if n == 3]
triangles = [v for n, v in mesh if n == 4]
assert len(vertices) == 468 * 5 and len(triangles) == 898 * 3

out = {
    "position": [round(v, 4) for i, v in enumerate(vertices) if i % 5 < 3],
    # v runs down in the source file. Textures here are painted on a canvas, where y also runs down.
    "uv": [round(v, 5) for i, v in enumerate(vertices) if i % 5 >= 3],
    "index": triangles,
}
(ROOT / "src/ar/canonical-face.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")
print("468 vertices, 898 triangles")
