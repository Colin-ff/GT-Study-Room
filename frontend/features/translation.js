import { markedTerms, selectionText, translationSources, validTranslation } from "../domain/translation.js";
import { translationText } from "../shared/translation.js";
import { reviewPairs } from "../data/reading-paraphrases.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createTranslationFeature(context) {
  const { actions, data, document, session, services, vocabulary, window } = context;
  const provider = services.translationProvider;
  const $ = (selector) => document.querySelector(selector);
  const currentPassage = () => data.groups[session.groupIndex].passage;
  let selected = null;
  let stopped = false;

  function translationToggles() {
    return [$("#vocab-translate-menu-toggle"), $("#translate-menu-toggle")].filter(Boolean);
  }

  function translationButton() {
    return $("#vocab-translate-menu-toggle") || $("#translate-menu-toggle");
  }

  function translationStatuses() {
    return [$("#vocab-translation-progress"), $("#translation-progress")].filter(Boolean);
  }

  function translationAvailable() {
    const key = String(window.location.pathname)
      .match(/tests\/(cambridge-\d+-gt\/test-\d+)/i)?.[1] || data.vocabularyKey || "";
    return (!session.isMock || actions.attempt().submittedAt) &&
      (provider.supports(key) || /^cambridge-(18|19|20)-gt\/test-[1-4]$/.test(key));
  }

  function notebookOptions(passage) {
    if (!translationAvailable()) return {};
    const reviewKey = String(window.location.pathname)
      .match(/tests\/(cambridge-\d+-gt\/test-\d+)/i)?.[1] || data.vocabularyKey || "";
    const reviewedBook = /^cambridge-(18|19|20)-gt\/test-[1-4]$/.test(reviewKey);
    return {
      lookup: (text) => lookup(text, passage, { block: "manual" }),
      pairs: actions.attempt().submittedAt || reviewedBook ? reviewPairs(reviewKey, passage) : [],
    };
  }

  function updateTranslationTools(text) {
    selected = null;
    const button = $("#translate-word");
    if (!button) return;
    button.hidden = !selectionText(text);
    button.disabled = false;
    $("#word-translation").textContent = "";
  }

  async function lookup(text, passage, { block, source, start }) {
    const result = await provider.translate(text, {
      testKey: data.vocabularyKey, passage, block, source, start,
    });
    if (result == null) return null;
    if (!validTranslation(result)) throw new Error("Invalid translation");
    const { pos, meanings, context } = result;
    return { pos, meanings, context };
  }

  function sources(passage) {
    return translationSources(data.passages[passage], passage, actions.questionSources(passage));
  }

  function selectionEntry(value) {
    const text = selectionText(value) || value;
    if (selected?.text === text) return selected.promise;
    const passage = currentPassage();
    const [key, start] = session.selection[0];
    const source = sources(passage).find((item) => item.key === key);
    const entry = { text, order: [source.index, start] };
    const promise = lookup(text, passage, { ...source, start })
      .then((translation) => ({ ...entry, translation }), () => ({ ...entry, failed: true }));
    selected = { text, promise };
    return promise;
  }

  async function translateSelection() {
    const button = $("#translate-word");
    const text = selectionText(actions.selectedPassageText());
    if (!text || !button || button.hidden || button.disabled) return;
    const result = $("#word-translation");
    button.disabled = true;
    result.textContent = "正在查询…";
    actions.positionSelectionTools();
    selected = null;
    const request = selectionEntry(text);
    const entry = await request;
    if (stopped || selected?.promise !== request || !button.isConnected) return;
    button.disabled = false;
    result.textContent = text + "  " + (entry.failed ? "查询失败，请重试。" :
      translationText(entry.translation) || "暂未收录，可加入词汇表。");
    if (!$("#selection-tools").hidden) actions.positionSelectionTools();
  }

  function translationMenu(open, focus = false) {
    const buttons = translationToggles();
    if (!buttons.length || buttons.every((button) => button.disabled)) return;
    const menus = [$("#vocab-translate-menu"), $("#translate-menu")].filter(Boolean);
    menus.forEach((menu) => { menu.hidden = !open; });
    buttons.forEach((button) => button.setAttribute("aria-expanded", String(open)));
    if (focus) (open ? menus[0]?.querySelector("button") : buttons[0])?.focus();
  }

  async function translateHighlights(color) {
    const buttons = translationToggles();
    const button = translationButton();
    if (!button || buttons.some((item) => item.disabled) || !translationAvailable()) return;
    translationMenu(false, true);
    const passage = currentPassage();
    const skipped = [];
    const terms = markedTerms(sources(passage), actions.attempt().highlights, color, skipped);
    const excluded = skipped.length ? "未收录（" + skipped.join("、") + "）" : "";
    const statuses = translationStatuses();
    const status = statuses[0];
    if (!status) return;
    if (!terms.length) {
      statuses.forEach((item) => { item.textContent = excluded || "请先在本文或题目中标注相应颜色的文字。"; });
      return;
    }
    buttons.forEach((item) => { item.disabled = true; });
    const missing = [], failed = [], words = [];
    statuses.forEach((item) => { item.textContent = "翻译中 0/" + terms.length; });
    for (const [i, term] of terms.entries()) {
      if (i % 8 === 0) await new Promise((resolve) => window.setTimeout(resolve, 0));
      if (stopped || !button.isConnected) return;
      const { text, order } = term;
      try {
        const translation = await lookup(text, passage, term);
        if (!translation) missing.push(text);
        words.push({ text, order, translation });
      } catch {
        failed.push(text);
        words.push({ text, order });
      }
      if (stopped || !button.isConnected) return;
      statuses.forEach((item) => { item.textContent = "翻译中 " + (i + 1) + "/" + terms.length; });
    }
    buttons.forEach((item) => { item.disabled = false; });
    if (document.activeElement === document.body) button.focus({ preventScroll: true });
    try {
      const keys = vocabulary.addWords(data.vocabularyKey, passage, data.passages[passage].title, words);
      const message = "已保存 " + new Set(keys).size + " 词 · 已翻译 " +
        (terms.length - missing.length - failed.length) + "/" + terms.length +
        (missing.length ? " · 未收录 " + missing.length + "（" + missing.join("、") + "）" : "") +
        (failed.length ? " · 失败 " + failed.length + "（" + failed.join("、") + "），可重试" : "") +
        (excluded ? " · " + excluded : "");
      statuses.forEach((item) => { item.textContent = message; });
      vocabulary.refreshReading?.();
    } catch {
      statuses.forEach((item) => { item.textContent = "词汇表保存失败，请重试。"; });
    }
  }

  return {
    translationAvailable, updateTranslationTools, translateSelection, translateHighlights,
    translationMenu, selectionEntry, notebookOptions,
    stopTranslations() { stopped = true; },
  };
}
