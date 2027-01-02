import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { common, supplements } from "../frontend/data/reading-terms.js";
import { localVerifiedLexicon } from "../frontend/data/local-verified-lexicon.js";
import commonAdditions from "../frontend/data/common-lexical-additions.js";
import extendedAdditions from "../frontend/data/extended-lexical-additions.js";
import backfillAdditions from "../frontend/data/lexical-backfill-2027-01-02.js";
import backfillAdditions2 from "../frontend/data/lexical-backfill-2027-01-02b.js";
import backfillAdditions3 from "../frontend/data/lexical-backfill-2027-01-02c.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const targetPath = path.join(root, "audit/coverage-expansion-2026-12-31/target-missing-terms.json");
const target = fs.existsSync(targetPath) ? JSON.parse(fs.readFileSync(targetPath, "utf8")) : { items: [] };
const keys = [];
for (const book of [15, 16, 17, 18, 19, 20]) for (let test = 1; test <= 4; test++) keys.push("cambridge-" + book + "-gt/test-" + test);
const books = Object.fromEntries(keys.map((key) => [key, JSON.parse(fs.readFileSync(path.join(root, "bank", key + ".json"), "utf8"))]));

const words = /[A-Za-z]+(?:['’\-][A-Za-z]+)*/g;
const normalise = (value) => String(value || "")
  .normalize("NFKC")
  .replace(/[’‘\u0060]/g, "'")
  .toLowerCase();
const isWord = (value) => /^[A-Za-z]+(?:['’\-][A-Za-z]+)*$/.test(String(value || ""));
const canonical = (value) => normalise(value);
const ignoredArtifacts = new Set(["e", "g", "d", "i", "k", "m", "n", "p", "s", "ii", "iii", "iv", "v", "vi", "vii", "viii", "pm", "caf", "th"]);

const records = Object.fromEntries(keys.map((key) => [key, Array.from({ length: books[key].passages.length }, () => new Map())]));
const contexts = Object.fromEntries(keys.map((key) => [key, books[key].passages.map((passage) => passage.title)]));
const collectStrings = (value, out = []) => {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) if (key !== "sourceImage") collectStrings(item, out);
  }
  return out;
};
const passageTexts = new Map();
for (const key of keys) {
  const bank = books[key];
  for (const [passage, article] of bank.passages.entries()) {
    const texts = [article.title, ...article.blocks];
    for (const group of bank.groups.filter((item) => item.passage === passage)) texts.push(...collectStrings(group));
    passageTexts.set(key + ":" + passage, texts);
  }
}

const lowerCaseSeen = new Set();
for (const texts of passageTexts.values()) for (const text of texts) {
  for (const token of String(text).match(words) || []) {
    if (token === token.toLowerCase()) lowerCaseSeen.add(canonical(token));
  }
}
const properNames = new Set();
const isProperName = (token) => {
  const key = canonical(token);
  if (!/[A-Z]/.test(token)) return false;
  if (lowerCaseSeen.has(key)) return false;
  properNames.add(key);
  return true;
};
const addToken = (key, passage, token) => {
  if (!isWord(token) || isProperName(token)) return;
  const value = canonical(token);
  if (ignoredArtifacts.has(value)) return;
  if (value && records[key]?.[passage]) records[key][passage].set(value, null);
};
const addText = (key, passage, text) => {
  const source = String(text || "");
  for (const match of source.matchAll(words)) {
    const token = match[0];
    const start = match.index ?? 0;
    const end = start + token.length;
    if (/\d/.test(source[start - 1] || "") || /\d/.test(source[end] || "")) continue;
    addToken(key, passage, token);
  }
};

for (const item of target.items) addText("cambridge-" + item.book + "-gt/test-" + item.test, item.passage, item.term);
for (const key of keys) {
  const bank = books[key];
  for (const [passage] of bank.passages.entries()) {
    for (const text of passageTexts.get(key + ":" + passage) || []) addText(key, passage, text);
  }
}

const expanded = (await import("../frontend/data/expanded-vocabulary.js")).default;
const verifiedRows = new Map();
const addVerifiedTable = (table) => {
  for (const [term, row] of Object.entries(table || {})) if (isWord(term) && Array.isArray(row) && row.length >= 3)
    verifiedRows.set(canonical(term), row);
};
addVerifiedTable(common);
addVerifiedTable(localVerifiedLexicon);
addVerifiedTable(commonAdditions);
addVerifiedTable(extendedAdditions);
addVerifiedTable(backfillAdditions);
addVerifiedTable(backfillAdditions2);
addVerifiedTable(backfillAdditions3);
for (const table of supplements) addVerifiedTable(table);
for (const passages of Object.values(expanded)) for (const entry of passages) addVerifiedTable(entry.terms);

// Reuse a verified base word for common inflected forms that are present in
// the bank. This keeps the dictionary local while covering regular plurals,
// third-person forms, past forms, and -ing forms without inventing meanings.
// Ambiguous or irregular forms are left pending for explicit review.
const candidateTerms = new Set();
for (const passageMaps of Object.values(records)) for (const passageMap of passageMaps)
  for (const term of passageMap.keys()) candidateTerms.add(term);
const familyDerivedTerms = new Set();
const usableRow = (row) => Array.isArray(row) && row.length >= 3 &&
  row[1] && row[2] && !["事物或概念", "文中提到的对象或概念", "性质或特征"].includes(row[1]) &&
  !["事物或概念", "文中提到的对象或概念", "性质或特征"].includes(row[2]);
const familyRoots = (term) => {
  const roots = [];
  const add = (root) => { if (root && root !== term && root.length >= 3) roots.push(root); };
  if (term.endsWith("ies") && term.length > 4) add(term.slice(0, -3) + "y");
  if (term.endsWith("ied") && term.length > 4) add(term.slice(0, -3) + "y");
  if (term.endsWith("ves") && term.length > 4) {
    add(term.slice(0, -3) + "f");
    add(term.slice(0, -3) + "fe");
  }
  if (term.endsWith("ing") && term.length > 5) {
    const stem = term.slice(0, -3);
    add(stem);
    add(stem + "e");
    if (/(.)\1$/.test(stem)) add(stem.slice(0, -1));
  }
  if (term.endsWith("ed") && term.length > 4) {
    const stem = term.slice(0, -2);
    add(stem);
    add(stem + "e");
    if (/(.)\1$/.test(stem)) add(stem.slice(0, -1));
  }
  if (term.endsWith("es") && term.length > 4) {
    add(term.slice(0, -2));
    add(term.slice(0, -1));
  }
  if (term.endsWith("s") && term.length > 3 && !term.endsWith("ss") && !term.endsWith("us"))
    add(term.slice(0, -1));
  return [...new Set(roots)];
};
let changed = true;
while (changed) {
  changed = false;
  for (const term of [...candidateTerms].sort()) {
    if (verifiedRows.has(term) || properNames.has(term)) continue;
    const roots = familyRoots(term).filter((root) => usableRow(verifiedRows.get(root)));
    const uniqueRoots = [...new Set(roots)];
    if (uniqueRoots.length !== 1) continue;
    const base = verifiedRows.get(uniqueRoots[0]);
    verifiedRows.set(term, [base[0], base[1], base[2], ""]);
    familyDerivedTerms.add(term);
    changed = true;
  }
}

const output = {};
let candidateRecords = 0;
let totalRecords = 0;
let verifiedRecords = 0;
let unregisteredRecords = 0;
let derivedRecords = 0;
const uniqueCandidates = new Set();
const uniqueEntries = new Set();
const pending = [];
for (const key of keys) {
  output[key] = records[key].map((map, passage) => {
    const terms = {};
    for (const term of [...map.keys()].sort((a, b) => a.localeCompare(b))) {
      candidateRecords++;
      uniqueCandidates.add(term);
      const known = verifiedRows.get(term);
      if (!known) {
        unregisteredRecords++;
        pending.push({ testKey: key, passage, term });
        continue;
      }
      totalRecords++;
      if (familyDerivedTerms.has(term)) derivedRecords++;
      uniqueEntries.add(term);
      terms[term] = [
        known[0], known[1], known[2],
        key.startsWith("cambridge-15-") ? (known[3] || "\u672c\u6587\u8bed\u5883\uff1a" + contexts[key][passage]) : "",
        "verified-local",
      ];
      verifiedRecords++;
    }
    return { context: key.startsWith("cambridge-15-") ? "\u672c\u6587\u8bed\u5883\uff1a" + contexts[key][passage] : "", terms };
  });
}
const coverage = {
  generatedAt: "2027-01-02",
  historicalTargetRecords: target.items.length,
  candidateRecords,
  totalRecords,
  uniqueCandidates: uniqueCandidates.size,
  uniqueEntries: uniqueEntries.size,
  verifiedRecords,
  derivedRecords,
  derivedUniqueEntries: familyDerivedTerms.size,
  generatedRecords: 0,
  unregisteredRecords,
  pendingMissing: unregisteredRecords,
  skipped: properNames.size,
  coverage: candidateRecords ? verifiedRecords / candidateRecords : 0,
  rule: "single-word local verified entries only; phrases and proper names excluded",
};
const module = "// Generated from local bank/OCR inventory and local verified rows.\n" +
  "// Only single-word entries with a verified local row are emitted.\n" +
  "export const lexicalCoverage = " + JSON.stringify(coverage, null, 2) + ";\n" +
  "export const lexicalProperNames = new Set(" + JSON.stringify([...properNames].sort()) + ");\n" +
  "export const lexicalVocabulary = " + JSON.stringify(output) + ";\n" +
  "export default lexicalVocabulary;\n";
fs.writeFileSync(path.join(root, "frontend/data/lexical-vocabulary.js"), module);
fs.writeFileSync(path.join(root, "audit/coverage-expansion-2026-12-31/lexical-coverage.json"), JSON.stringify({ ...coverage, pending }, null, 2));
console.log(JSON.stringify({ ...coverage, tests: keys.length }));
