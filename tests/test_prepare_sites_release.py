"""Release source-integrity checks; these use disposable local Git repositories."""
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("release", Path(__file__).parents[1] / "scripts/prepare_sites_release.py")
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)


class ReleaseTests(unittest.TestCase):
    def git(self, root, *args):
        return subprocess.check_output(["git", "-C", str(root), *args], stderr=subprocess.PIPE).decode().strip()

    def write_fixture(self, path, text):
        # Write committed fixture bytes explicitly so Windows newline
        # translation cannot change the blob that source_tree verifies.
        path.write_bytes(text.encode("utf-8"))

    def init_repo(self, root, remote):
        root.mkdir()
        self.git(root, "init", "-q")
        self.git(root, "config", "user.name", "Release test")
        self.git(root, "config", "user.email", "release-test@example.invalid")
        self.git(root, "remote", "add", "origin", remote)

    def commit(self, root):
        self.git(root, "add", "-A")
        self.git(root, "commit", "-qm", "fixture")
        return self.git(root, "rev-parse", "HEAD")

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        self.source, self.stage = root / "github", root / "sites"
        self.project = "release-test-project"
        self.init_repo(self.source, release.REPOSITORY + ".git")
        self.init_repo(self.stage, "https://git.chatgpt-team.site/test/" + self.project + ".git")
        manifest = json.dumps({"project_id": self.project, "static": {"directory": "dist"}})
        for repo in (self.source, self.stage):
            (repo / ".openai").mkdir()
            self.write_fixture(repo / ".openai/hosting.json", manifest)
            self.write_fixture(repo / ".gitignore", "dist/\n.openai/github-source.json\n")
        (self.source / "frontend").mkdir()
        self.write_fixture(self.source / "frontend/home.html", "<h1>Committed GitHub page</h1>")
        self.write_fixture(self.source / "build.py", "from pathlib import Path\nPath('dist').mkdir(exist_ok=True)\nPath('dist/index.html').write_text(Path('frontend/home.html').read_text())\n")
        self.write_fixture(self.stage / "old-root-template.html", "old mirror")
        self.sha = self.commit(self.source)
        self.commit(self.stage)

    def test_clean_release_replaces_old_layout_and_records_commit(self):
        record = release.prepare(self.source, self.stage, self.sha)
        self.assertFalse((self.stage / "old-root-template.html").exists())
        self.assertEqual((self.stage / "dist/index.html").read_text(), "<h1>Committed GitHub page</h1>")
        self.assertEqual(record["commit"], self.sha)
        self.assertEqual(release.verify(self.source, self.stage, self.sha), record)

    def test_uncommitted_source_is_rejected_before_stage_is_changed(self):
        (self.source / "frontend/home.html").write_text("uncommitted")
        with self.assertRaisesRegex(ValueError, "uncommitted"):
            release.prepare(self.source, self.stage, self.sha)
        self.assertTrue((self.stage / "old-root-template.html").exists())

    def test_wrong_commit_and_hidden_source_modifications_are_rejected(self):
        with self.assertRaisesRegex(ValueError, "HEAD"):
            release.prepare(self.source, self.stage, "0" * 40)
        self.git(self.source, "update-index", "--assume-unchanged", "frontend/home.html")
        (self.source / "frontend/home.html").write_text("hidden modification")
        with self.assertRaisesRegex(ValueError, "blob"):
            release.prepare(self.source, self.stage, self.sha)
        self.assertTrue((self.stage / "old-root-template.html").exists())

    def test_staging_code_edits_and_extra_files_are_rejected(self):
        release.prepare(self.source, self.stage, self.sha)
        (self.stage / "frontend/home.html").write_text("direct Sites edit")
        with self.assertRaisesRegex(ValueError, "differs from GitHub"):
            release.verify(self.source, self.stage, self.sha)
        (self.stage / "frontend/home.html").write_text((self.source / "frontend/home.html").read_text())
        (self.stage / "unexpected.js").write_text("extra code")
        with self.assertRaisesRegex(ValueError, "unexpected"):
            release.verify(self.source, self.stage, self.sha)

    def test_other_site_and_wrong_release_metadata_are_rejected(self):
        manifest = self.stage / ".openai/hosting.json"
        manifest.write_text(json.dumps({"project_id": "another-site"}))
        with self.assertRaisesRegex(ValueError, "different project"):
            release.prepare(self.source, self.stage, self.sha)
        self.git(self.stage, "checkout", "--", ".openai/hosting.json")
        release.prepare(self.source, self.stage, self.sha)
        (self.stage / "dist/release.json").write_text("{}")
        with self.assertRaisesRegex(ValueError, "metadata"):
            release.verify(self.source, self.stage, self.sha)


if __name__ == "__main__":
    unittest.main()
