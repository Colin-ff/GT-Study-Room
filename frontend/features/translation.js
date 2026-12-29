import { singleWord, validTranslation, yellowWords } from "../domain/translation.js";
import { translationText } from "../shared/translation.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createTranslationFeature(context) {
  const { actions, data, document, session, services, vocabulary, window } = context;
  const provider = services.translationProvider;
  const $ = (selector) => document.querySelector(selector);
  const currentPassage = () => data.groups[session.groupIndex].passage;
  let selected = null;
  let stopped = false;

  function translationAvailable() {
    return (!session.isMock || actions.attempt().submittedAt) &&
      provider.supports(data.vocabularyKey);
  }

  function updateTranslationTools(text) {
    selected = null;
    const button = $("#translate-word");
    if (!button) return;
    button.hidden = !singleWord(text);
    button.disabled = false;
    $("#word-translation").textContent = "";
  }

  async function lookup(text, passage, block) {
    const result = await provider.translate(text, {
      testKey: data.vocabularyKey, passage, block,
      source: block === "title" ? data.passages[passage].title :
        data.passages[passage].blocks[block],
    });
    if (result == null) return null;
    if (!validTranslation(result)) throw new Error("Invalid translation");
    const { pos, meanings, context } = result;
    return { pos, meanings, context };
  }

  async function translateSelection() {
    const button = $("#translate-word");
    const text = singleWord(actions.selectedPassageText());
    if (!text || !button || button.hidden || button.disabled) return;
    const [key] = session.selection[0];
    const block = key.startsWith("q:") ? "question" : key.split(":")[1];
    const request = { text };
    selected = request;
    const result = $("#word-translation");
    button.disabled = true;
    result.textContent = "正在查询…";
    actions.positionSelectionTools();
    let message;
    try {
      request.translation = await lookup(text, currentPassage(), block);
      message = translationText(request.translation) || "样例词库暂未收录，可加入词汇表。";
    } catch {
      message = "查询失败，请重试。";
    }
    if (stopped || selected !== request || !button.isConnected) return;
    button.disabled = false;
    result.textContent = text + "  " + message;
    if (!$("#selection-tools").hidden) actions.positionSelectionTools();
  }

  async function translateYellow() {
    const button = $("#translate-yellow");
    if (!button || button.disabled) return;
    const passage = currentPassage();
    const article = data.passages[passage];
    const words = yellowWords(article, passage, actions.attempt().highlights);
    const status = $("#translation-progress");
    if (!words.length) {
      status.textContent = "请先在本文用黄色高亮英文单词。";
      return;
    }
    button.disabled = true;
    let missing = 0, failed = 0;
    status.textContent = "翻译中 0/" + words.length;
    for (const [i, word] of words.entries()) {
      // Let the browser paint progress even when the provider is entirely local.
      if (i % 8 === 0) await new Promise((resolve) => window.setTimeout(resolve, 0));
      if (stopped || !button.isConnected) return;
      try {
        word.translation = await lookup(word.text, passage, word.block);
        if (!word.translation) missing++;
      } catch {
        failed++;
      }
      if (stopped || !button.isConnected) return;
      status.textContent = "翻译中 " + (i + 1) + "/" + words.length;
    }
    button.disabled = false;
    try {
      vocabulary.addWords(data.vocabularyKey, passage, article.title, words);
    } catch {
      status.textContent = "词汇表保存失败，请重试。";
      return;
    }
    status.textContent = "已保存 " + words.length + " 词 · 已翻译 " +
      (words.length - missing - failed) + "/" + words.length +
      (missing ? " · 未收录 " + missing : "") +
      (failed ? " · 失败 " + failed + "，可重试" : "");
    vocabulary.refreshReading?.();
  }

  return {
    translationAvailable, updateTranslationTools, translateSelection, translateYellow,
    selectedTranslation: () => selected,
    stopTranslations() { stopped = true; },
  };
}
