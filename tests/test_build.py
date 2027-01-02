import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import unittest

ROOT=Path(__file__).resolve().parents[1]


class BuildTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.run([sys.executable,"build.py"],cwd=ROOT,check=True)

    def test_all_28_compiled_question_payloads_match_the_pre_refactor_baseline(self):
        fixture=json.loads((ROOT/'tests/fixtures/bank-invariants.json').read_text(encoding='utf-8'))
        self.assertEqual(len(fixture),28)
        for name,expected in fixture.items():
            html=(ROOT/'dist/tests'/name).read_text(encoding='utf-8')
            data=json.loads(re.search(r'<script type="application/json" id="test-data">(.*?)</script>',html,re.S)[1])
            actual=hashlib.sha256(json.dumps(data,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
            self.assertEqual(actual,expected,name)

    def test_build_removes_stale_files_and_resolves_all_page_entry_assets(self):
        (ROOT/'dist/stale.js').write_text('obsolete')
        subprocess.run([sys.executable,'build.py'],cwd=ROOT,check=True)
        self.assertFalse((ROOT/'dist/stale.js').exists())
        for html in (ROOT/'dist').rglob('*.html'):
            for target in re.findall(r'(?:src|href)="([^"]*assets/app/[^"]+)"',html.read_text(encoding='utf-8')):
                self.assertTrue((html.parent/target).resolve().is_file(),str(html)+': '+target)


if __name__=='__main__':unittest.main()
