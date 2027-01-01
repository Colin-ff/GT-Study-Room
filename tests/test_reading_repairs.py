"""Source-scoped OCR repairs and independent answer invariants."""
import copy
import hashlib
import json
from pathlib import Path
import unittest

from importers.reading_repairs import repair_reading


ROOT = Path(__file__).resolve().parents[1]


def strings(value):
    if isinstance(value, dict):
        for key, child in value.items():
            if key not in {"answer", "accepted", "sourceImage"}:
                yield from strings(child)
    elif isinstance(value, list):
        for child in value:
            yield from strings(child)
    elif isinstance(value, str):
        yield value


class ReadingRepairsTests(unittest.TestCase):
    def test_harvey_reimport_requires_both_sides_and_keeps_headings(self):
        first = "Heavy-duty locks and keys are provided to all"
        second = "of our customers and included in the prices listed."
        data = {
            "passages": [{"blocks": [first, second, "Household storage", first, "Business storage"]}]
            + [{"blocks": []} for _ in range(4)],
            "groups": [{"questions": [{}, {"text": "Itis possible to arrange to share a storage unit."}]}, {}],
        }
        repair_reading(data, 15, 2)
        self.assertEqual(data["passages"][0]["blocks"],
                         [first + " " + second, "Household storage", first, "Business storage"])
        self.assertEqual(data["groups"][0]["questions"][1]["text"],
                         "It is possible to arrange to share a storage unit.")
        self.assertEqual(data, repair_reading(copy.deepcopy(data), 15, 2))

    def test_other_contexts_are_not_rewritten(self):
        data = {
            "passages": [{"blocks": ["if something happens", "it’something"]}, {}, {"blocks": []}],
            "groups": [{}, {"questions": []}],
        }
        original = copy.deepcopy(data)
        self.assertEqual(repair_reading(data, 15, 1), original)
        data["passages"][0]["blocks"][0] = "it’something happens"
        self.assertEqual(repair_reading(data, 15, 1), original)

    def test_all_packs_are_stable_and_keep_original_answers(self):
        coverage = json.loads((ROOT / "audit/reading-text/coverage.json").read_bytes())
        self.assertEqual(len(coverage), 28)
        for book in range(14, 21):
            for number in range(1, 5):
                pack = f"cambridge-{book}-gt/test-{number}"
                with self.subTest(pack=pack):
                    data = json.loads((ROOT / "bank" / (pack + ".json")).read_bytes())
                    self.assertEqual(repair_reading(copy.deepcopy(data), book, number), data)
                    keys = [[q["id"], q["answer"], q.get("accepted")]
                            for g in data["groups"] for q in g["questions"]]
                    self.assertEqual([q[0] for q in keys], list(range(1, 41)))
                    digest = hashlib.sha256(json.dumps(keys, ensure_ascii=False, sort_keys=True).encode())
                    self.assertEqual(digest.hexdigest(), coverage[pack]["originalAnswerSha256"])
                    for passage in data["passages"]:
                        for block in passage["blocks"]:
                            self.assertNotRegex(block, r"^[a-z]")
                        for key, entries in passage.get("details", {}).items():
                            block = passage["blocks"][int(key)]
                            for entry in entries:
                                self.assertLess(entry["start"], len(block))
                                self.assertEqual(block[entry["start"] - 1], " ")
                                self.assertTrue(block.startswith(entry["label"], entry["start"]))
                    for text in strings([data["passages"], data["groups"]]):
                        self.assertNotRegex(text, r"\S {2,}\S|\u00ad|\ufffd|[a-z] [’']s\b")
                        self.assertNotRegex(text, r"\b(?:Itis|Oncertain|Howcan|Aselection|anevent|aclaim)\b")
                        self.assertNotRegex(text, r"it’s(?:omething|trangers|elf-employed)\b")
                        # Preserve suspended compounds like "long- and short-term".
                        self.assertNotRegex(text, r"\w- (?!and |or |to )[a-z]|\w +-[a-z]")
