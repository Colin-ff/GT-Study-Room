import { element as makeElement } from "../../shared/html.js";
import { clean, wordKey, MAX_SELECTION_LENGTH } from "../../domain/notebook.js";
import { translationText } from "../../shared/translation.js";

export function createReadingNotebook(window, repository) {
  const { document, location } = window;
  const { read, add } = repository;
  const maxSelectionLength = MAX_SELECTION_LENGTH;
  const element = (...args) => makeElement(document, ...args);
  let refreshReading, resize;
  function fit(note) {
    note.style.height = "auto";
    note.style.height = note.scrollHeight + 2 + "px";
  }
  function editor(label) {
    const note = element("textarea", "");
    note.maxLength = 2000;
    note.rows = 2;
    note.placeholder = "Meaning or notes";
    note.setAttribute("aria-label", label);
    note.addEventListener("input", () => fit(note));
    return note;
  }
  function closeReading() {
    resize?.disconnect();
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
    lookup,
    pairs = [],
    translation = null,
  }) {
    closeReading();
    let availablePairs = pairs.slice();
    if (pairs.length && passage !== undefined && repository.readSynonyms) {
      try {
        availablePairs = availablePairs.concat(
          repository.readSynonyms(tests[0].key, passage),
        );
      } catch {
        // A malformed optional synonym store must not hide the vocabulary panel.
      }
    }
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
    bar.append(heading);
    if (translation) {
      const tools = element("div", "vocab-translation-tools");
      const toggle = element("button", "vocab-button", "一键翻译 ▾");
      toggle.type = "button";
      toggle.id = "vocab-translate-menu-toggle";
      toggle.setAttribute("aria-haspopup", "menu");
      toggle.setAttribute("aria-expanded", "false");
      const menu = element("div", "vocab-translate-menu");
      menu.id = "vocab-translate-menu";
      menu.setAttribute("role", "menu");
      menu.hidden = true;
      for (const [color, label] of [["yellow", "黄色高亮"], ["green", "绿色高亮"], ["all", "全部高亮"]]) {
        const option = element("button", "vocab-button", label);
        option.type = "button";
        option.dataset.translate = color;
        option.setAttribute("role", "menuitem");
        option.onclick = () => {
          menu.hidden = true;
          toggle.setAttribute("aria-expanded", "false");
          translation.translate(color);
        };
        menu.append(option);
      }
      toggle.onclick = () => {
        const open = menu.hidden;
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        if (open) menu.querySelector("button")?.focus();
      };
      const progress = element("span", "vocab-translation-progress");
      progress.id = "vocab-translation-progress";
      progress.setAttribute("role", "status");
      tools.append(toggle, menu, progress);
      bar.append(tools);
    }
    bar.append(close);
    const list = element("div", "vocab-list");
    const notice = element("p", "vocab-notice");
    notice.setAttribute("role", "status");
    dialog.append(bar, subtitle);
    const tabs = element("div", "vocab-tabs");
    const wordsTab = element("button", "vocab-tab", "单词与短语");
    wordsTab.type = "button";
    wordsTab.dataset.vocabTab = "words";
    wordsTab.setAttribute("aria-selected", "true");
    const pairsTab = element("button", "vocab-tab", "同义替换");
    pairsTab.type = "button";
    pairsTab.dataset.vocabTab = "pairs";
    pairsTab.setAttribute("aria-selected", "false");
    if (!availablePairs.length) pairsTab.disabled = true;
    tabs.append(wordsTab, pairsTab);
    dialog.append(tabs);
    let pairRows;
    let pairForm;
    if (availablePairs.length) {
      const section = element("section", "vocab-pairs");
      section.dataset.vocabPanel = "pairs";
      const heading = element("div", "vocab-pairs-heading");
      heading.append(element("h3", "", "同义替换 · 原文 → 题目"));
      pairRows = element("ol", "vocab-pair-list");
      pairRows.tabIndex = 0;
      section.append(heading, pairRows);
      if (passage !== undefined && repository.addSynonym) {
        pairForm = element("form", "vocab-pair-form");
        const originalInput = element("input", "vocab-search");
        originalInput.placeholder = "原文短语";
        originalInput.required = true;
        originalInput.setAttribute("aria-label", "Original phrase");
        const promptInput = element("input", "vocab-search");
        promptInput.placeholder = "题目表达";
        promptInput.required = true;
        promptInput.setAttribute("aria-label", "Question paraphrase");
        const explanationInput = element("input", "vocab-search");
        explanationInput.placeholder = "备注（可选）";
        explanationInput.setAttribute("aria-label", "Synonym note");
        const savePair = element("button", "vocab-button", "保存同义替换");
        savePair.type = "submit";
        pairForm.append(originalInput, promptInput, explanationInput, savePair);
        section.append(pairForm);
        pairForm.onsubmit = (event) => {
          event.preventDefault();
          const original = clean(originalInput.value);
          const prompt = clean(promptInput.value);
          if (!original || !prompt) return;
          try {
            repository.addSynonym(tests[0].key, passage, [null, original, prompt, explanationInput.value]);
            availablePairs.push([null, original, prompt, explanationInput.value]);
            originalInput.value = promptInput.value = explanationInput.value = "";
            renderPairs();
            setTab("pairs");
          } catch {
            notice.textContent = "Could not save this synonym.";
          }
        };
      }
      dialog.append(section);
    }
    let wordInput;
    if (passage !== undefined) {
      const form = element("form", "vocab-manual");
      form.hidden = !manual;
      wordInput = element("input", "vocab-search");
      wordInput.required = true;
      wordInput.maxLength = maxSelectionLength;
      wordInput.placeholder = "English";
      wordInput.setAttribute("aria-label", "Word or phrase");
      const meaning = editor("Meaning or notes for new word");
      meaning.className = "vocab-search";
      const actions = element("div", "vocab-entry-actions");
      const save = element("button", "vocab-button", "Save");
      save.type = "submit";
      const toggle = element("button", "vocab-button", "+ 加词");
      toggle.type = "button";
      toggle.onclick = () => {
        form.hidden = !form.hidden;
        toggle.textContent = form.hidden ? "Add word" : "Cancel";
        if (!form.hidden) {
          fit(meaning);
          wordInput.focus();
        }
      };
      actions.append(save);
      form.dataset.vocabPanel = "words";
      dialog.append(toggle, form);
      form.append(meaning, wordInput, actions);
      form.onsubmit = async (event) => {
        event.preventDefault();
        const text = clean(wordInput.value);
        if (!/[\p{L}\p{N}]/u.test(text)) {
          wordInput.focus();
          return;
        }
        try {
          const translation = lookup && !meaning.value.trim() ? await lookup(text) : null;
          if (!dialog.isConnected || text !== clean(wordInput.value)) return;
          const key = add(tests[0].key, passage, passageTitle || title, text, translation);
          const existing = read(tests[0].key).find((item) => item.passage === passage && item.key === key);
          if (meaning.value.trim() && (existing.note || existing.noteEdited)) {
            notice.textContent = "已有笔记，请直接编辑原词条。";
            return;
          }
          if (meaning.value.trim()) repository.setNote(tests[0].key, passage, key, meaning.value);
          const missing = lookup && !translation && !meaning.value.trim();
          wordInput.value = meaning.value = "";
          fit(meaning);
          render();
          notice.textContent = missing ? "已保存 · 暂未收录 " + text : "Saved";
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
    list.dataset.vocabPanel = "words";
    dialog.append(notice, list);

    function setTab(name) {
      const pairsView = dialog.querySelector('[data-vocab-panel="pairs"]');
      const wordsList = dialog.querySelector('.vocab-list[data-vocab-panel="words"]');
      const manualForm = dialog.querySelector('.vocab-manual[data-vocab-panel="words"]');
      const pairsActive = name === "pairs" && Boolean(pairsView);
      wordsTab.setAttribute("aria-selected", String(!pairsActive));
      pairsTab.setAttribute("aria-selected", String(pairsActive));
      if (pairsView) pairsView.hidden = !pairsActive;
      if (wordsList) wordsList.hidden = pairsActive;
      if (manualForm) manualForm.hidden = pairsActive || !manual;
    }
    wordsTab.onclick = () => setTab("words");
    pairsTab.onclick = () => setTab("pairs");
    setTab("words");

    function renderPairs() {
      if (!pairRows) return;
      pairRows.replaceChildren();
      for (const [number, original, prompt, explanation] of availablePairs) {
        const row = element("li", "vocab-pair-row");
        row.append(
          element("strong", "vocab-pair-number", number ? "Q" + number : "自定义"),
          element("span", "vocab-pair-text", original + " → " + prompt),
        );
        if (explanation) row.lastChild.append(element("small", "", explanation));
        pairRows.append(row);
      }
    }
    renderPairs();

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
              const wordCell = element("div", "vocab-word-cell");
              const word = element("div", "vocab-word", entry.text);
              const definition = translationText(entry.translation);
              if (definition) wordCell.append(element("div", "vocab-definition", definition));
              wordCell.prepend(word);
              const label = element("div", "vocab-cell");
              const note = editor("Notes for " + entry.text);
              // An edited value, including an intentional deletion, wins on reload.
              note.value = entry.noteEdited || entry.note ? entry.note : definition;
              if (definition && entry.note && !entry.noteEdited && !clean(entry.note).includes(clean(definition)))
                note.value = entry.note + "\n" + definition;
              const noteLabel = element("span", "vocab-note-label", "我的备注");
              const feedback = element("span", "vocab-feedback");
              feedback.setAttribute("role", "status");
              const remove = element(
                "button",
                "vocab-button vocab-delete",
                "×",
              );
              remove.type = "button";
              remove.setAttribute("aria-label", "Remove " + entry.text);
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
              label.append(noteLabel, note);
              label.append(feedback);
              card.append(wordCell, label, remove);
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
      list.querySelectorAll("textarea").forEach(fit);
      return focusedNote;
    }

    refreshReading = render;
    if (search) search.oninput = () => render();
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close.click();
    });
    (document.querySelector("#study-layout") || document.body).append(dialog);
    if (window.ResizeObserver) {
      resize = new window.ResizeObserver(() => dialog.querySelectorAll("textarea").forEach(fit));
      resize.observe(dialog);
    }
    const note = render();
    if (focus) {
      (manual ? wordInput : note || search || close).focus();
      note?.closest(".vocab-row").scrollIntoView({ block: "nearest" });
    }
  }
  return { open, closeReading, isOpen, refreshReading: () => refreshReading?.() };
}
