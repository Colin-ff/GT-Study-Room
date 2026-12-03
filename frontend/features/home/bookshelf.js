import { moduleProgress } from "../../domain/progress.js";

/** Book selection/progress and resume links; receives a read-only record repository. */
export function createBookshelfFeature(window, books, vocabulary, repository) {
  const { document } = window;
  const $ = (selector) => document.querySelector(selector);
  let bookIndex = Math.min(3, books.length - 1);
  const readRecord = (book, test) =>
    repository.read(`cambridge-${book}-gt-test-${test}-v2`);
  function bookProgress(book) {
    let found = false,
      total = 0;
    for (let t = 1; t <= 4; t++) {
      const r = readRecord(book, t);
      for (const mode of ["reading", "writing"]) {
        const p = moduleProgress(r, mode);
        if (p !== null) found = true;
        total += p || 0;
      }
    }
    return found ? Math.round(total / 8) : null;
  }
  function renderBooks() {
    const width = $("#book-stage").clientWidth;
    const spread = Math.min(184, width * 0.225);
    const cardWidth = $("#book-cards").firstElementChild?.offsetWidth || 155;
    const edgeCenter = Math.min(
      2,
      Math.max(0, (width / 2 - cardWidth * 0.65 - 22) / spread),
    );
    const visibleCenter =
      width < 600
        ? bookIndex
        : Math.max(
            edgeCenter,
            Math.min(books.length - 1 - edgeCenter, bookIndex),
          );
    [...$("#book-cards").children].forEach((card, index) => {
      const distance = index - bookIndex;
      const active = distance === 0;
      card.style.transform = `translateX(${(index - visibleCenter) * spread}px) scale(${active ? 1.1 : 0.95})`;
      card.style.setProperty("--book-yaw", active ? "18deg" : "27deg");
      card.style.zIndex = String(10 - Math.abs(distance));
      const visible = Math.abs(index - visibleCenter) <= 3;
      card.style.opacity = visible ? "1" : "0";
      card.style.visibility = visible ? "visible" : "hidden";
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-pressed", String(active));
    });
    [...$("#book-numbers").children].forEach((button, index) =>
      button.setAttribute("aria-pressed", String(index === bookIndex)),
    );
    const number = books[bookIndex];
    $("#selected-title").textContent = "Cambridge IELTS " + number;
    $("#book-open").href = `books/cambridge-${number}-gt.html`;
    const progress = bookProgress(number);
    $("#book-progress").value = progress || 0;
    $("#book-progress-label").textContent =
      progress === null ? "Not practised" : `${progress}% practised`;
    $("#book-prev").disabled = bookIndex === 0;
    $("#book-next").disabled = bookIndex === books.length - 1;
  }
  books.forEach((number, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "book-card";
    card.setAttribute("aria-label", "Select Cambridge IELTS " + number);
    card.style.setProperty(
      "--cover-hue",
      [30, -10, 305, 0, 45, 140, 330][index % 7] + "deg",
    );
    card.innerHTML = `<span class="book-volume">
    <span class="book-face book-front"><img class="cover-art" src="assets/cover-art.webp" alt="" draggable="false"><span class="cover-label"><small>Cambridge</small><strong>IELTS</strong><em>General Training</em><b>${number}</b><span class="cover-foot">Reading & Writing</span></span></span>
    <span class="book-face book-spine" aria-hidden="true"><img class="binding-art" src="assets/cover-art.webp" alt="" draggable="false"><span class="spine-label">CAMBRIDGE IELTS</span><b>${number}</b></span>
    <span class="book-face book-back" aria-hidden="true"><img class="binding-art" src="assets/cover-art.webp" alt="" draggable="false"></span>
    <span class="book-face book-page-edge" aria-hidden="true"><img src="assets/book-pages.webp" alt="" draggable="false"></span>
    <span class="book-face book-top-edge" aria-hidden="true"><img src="assets/book-pages.webp" alt="" draggable="false"></span>
  </span>`;
    card.onclick = () => {
      bookIndex = index;
      renderBooks();
    };
    $("#book-cards").append(card);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = number;
    button.setAttribute("aria-label", "Cambridge IELTS " + number);
    button.onclick = () => {
      bookIndex = index;
      renderBooks();
    };
    $("#book-numbers").append(button);
  });
  $("#book-prev").onclick = () => {
    bookIndex = Math.max(0, bookIndex - 1);
    renderBooks();
  };
  $("#book-next").onclick = () => {
    bookIndex = Math.min(books.length - 1, bookIndex + 1);
    renderBooks();
  };
  function updateResume() {
    let latest = null;
    for (const n of books) {
      for (let t = 1; t <= 4; t++) {
        const r = readRecord(n, t);
        for (const mode of ["reading", "writing"]) {
          const a = r?.attempts?.[mode];
          if (moduleProgress(r, mode) === null) continue;
          const timestamps = [
            a?.submittedAt,
            a?.deadline,
            ...Object.values(a?.answerTimestamps || {}),
            ...Object.values(a?.draftTimestamps || {}),
            ...(r?.history || [])
              .filter((e) => e.module === mode)
              .map((e) => e.submittedAt),
          ]
            .map(Number)
            .filter(Number.isFinite);
          const stamp = Math.max(0, ...timestamps);
          if (!latest || stamp > latest.stamp) latest = { n, t, mode, stamp };
        }
      }
    }
    document.querySelectorAll("a.resume").forEach((a) => {
      a.href = latest
        ? `tests/cambridge-${latest.n}-gt/test-${latest.t}.html?mode=${latest.mode}`
        : "#library";
    });
    if (latest) {
      $(".library-resume").hidden = false;
      $(".library-resume").textContent =
        `Continue Cambridge ${latest.n} · Test ${latest.t}`;
      bookIndex = books.indexOf(latest.n);
    }
  }
  $("#book-vocabulary").onclick = () => {
    const n = books[bookIndex];
    vocabulary.open({
      title: `Cambridge IELTS ${n} vocabulary`,
      tests: Array.from({ length: 4 }, (_, i) => ({
        key: `cambridge-${n}-gt/test-${i + 1}`,
        label: `Test ${i + 1}`,
        url: `tests/cambridge-${n}-gt/test-${i + 1}.html?mode=reading`,
      })),
    });
  };
  return { render: renderBooks, updateResume };
}
