import { element as makeElement } from "../../shared/html.js";

export function createWritingNotebook(window, repository) {
  const { document } = window;
  const element = (...args) => makeElement(document, ...args);
  function closeWriting() {
    document.querySelector("#writing-sidebar")?.remove();
  }

  function openWritingNotes() {
    const existing = document.querySelector("#writing-sidebar");
    if (existing) {
      existing.querySelector("button").focus();
      return;
    }

    const dialog = element("aside", "vocab-sidebar writing-notes-sidebar");
    dialog.id = "writing-sidebar";
    const bar = element("div", "vocab-dialog-bar");
    const title = element("h2", "", "词语积累");
    title.id = "writing-notes-title";
    dialog.setAttribute("aria-labelledby", title.id);
    const close = element("button", "vocab-button", "关闭");
    close.type = "button";
    close.onclick = () => {
      closeWriting();
      document.querySelector("#open-writing-notes")?.focus();
    };
    bar.append(title, close);
    const hint = element("p", "vocab-notice", "所有写作练习共用 · 自动保存");
    const toolbar = element("div", "vocab-entry-actions");
    const add = element("button", "vocab-button", "添加一条");
    add.type = "button";
    const status = element("span", "vocab-feedback");
    status.setAttribute("role", "status");
    toolbar.append(add, status);
    const list = element("div", "writing-notes-list");
    const empty = element(
      "p",
      "vocab-notice",
      "还没有记录。可以先添加一句想记下的表达。",
    );
    const columns = element("div", "writing-notes-columns");
    columns.append(
      element("span", "", "好句 / 表达"),
      element("span", "", "改写 / 备注"),
    );
    dialog.append(bar, hint, toolbar, columns, list, empty);

    function readNotes() {
      return repository.readWritingNotes();
    }

    function saveNotes(notes) {
      repository.saveWritingNotes(notes);
      status.textContent = "已保存";
    }

    function showEntry(entry) {
      const card = element("article", "vocab-row writing-notes-row");
      const editors = [];
      let saved = entry.saved;
      for (const [key, labelText] of [
        ["left", "好句 / 表达"],
        ["right", "改写 / 备注"],
      ]) {
        const editor = element("textarea");
        editor.rows = 3;
        editor.setAttribute("aria-label", labelText);
        editor.value = entry[key];
        editor.oninput = () => {
          entry[key] = editor.value;
          try {
            const notes = readNotes();
            const existing = notes.find((note) => note.id === entry.id);
            if (existing) existing[key] = editor.value;
            else if (saved) throw new Error("Entry removed");
            else if (entry.left.trim() || entry.right.trim()) {
              notes.unshift({
                id: entry.id,
                left: entry.left,
                right: entry.right,
              });
            } else return;
            saveNotes(notes);
            saved = true;
          } catch {
            status.textContent = "保存失败。请复制当前内容后再试。";
          }
        };
        card.append(editor);
        editors.push(editor);
      }
      const remove = element("button", "vocab-button vocab-delete", "×");
      remove.setAttribute("aria-label", "删除这条积累");
      remove.type = "button";
      remove.onclick = () => {
        try {
          if (saved)
            saveNotes(readNotes().filter((note) => note.id !== entry.id));
          card.remove();
          empty.hidden = list.childElementCount > 0;
          add.focus();
        } catch {
          status.textContent = "删除失败，请重试。";
        }
      };
      card.append(remove);
      list.append(card);
      empty.hidden = true;
      return editors[0];
    }

    try {
      for (const note of readNotes()) showEntry({ ...note, saved: true });
    } catch {
      status.textContent = "当前浏览器无法读取积累本。";
    }
    add.onclick = () => {
      const editor = showEntry({
        id: window.crypto.randomUUID(),
        left: "",
        right: "",
        saved: false,
      });
      list.prepend(editor.closest("article"));
      editor.focus();
    };
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close.click();
    });
    document.querySelector("#study-layout").append(dialog);
    add.focus();
  }
  return { closeWriting, openWritingNotes };
}
