"""Build the same store-ready ZIP on every platform using the standard library."""

import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
EXTENSION = ROOT / "extension"


def main():
    manifest = json.loads((EXTENSION / "manifest.json").read_text(encoding="utf-8"))
    worker = manifest["background"]["service_worker"]
    files = {
        "LICENSE": ROOT / "LICENSE",
        "manifest.json": EXTENSION / "manifest.json",
        "popup.html": EXTENSION / "popup.html",
        "popup.css": EXTENSION / "popup.css",
        "popup.js": EXTENSION / "popup.js",
        "copy-tabs.js": EXTENSION / "copy-tabs.js",
        worker: EXTENSION / worker,
        **{name: EXTENSION / name for name in manifest["icons"].values()},
    }
    contents = {name: path.read_bytes() for name, path in files.items()}

    output = ROOT / "dist" / f"cargotab-{manifest['version']}.zip"
    output.parent.mkdir(exist_ok=True)
    with ZipFile(output, "w") as archive:
        for name, data in sorted(contents.items()):
            entry = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data)

    print(output.relative_to(ROOT))


if __name__ == "__main__":
    main()
