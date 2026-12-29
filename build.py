"""Build static pages from bank/, frontend/ and assets/. No PDF tools are needed."""
from html import escape
import json
from pathlib import Path
import re
import shutil
from buildlib.assets import page_assets, publish_assets
from buildlib.bank import load_test

ROOT = Path(__file__).resolve().parent


def build(root=ROOT):
    output = root / "dist"
    if output.exists():
        shutil.rmtree(output)
    output.mkdir()
    version = publish_assets(root, output)
    exam = (root / "frontend/exam.html").read_text(encoding="utf-8")
    catalog_template = (root / "frontend/catalog.html").read_text(encoding="utf-8")
    reading_headings = json.loads((root / "bank/reading-headings.json").read_text(encoding="utf-8"))
    compatibility = json.loads((root / "bank/compatibility.json").read_text(encoding="utf-8"))
    compatibility["reading_text_moves"] = json.loads(
        (root / "bank/reading-highlight-map.json").read_text(encoding="utf-8")
    )
    exam_styles, exam_script = page_assets("exam", "../../", version)
    catalog_styles, catalog_script = page_assets("catalog", "../", version)

    def write_catalog(path, title, intro, cards, back="", vocabulary_button=""):
        path.parent.mkdir(parents=True, exist_ok=True)
        html = (catalog_template.replace("__TITLE__", escape(title)).replace("__INTRO__", escape(intro))
                .replace("__BACK__", back).replace("__CARDS__", "\n".join(cards))
                .replace("__VOCAB_BUTTON__", vocabulary_button)
                .replace("__APP_STYLES__", catalog_styles).replace("__APP_SCRIPT__", catalog_script))
        path.write_text(html, encoding="utf-8")

    books = []
    available_books = []
    for book in sorted((root / "bank").iterdir()):
        if not book.is_dir():
            continue
        if book.name == "demo-gt":
            title = "Original demo"
        elif match := re.fullmatch(r"cambridge-(\d+)-gt", book.name):
            title = f"Cambridge IELTS {match[1]}"
        else:
            continue
        book_url = f"books/{book.name}.html"
        cards = []
        for source in sorted(book.glob("test-*.json")):
            test_number = int(source.stem.removeprefix("test-"))
            test = load_test(root, source, book.name, reading_headings, compatibility)
            questions = [q for group in test["groups"] for q in group["questions"]]
            question_count = len(questions)
            key = f"{book.name}-{source.stem}-v2"
            test["storageKey"] = key
            vocabulary_key = f"{book.name}/{source.stem}"
            test["vocabularyKey"] = vocabulary_key
            path = f"tests/{book.name}/{source.stem}.html"
            target = output / path
            target.parent.mkdir(parents=True, exist_ok=True)
            data = json.dumps(test, ensure_ascii=False).replace("<", "\\u003c")
            target.write_text(exam.replace("__PAGE_TITLE__", f"G Study Room · {title} · Test {test_number}")
                              .replace("__BOOK_LABEL__", f"{title} · General Training")
                              .replace("__TEST_LABEL__", f"Test {test_number} Practice")
                              .replace("__BOOK_URL__", "../../" + book_url)
                              .replace("__APP_STYLES__", exam_styles).replace("__APP_SCRIPT__", exam_script)
                              .replace("__EXAM_DATA__", data), encoding="utf-8")
            links = "".join(
                f'<a href="../{escape(path)}?mode={mode}">{mode.title()}'
                f'<span class="status" data-module="{mode}" lang="zh">未练习</span></a>'
                for mode in ("reading", "writing")
            )
            cards.append(f'<article class="test" data-storage-key="{escape(key)}" data-vocabulary-key="{escape(vocabulary_key)}" data-reading-total="{question_count}">'
                         f'<div class="test-head"><h2>Test {test_number}</h2>'
                         '<span class="progress" data-total lang="zh">未练习</span></div>'
                         f'<p class="description">{question_count} reading questions · 2 writing tasks</p>'
                         f'<div class="modules">{links}</div></article>')
        if cards:
            if book.name.startswith("cambridge-"):
                available_books.append(int(book.name.split("-")[1]))
            write_catalog(output / book_url, title, "Choose a test and a module.", cards,
                    '<a class="back" href="../#library">‹ All books</a>',
                    '<button type="button" class="vocab-button vocab-catalog-button" id="book-vocabulary">Book vocabulary</button>')
            books.append(f'<a class="test book-link" href="{escape(book_url)}"><h2>{title}</h2>'
                         f'<p class="description">{len(cards)} tests · Reading &amp; Writing</p>'
                         '<span class="open-book">View tests →</span></a>')
    assert books, "No tests found in bank/"
    home = (root / "frontend/home.html").read_text(encoding="utf-8")
    styles, script = page_assets("home", "", version)
    (output / "index.html").write_text(home.replace("__BOOK_DATA__", json.dumps(available_books)).replace("__APP_STYLES__", styles).replace("__APP_SCRIPT__", script), encoding="utf-8")
    return output


if __name__ == "__main__":
    build()
