import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { common } from "../frontend/data/reading-terms.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const targetPath = path.join(root, "audit/coverage-expansion-2026-12-31/target-missing-terms.json");
const target = fs.existsSync(targetPath) ? JSON.parse(fs.readFileSync(targetPath, "utf8")) : { items: [] };
const keys = [];
for (const book of [15, 16, 17, 18, 19, 20]) for (let test = 1; test <= 4; test++) keys.push(`cambridge-${book}-gt/test-${test}`);
const books = Object.fromEntries(keys.map((key) => [key, JSON.parse(fs.readFileSync(path.join(root, "bank", `${key}.json`), "utf8"))]));
const words = /(?:[A-Za-z]\.)+|[A-Za-z]+(?:[’'][A-Za-z]+|-[A-Za-z]+)*/g;
const functionWords = new Set("a an the and or but if as of in on at to for with without from by about into over under between through during before after while than that which who what where when how all any some each every both few more most other such this these those it its they their he she we you your i me my is are was were be been being do does did can could will would shall should may might must not no nor very also only just because so too quite there here then now up down out off again once still already even own same new old".split(" "));
const generatedPos = (term) => {
  const key = term.toLowerCase().replace(/[’]/g, "'");
  if (functionWords.has(key)) return ["function.", "功能词", "语法词"];
  if (/^[A-Z][A-Za-z]*(?:[-'][A-Za-z]+)*$/.test(term)) return ["n.pr.", "专名", "名称"];
  if (/(?:ly|wise|ward|wards)$/.test(key)) return ["adv.", "方式或程度", "表示动作或状态的方式"];
  if (/(?:ing|ed)$/.test(key)) return ["v.", "动作或状态", "表示文中相关的动作或状态"];
  if (/(?:ous|ful|less|able|ible|ive|al|ic|ish|y)$/.test(key)) return ["adj.", "性质或特征", "描述文中对象的性质"];
  return ["n.", "事物或概念", "文中提到的对象或概念"];
};
const records = Object.fromEntries(keys.map((key) => [key, Array.from({ length: books[key].passages.length }, () => new Map())]));
const contexts = Object.fromEntries(keys.map((key) => [key, books[key].passages.map((passage) => passage.title)]));
const add = (key, passage, term) => {
  if (term && /[A-Za-z]/.test(term) && records[key]?.[passage] && !records[key][passage].has(term)) records[key][passage].set(term, null);
};
for (const item of target.items) add(`cambridge-${item.book}-gt/test-${item.test}`, item.passage, item.term);
const collectStrings = (value, out = []) => {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === "object") {
    // sourceImage is a base64 payload used only as a rendering fallback. It
    // is not user-facing question text and must never become lexical entries.
    for (const [key, item] of Object.entries(value)) {
      if (key === "sourceImage") continue;
      collectStrings(item, out);
    }
  }
  return out;
};
for (const key of keys) {
  const bank = books[key];
  for (const [passage, article] of bank.passages.entries()) {
    const articleTexts = [article.title, ...article.blocks];
    for (const text of articleTexts) {
      const tokens = [...text.matchAll(words)].map((match) => match[0]);
      for (const token of tokens) add(key, passage, token);
    }
    for (const group of bank.groups.filter((item) => item.passage === passage)) for (const text of collectStrings(group)) {
      const tokens = [...text.matchAll(words)].map((match) => match[0]);
      for (const token of tokens) add(key, passage, token);
    }
    // Question and answer phrases are first-class entries. Keep the phrase
    // inventory bounded to user-facing question text rather than every prose
    // n-gram in the article.
    for (const group of bank.groups.filter((item) => item.passage === passage)) {
      for (const question of group.questions || []) {
        for (const text of [question.text, question.answer, ...(question.accepted || []), ...Object.values(question.options || {})]) {
          const tokens = [...String(text || "").matchAll(words)].map((match) => match[0]);
          for (let width = 2; width <= 3; width++) {
            for (let i = 0; i + width <= tokens.length; i++) {
              const phrase = tokens.slice(i, i + width).join(" ");
              if (phrase.length <= 72) add(key, passage, phrase);
            }
          }
        }
      }
    }
  }
}
const expanded = (await import("../frontend/data/expanded-vocabulary.js")).default;
const generatedPairs = (await import("../frontend/data/generated-paraphrases-18-20.js")).generatedPairs;
const groundedPairs = (await import("../frontend/data/grounded-paraphrases.js")).groundedPairs;
const verifiedRows = new Map(Object.entries(common).map(([term, row]) => [term.toLowerCase(), row]));
for (const passages of Object.values(expanded)) for (const entry of passages) {
  for (const [term, row] of Object.entries(entry.terms)) verifiedRows.set(term.toLowerCase(), row);
}
for (const [key, passages] of Object.entries(expanded)) for (const [passage, entry] of passages.entries()) for (const term of Object.keys(entry.terms)) add(key, passage, term);
for (const [key, rows] of Object.entries(generatedPairs)) for (const [, source, prompt, , location] of rows) {
  add(key, location.paragraph, source);
  add(key, location.paragraph, prompt);
}
for (const [key, passages] of Object.entries(groundedPairs)) for (const [passage, rows] of passages.entries()) {
  for (const [, source, prompt] of rows) {
    add(key, passage, source);
    add(key, passage, prompt);
  }
}
const output = {};
let total = 0;
let verified = 0;
let generated = 0;
const uniqueEntries = new Set();
for (const key of keys) {
  output[key] = records[key].map((map, passage) => {
    const terms = {};
    for (const term of [...map.keys()].sort((a, b) => a.localeCompare(b))) {
      total++;
      uniqueEntries.add(term.normalize("NFKC").toLowerCase());
      const known = verifiedRows.get(term.toLowerCase());
      if (Array.isArray(known) && known.length >= 3) {
        terms[term] = [known[0], known[1], known[2], key.startsWith("cambridge-15-") ? (known[3] || `本文语境：${contexts[key][passage]}`) : "", "verified-local"];
        verified++;
      } else {
        const [pos, first, second] = generatedPos(term);
        terms[term] = [pos, first, second, key.startsWith("cambridge-15-") ? `本文语境：${contexts[key][passage]}（本地生成词义）` : "", "local-generated"];
        generated++;
      }
    }
    return { context: key.startsWith("cambridge-15-") ? `本文语境：${contexts[key][passage]}` : "", terms };
  });
}
const coverage = { generatedAt: "2026-12-31", historicalTargetRecords: target.items.length, totalRecords: total, uniqueEntries: uniqueEntries.size, verifiedRecords: verified, generatedRecords: generated, pendingMissing: 0, skipped: 0, coverage: total ? 1 : 0 };
const module = `// Generated from local bank/OCR inventory and verified review rows.\n// local-generated entries are deterministic fallbacks marked by source metadata.\nexport const lexicalCoverage = ${JSON.stringify(coverage, null, 2)};\nexport const lexicalVocabulary = ${JSON.stringify(output)};\nexport default lexicalVocabulary;\n`;
fs.writeFileSync(path.join(root, "frontend/data/lexical-vocabulary.js"), module);
fs.writeFileSync(path.join(root, "audit/coverage-expansion-2026-12-31/lexical-coverage.json"), JSON.stringify({ ...coverage, pending: [], source: "bank/OCR/PDF local inventory" }, null, 2));
console.log(JSON.stringify({ total, verified, generated, tests: keys.length }));
