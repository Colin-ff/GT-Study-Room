"""Prepare/verify a Sites deployment mirror from an exact committed GitHub tree."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

REPOSITORY = "https://github.com/Colin-ff/GT-Study-Room"
PROTECTED = {".git", "node_modules", ".sites-runtime"}
GENERATED = {".openai/github-source.json", "dist"}


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args], stderr=subprocess.PIPE)


def blob_sha(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()


def source_tree(source, commit):
    if not re.fullmatch(r"[0-9a-f]{40}", commit):
        raise ValueError("Use the full 40-character accepted GitHub commit SHA")
    remote = git(source, "remote", "get-url", "origin").decode().strip().removesuffix(".git")
    if remote not in (REPOSITORY, "git@github.com:Colin-ff/GT-Study-Room"):
        raise ValueError("Source origin must be the canonical GitHub repository")
    if git(source, "rev-parse", "HEAD").decode().strip() != commit:
        raise ValueError("Source HEAD does not match the selected GitHub commit")
    if git(source, "status", "--porcelain", "--untracked-files=normal").strip():
        raise ValueError("Source has uncommitted changes; commit/push to GitHub first")
    entries = []
    for record in git(source, "ls-tree", "-rz", "--full-tree", commit).split(b"\0"):
        if not record:
            continue
        header, name = record.split(b"\t", 1)
        mode, kind, sha = header.decode().split()
        path = name.decode()
        parts = Path(path).parts
        if kind != "blob" or mode not in ("100644", "100755"):
            raise ValueError("Unsupported source entry: " + path)
        if not parts or Path(path).is_absolute() or ".." in parts or parts[0] in PROTECTED:
            raise ValueError("Invalid source path: " + path)
        if parts[0] == "dist" or path == ".openai/github-source.json":
            raise ValueError("Generated release files must not be tracked: " + path)
        file = source / path
        if file.is_symlink() or not file.is_file() or blob_sha(file.read_bytes()) != sha:
            raise ValueError("Source bytes do not match committed GitHub blob: " + path)
        entries.append((path, mode, sha))
    manifest = json.loads((source / ".openai/hosting.json").read_text())
    if manifest.get("static", {}).get("directory") != "dist" or not manifest.get("project_id"):
        raise ValueError("Expected an existing static Sites project with output dist/")
    return entries, manifest, git(source, "rev-parse", commit + "^{tree}").decode().strip()


def stage_guard(source, stage, project_id):
    if source == stage or source in stage.parents or stage in source.parents:
        raise ValueError("Use separate GitHub and Sites checkouts")
    if not (stage / ".git").is_dir():
        raise ValueError("Open the existing Sites checkout with its source helper first")
    manifest_path = stage / ".openai/hosting.json"
    if not manifest_path.is_file() or json.loads(manifest_path.read_text()).get("project_id") != project_id:
        raise ValueError("Sites staging checkout has a different project ID")
    remote = git(stage, "remote", "get-url", "origin").decode().strip()
    if not remote.startswith("https://git.chatgpt-team.site/") or not remote.endswith("/" + project_id + ".git"):
        raise ValueError("Stage origin is not this Site's deployment repository")


def files_in_stage(stage):
    for root, dirs, files in os.walk(stage):
        if Path(root) == stage:
            dirs[:] = [d for d in dirs if d not in PROTECTED | {"dist"}]
        for name in files:
            path = (Path(root) / name).relative_to(stage).as_posix()
            if path != ".openai/github-source.json":
                yield path


def verify(source, stage, commit):
    entries, manifest, tree = source_tree(source, commit)
    stage_guard(source, stage, manifest["project_id"])
    expected = {path for path, _, _ in entries}
    if set(files_in_stage(stage)) != expected:
        raise ValueError("Sites mirror has missing or unexpected source files; prepare it again")
    for path, mode, sha in entries:
        file = stage / path
        if file.is_symlink() or not file.is_file() or blob_sha(file.read_bytes()) != sha:
            raise ValueError("Sites mirror differs from GitHub: " + path)
        if os.name != "nt" and bool(file.stat().st_mode & 0o111) != (mode == "100755"):
            raise ValueError("Sites mirror has a different executable mode: " + path)
    record = json.loads((stage / ".openai/github-source.json").read_text())
    if record.get("repository") != REPOSITORY or record.get("commit") != commit or record.get("tree") != tree:
        raise ValueError("Release provenance does not match the selected GitHub commit")
    if json.loads((stage / "dist/release.json").read_text()) != record:
        raise ValueError("Published release metadata does not match the source provenance")
    if not (stage / "dist/index.html").is_file():
        raise ValueError("Missing built homepage")
    return record


def prepare(source, stage, commit):
    entries, manifest, tree = source_tree(source, commit)
    stage_guard(source, stage, manifest["project_id"])
    if git(stage, "status", "--porcelain", "--untracked-files=normal").strip():
        raise ValueError("Sites checkout has pending changes; inspect them before replacing the mirror")
    # Validation above completes before any existing staging file is replaced.
    for child in stage.iterdir():
        if child.name in PROTECTED:
            continue
        if child.is_dir() and not child.is_symlink():
            shutil.rmtree(child)
        else:
            child.unlink()
    for path, mode, _ in entries:
        target = stage / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source / path, target)
        target.chmod(0o755 if mode == "100755" else 0o644)
    record = {"schema": 1, "repository": REPOSITORY, "commit": commit, "tree": tree,
              "source_file_count": len(entries), "prepared_at": datetime.now(timezone.utc).isoformat()}
    (stage / ".openai/github-source.json").write_text(json.dumps(record, indent=2) + "\n")
    subprocess.run([sys.executable, "-B", "build.py"], cwd=stage, check=True)
    (stage / "dist/release.json").write_text(json.dumps(record, indent=2) + "\n")
    return verify(source, stage, commit)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["prepare", "verify"])
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--stage", type=Path, required=True)
    parser.add_argument("--commit", required=True)
    args = parser.parse_args()
    try:
        operation = prepare if args.action == "prepare" else verify
        record = operation(args.source.resolve(), args.stage.resolve(), args.commit)
        print(json.dumps({"result": "verified", **record}))
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, "Release stopped: " + str(error) + "\n")


if __name__ == "__main__":
    main()
