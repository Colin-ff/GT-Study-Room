"""Apply source-checked reading edits before serialising an imported test."""
import json
from pathlib import Path


REPAIRS = json.loads(
    (Path(__file__).resolve().parents[1] / "bank/reading-repairs.json").read_text(encoding="utf-8")
)


def _replace(container, key, before, after, details=()):
    text = container[key]
    if before not in text or (before in after and after in text):
        return
    if text.count(before) != 1:
        raise ValueError(f"Ambiguous reading correction: {before!r}")
    start = text.index(before)
    for detail in details:
        if detail["start"] >= start + len(before):
            detail["start"] += len(after) - len(before)
    container[key] = text.replace(before, after, 1)


def _join(rows, left, right):
    # OCR blank lines and page breaks are useful paragraph hints. Override one
    # only when BOTH sides agree with the reviewed boundary in this passage.
    for index in range(len(rows) - 1):
        if rows[index].endswith(left) and rows[index + 1].startswith(right):
            rows[index:index + 2] = [rows[index] + " " + rows[index + 1]]
            return


def repair_reading(data, book, number):
    rules = REPAIRS.get(f"cambridge-{book}-gt/test-{number}", {})
    for location, before, after in rules.get("replace", []):
        section, *path = location.split(".")
        index = int(section[1:])
        if section.startswith("p"):
            passage = data["passages"][index]
            blocks = passage["blocks"]
            block = int(path[0])
            if block < len(blocks):
                details = passage.get("details", {}).get(str(block), ())
                _replace(blocks, block, before, after, details)
        else:
            # The original image fallback can lack the transcribed worksheet.
            node = data["groups"][index]
            keys = [int(k) if k.isdigit() else k for k in path]
            try:
                for key in keys[:-1]:
                    node = node[key]
                _replace(node, keys[-1], before, after)
            except (KeyError, IndexError):
                continue
    for index, left, right in rules.get("join", []):
        _join(data["passages"][index]["blocks"], left, right)
    for index, left, right in rules.get("worksheet", []):
        _join(data["groups"][index].get("worksheet", []), left, right)
    for index, block, starts in rules.get("details", []):
        passage = data["passages"][index]
        if block >= len(passage["blocks"]):
            continue
        text = passage["blocks"][block]
        if not all(text.count(marker) == 1 for marker in starts):
            continue
        positions = [text.index(marker) for marker in starts]
        if positions != sorted(positions):
            raise ValueError(f"Unexpected reading order in {book}/{number}/{index}")
        passage.setdefault("details", {})[str(block)] = [
            {"start": pos, "label": ""} for pos in positions
        ]
    return data
