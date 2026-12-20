"""Verify the local model files and build a Chrome-ready zip using only Python 3."""
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

project = Path(__file__).resolve().parents[1]
root = project / "extension"
version = json.loads((root / "manifest.json").read_text(encoding="utf-8"))["version"]
target = project / f"PageGloss-{version}.zip"
for item in json.loads((root / "models/sources.json").read_text(encoding="utf-8")):
    model = root / "models" / item["file"]
    if sha256(model.read_bytes()).hexdigest() != item["sha256"]:
        raise ValueError(f"Incorrect model file: {model.name}")

wasm = root / "vendor/bergamot-translator.wasm"
if sha256(wasm.read_bytes()).hexdigest() != "a3a89d9ad0a4ed8f27bf3e403701b23f5709816f6376438503f2fa5b0182c2dc":
    raise ValueError("Incorrect WASM runtime")
with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=6) as archive:
    for f in sorted(root.rglob("*")):
        relative = f.relative_to(root)
        if f.is_file() and not any(p.startswith(".") or p == "_metadata" for p in relative.parts):
            archive.write(f, relative.as_posix())
with ZipFile(target) as archive:
    if "manifest.json" not in archive.namelist() or archive.testzip() is not None:
        raise ValueError("Corrupt package")
print(target, target.stat().st_size, "bytes")
