import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { common, supplements } from "../frontend/data/reading-terms.js";
import { localVerifiedLexicon } from "../frontend/data/local-verified-lexicon.js";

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
  if (value && records[key]?.[passage]) records[key][passage].set(value, null);
};
const addText = (key, passage, text) => {
  for (const token of String(text || "").match(words) || []) addToken(key, passage, token);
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
for (const table of supplements) addVerifiedTable(table);
for (const passages of Object.values(expanded)) for (const entry of passages) addVerifiedTable(entry.terms);

const output = {};
let candidateRecords = 0;
let totalRecords = 0;
let verifiedRecords = 0;
let unregisteredRecords = 0;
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
