"""Build offline Chrome and Edge packages from the same extension source."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

project = Path(__file__).resolve().parents[1]
root = project / "extension"
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
version = manifest["version"]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--browser", choices=["edge", "chrome", "all"], default="all")
args = parser.parse_args()
if manifest["manifest_version"] != 3 or "update_url" in manifest:
    raise ValueError("Expected a standalone Manifest V3 extension")
for item in json.loads((root / "models/sources.json").read_text(encoding="utf-8")):
    model = root / "models" / item["file"]
    if sha256(model.read_bytes()).hexdigest() != item["sha256"]:
        raise ValueError(f"Incorrect model file: {model.name}")

wasm = root / "vendor/bergamot-translator.wasm"
if sha256(wasm.read_bytes()).hexdigest() != "a3a89d9ad0a4ed8f27bf3e403701b23f5709816f6376438503f2fa5b0182c2dc":
    raise ValueError("Incorrect WASM runtime")

# Only ship extension resources. Browser-generated files and local exports
# must never be picked up by a release build.
patterns = ("*.js", "*.css", "*.html", "*.svg", "manifest.json", "README.txt", "NOTICE.txt",
            "icons/*.png", "models/*.bin", "models/sources.json", "data/*.json.gz",
            "data/*.txt", "vendor/*.js", "vendor/*.wasm", "vendor/MPL-2.0.txt")
files = sorted(path for pattern in patterns for path in root.glob(pattern)
               if path.is_file() and not path.name.startswith("."))


def package(browser):
    target = project / f"PageGloss-{browser.title()}-{version}.zip"
    other = "chrome" if browser == "edge" else "edge"
    with ZipFile(target, "w") as archive:
        for path in files:
            name = path.relative_to(root).as_posix()
            data = path.read_bytes()
            if name == "README.txt":
                lines = data.decode("utf-8").splitlines(keepends=True)
                data = "".join(line for line in lines if f"{other}://extensions/" not in line).encode()
                if f"{browser}://extensions/".encode() not in data:
                    raise ValueError(f"Missing {browser} installation instructions")
            # Fixed timestamps and permissions make rebuilds reproducible.
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=6)
    with ZipFile(target) as archive:
        if json.loads(archive.read("manifest.json")) != manifest or archive.testzip() is not None:
            raise ValueError("Corrupt package")
    print(target.name, target.stat().st_size, "bytes", sha256(target.read_bytes()).hexdigest())


for browser in ("edge", "chrome") if args.browser == "all" else (args.browser,):
    package(browser)
