import { studyTools } from "../config/study-tools.js";
import { createVocabulary } from "../features/notebooks/index.js";
import { createStudyToolsFeature } from "../features/home/tools.js";
import { createBookshelfFeature } from "../features/home/bookshelf.js";
import { createProgressRepository } from "../data/progress-repository.js";
import { bindSwipe } from "../shared/swipe.js";

/** Assemble homepage controllers and route between home and library. */
export function startHome(window, { tools = studyTools } = {}) {
  const { document, location } = window;
  const $ = (selector) => document.querySelector(selector);
  const requestAnimationFrame = (callback) =>
    window.requestAnimationFrame(callback);
  const books = JSON.parse($("#book-data").textContent);
  const vocabulary = createVocabulary(window);
  const toolCarousel = createStudyToolsFeature(window, tools, books);
  const bookshelf = createBookshelfFeature(
    window,
    books,
    vocabulary,
    createProgressRepository(window.localStorage),
  );
  bindSwipe(
    $("#feature-stage"),
    () => $("#feature-prev").click(),
    () => $("#feature-next").click(),
  );
  bindSwipe(
    $("#book-stage"),
    () => $("#book-prev").click(),
    () => $("#book-next").click(),
  );
  function route(event) {
    const library = location.hash === "#library";
    $("#home-view").hidden = library;
    $("#library-view").hidden = !library;
    document.title = library
      ? "Your bookshelf · G Study Room"
      : "G Study Room · IELTS General Training";
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === (library ? "library" : "home"))
        a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    requestAnimationFrame(() => {
      toolCarousel.render();
      bookshelf.render();
    });
    window.scrollTo(0, 0);
    if (event) {
      const heading = $(library ? "#library-view h1" : "#home-view h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("resize", () => {
    toolCarousel.render();
    bookshelf.render();
  });
  const dialog = $("#info-dialog");
  document.querySelectorAll("[data-dialog]").forEach(
    (b) =>
      (b.onclick = () => {
        const forum = b.dataset.dialog === "forum";
        $("#dialog-title").textContent = forum
          ? "Forum · Coming soon"
          : "A room for General Training";
        $("#dialog-copy").textContent = forum
          ? "A place to discuss questions, share study experiences and learn together. The forum is being planned."
          : "G Study Room brings Cambridge IELTS General Training Reading and Writing practice into one quiet space. Your answers, vocabulary and notes are saved in your own browser. The four new study tools are planned features.";
        dialog.showModal();
      }),
  );
  document
    .querySelectorAll(".dialog-close,.dialog-done")
    .forEach((b) => (b.onclick = () => dialog.close()));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (
        e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom
      )
        dialog.close();
    }
  });
  window.addEventListener("pageshow", () => {
    bookshelf.updateResume();
    bookshelf.render();
  });
  window.addEventListener("storage", () => {
    bookshelf.updateResume();
    bookshelf.render();
  });
  bookshelf.updateResume();
  route();
}
