"""Publish native JS modules under one content-addressed directory."""
import hashlib
from pathlib import Path
import shutil


def publish_assets(root, output):
    files = sorted(p for p in (root / "frontend").rglob("*") if p.suffix in (".js", ".css"))
    digest = hashlib.sha256()
    for path in files:
        digest.update(path.relative_to(root / "frontend").as_posix().encode())
        digest.update(path.read_bytes())
    version = digest.hexdigest()[:16]
    shutil.copytree(root / "assets", output / "assets", dirs_exist_ok=True)
    for path in files:
        target = output / "assets/app" / version / path.relative_to(root / "frontend")
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)
    return version


def page_assets(page, prefix, version):
    base = f"{prefix}assets/app/{version}"
    styles = "\n".join(f'<link rel="stylesheet" href="{base}/styles/{name}.css">'
                       for name in ("tokens", page, "notebooks"))
    script = f'<script type="module" data-entry="{page}" src="{base}/entries/{page}.js"></script>'
    return styles, script
