"""Load, augment and validate data without writing back into the question bank."""
import json


def require(condition, context):
    if not condition:
        raise ValueError("Invalid question-bank data: " + str(context))

def label_legacy_passage(passage):
    labels = {}
    expected = "A"
    for index, block in enumerate(passage["blocks"]):
        if block.startswith(expected + " "):
            labels[str(index)] = expected
            expected = chr(ord(expected) + 1)
    require(len(labels) >= 2, passage['title'])
    return labels


def load_test(root, source, book_id, reading_headings, compatibility):
    test = json.loads(source.read_text(encoding="utf-8"))
    questions = [q for group in test["groups"] for q in group["questions"]]
    question_count = len(questions)
    require(question_count and (book_id == 'demo-gt' or question_count == 40), source)
    require([q['id'] for q in questions] == list(range(1, question_count + 1)), source)
    require(all((q['answer'] for q in questions)), source)
    require(test['passages'] and len(test['writing']) == 2, source)
    book_headings = reading_headings.get(book_id, {})
    for passage in test["passages"]:
        pages = passage.get("pages")
        headings = book_headings.get(str(pages[0]), {}) if pages else {}
        for index, heading in headings.items():
            block = passage["blocks"][int(index)]
            require(block == heading or block.startswith(heading + ' '), (source, heading))
        if headings:
            passage["headings"] = headings
        if pages and pages[0] in compatibility["labelled_pages"].get(book_id, ()):
            passage["labels"] = label_legacy_passage(passage)
        for index, letter in passage.get("labels", {}).items():
            require(passage['blocks'][int(index)].startswith(letter + ' '), (source, letter))

    pack_id = f"{book_id}/{source.stem}"
    review_source = root / compatibility["review_files"].get(pack_id, f"bank/reviews/{book_id}/{source.stem}.json")
    if review_source.exists():
        explanations = json.loads(review_source.read_text(encoding="utf-8"))
        require(set(explanations) == {str(q['id']) for q in questions}, source)
        for group in test["groups"]:
            blocks = test["passages"][group["passage"]]["blocks"]
            for question in group["questions"]:
                entry = explanations[str(question["id"])]
                require(entry.get('reason') and entry.get('contrast'), (review_source, question['id']))
                require(isinstance(entry.get('terms'), dict), (review_source, question['id']))
                evidence = []
                for block, first, *last in entry.pop("anchors"):
                    require(0 <= block < len(blocks), (review_source, question['id'], block))
                    text = blocks[block]
                    if first is None:
                        begin = 0
                        excerpt = text
                    else:
                        begin = text.index(first)
                        end = text.index(last[0], begin) + len(last[0])
                        excerpt = text[begin:end]
                        require(end >= begin + len(first) and text.count(excerpt) == 1, (source, question['id']))
                    evidence.append((block, begin, excerpt))
                entry["evidence"] = [[block, excerpt] for block, _, excerpt in sorted(evidence)]
                require(entry['evidence'], (review_source, question['id']))
        test["explanations"] = explanations
    if pack_id in compatibility["highlight_moves"]:
        test["highlightMoves"] = compatibility["highlight_moves"][pack_id]
    moves = compatibility.get("reading_text_moves", {}).get(pack_id)
    if moves:
        test["readingTextMoves"] = moves
    return test
