import { element as makeElement } from "../../shared/html.js";
import { clean, wordKey, MAX_SELECTION_LENGTH } from "../../domain/notebook.js";
import { translationText } from "../../shared/translation.js";

export function createReadingNotebook(window, repository) {
  const { document, location } = window;
  const { read, add } = repository;
  const maxSelectionLength = MAX_SELECTION_LENGTH;
  const element = (...args) => makeElement(document, ...args);
  let refreshReading;
  function closeReading() {
    refreshReading = undefined;
    document.querySelector("#vocab-sidebar")?.remove();
  }

  function isOpen() {
    return Boolean(document.querySelector("#vocab-sidebar"));
  }

  function open({
    title,
    tests,
    passage,
    passageTitle,
    focusKey,
    focus = true,
    manual = false,
  }) {
    closeReading();
    const dialog = element("aside", "vocab-sidebar");
    dialog.id = "vocab-sidebar";
    dialog.setAttribute("aria-labelledby", "vocab-title");
    const bar = element("div", "vocab-dialog-bar");
    const heading = element(
      "h2",
      "",
      passage === undefined ? "Book vocabulary" : "Vocabulary",
    );
    const subtitle = element("p", "vocab-subtitle", title);
    heading.id = "vocab-title";
    const close = element("button", "vocab-button", "Close");
    close.type = "button";
    close.onclick = () => {
      closeReading();
      document.querySelector("#open-vocabulary, #book-vocabulary")?.focus();
    };
    bar.append(heading, close);
    const list = element("div", "vocab-list");
    const notice = element("p", "vocab-notice");
    notice.setAttribute("role", "status");
    dialog.append(bar, subtitle);
    let wordInput;
    if (passage !== undefined) {
      const form = element("form", "vocab-manual");
      form.hidden = !manual;
      wordInput = element("input", "vocab-search");
      wordInput.required = true;
      wordInput.maxLength = maxSelectionLength;
      wordInput.placeholder = "Word or phrase";
      wordInput.setAttribute("aria-label", "Word or phrase");
      const meaning = element("textarea", "vocab-search");
      meaning.placeholder = "Meaning or notes";
      meaning.setAttribute("aria-label", "Meaning or notes for new word");
      meaning.maxLength = 2000;
      const actions = element("div", "vocab-entry-actions");
      const save = element("button", "vocab-button", "Save");
      save.type = "submit";
      const addWord = element("button", "vocab-button", "Add word");
      addWord.type = "button";
      addWord.onclick = () => {
        form.hidden = false;
        wordInput.focus();
      };
      actions.append(save, addWord);
      const toggle = element("button", "vocab-button", "Add word");
      toggle.type = "button";
      toggle.onclick = addWord.onclick;
      dialog.append(toggle, form);
      form.append(wordInput, meaning, actions);
      form.onsubmit = (event) => {
        event.preventDefault();
        const text = clean(wordInput.value);
        if (!/[\p{L}\p{N}]/u.test(text)) {
          wordInput.focus();
          return;
        }
        try {
          const key = add(tests[0].key, passage, passageTitle || title, text);
          if (meaning.value.trim())
            repository.setNote(tests[0].key, passage, key, meaning.value);
          wordInput.value = meaning.value = "";
          render();
          notice.textContent = "Saved";
          wordInput.focus();
        } catch {
          notice.textContent = "Could not save this word. Please try again.";
        }
      };
    }
    let search;
    if (passage === undefined) {
      search = element("input", "vocab-search");
      search.type = "search";
      search.placeholder = "Search words, phrases or notes";
      search.setAttribute("aria-label", search.placeholder);
      dialog.append(search);
    }
    dialog.append(notice, list);

    function render() {
      list.replaceChildren();
      const query = wordKey(search?.value ?? "");
      let focusedNote;
      try {
        let total = 0;
        for (const test of tests) {
          const byPassage = new Map();
          const entries = read(test.key).filter(
            (item) =>
              (passage === undefined || passage === item.passage) &&
              wordKey(item.text + " " + item.note + " " + translationText(item.translation)).includes(query),
          );
          for (const entry of entries) {
            if (!byPassage.has(entry.passage)) byPassage.set(entry.passage, []);
            byPassage.get(entry.passage).push(entry);
          }
          for (const [index, words] of [...byPassage].sort(
            ([a], [b]) => a - b,
          )) {
            total += words.length;
            const group = element("section", "vocab-group");
            if (passage === undefined) {
              const groupBar = element("div", "vocab-group-bar");
              groupBar.append(
                element("h3", "", test.label + " · " + words[0].title),
              );
              const url = new URL(test.url, location.href);
              url.searchParams.set("passage", index);
              const link = element("a", "", "Open passage");
              link.href = url.href;
              groupBar.append(link);
              group.append(groupBar);
            }
            for (const entry of words) {
              const card = element("article", "vocab-row");
              const word = element("div", "vocab-word", entry.text);
              const label = element("div", "vocab-cell");
              const note = element("textarea", "");
              note.value = entry.note;
              note.rows = 1;
              note.setAttribute("aria-label", "Notes for " + entry.text);
              note.maxLength = 2000;
              note.placeholder = "Meaning or notes";
              const feedback = element("span", "vocab-feedback");
              feedback.setAttribute("role", "status");
              const remove = element(
                "button",
                "vocab-button vocab-delete",
                "×",
              );
              remove.type = "button";
              remove.setAttribute("aria-label", "Remove " + entry.text);
              const matches = (item) =>
                item.passage === entry.passage && item.key === entry.key;
              note.oninput = () => {
                try {
                  repository.setNote(
                    test.key,
                    entry.passage,
                    entry.key,
                    note.value,
                  );
                  feedback.textContent = "Saved";
                } catch {
                  feedback.textContent =
                    "Could not save this note. Reopen the notebook or try again.";
                }
              };
              remove.onclick = () => {
                try {
                  repository.remove(test.key, entry.passage, entry.key);
                  render();
                  (search || close).focus();
                } catch {
                  feedback.textContent = "Could not remove this entry.";
                }
              };
              label.append(note);
              label.append(feedback);
              card.append(word, label, remove);
              const definition = translationText(entry.translation);
              if (definition) {
                const translated = element("div", "vocab-translation", definition);
                translated.lang = "zh";
                card.append(translated);
              }
              group.append(card);
              if (entry.key === focusKey) focusedNote = note;
            }
            list.append(group);
          }
        }
        notice.textContent = total
          ? total + (total === 1 ? " entry" : " entries")
          : query
            ? "No matches."
            : passage === undefined
              ? "No words saved in this book yet."
              : "Select text in the passage or questions, or choose Add word to type your own.";
      } catch {
        notice.textContent =
          "This browser could not open the saved vocabulary.";
      }
      return focusedNote;
    }

    refreshReading = render;
    if (search) search.oninput = () => render();
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close.click();
    });
    (document.querySelector("#study-layout") || document.body).append(dialog);
    const note = render();
    if (focus) {
      (manual ? wordInput : note || search || close).focus();
      note?.closest(".vocab-row").scrollIntoView({ block: "nearest" });
    }
  }
  return { open, closeReading, isOpen, refreshReading: () => refreshReading?.() };
}
