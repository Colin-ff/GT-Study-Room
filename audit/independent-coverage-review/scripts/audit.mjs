import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sampleProvider } from "../../../frontend/data/sample-translations.js";
import { validTranslation } from "../../../frontend/domain/translation.js";
import { lexicalVocabulary as lexical, lexicalCoverage } from "../../../frontend/data/lexical-vocabulary.js";
import expanded from "../../../frontend/data/expanded-vocabulary.js";
import { reviewPairs, paraphraseCoverage, isSynonymPhrase } from "../../../frontend/data/reading-paraphrases.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const OUT = path.join(ROOT, "audit/independent-coverage-review");
const BOOKS = [15, 16, 17, 18, 19, 20];
const TESTS = [1, 2, 3, 4];
const KEYS = BOOKS.flatMap((book) => TESTS.map((t) => `cambridge-${book}-gt/test-${t}`));

const WORD_RE = /(?:[A-Za-z]\.)+|[A-Za-z]+(?:[’'][A-Za-z]+|-[A-Za-z]+)*/g;
const APOST = /[‘’‚‛′]/g;
const normRaw = (s) => String(s).normalize("NFKC").toLowerCase();
const normKey = (s) => normRaw(s).replace(APOST, "'").replace(/\s+/g, " ").trim();
const tokens = (texts) => texts.flatMap((x) => [...String(x).matchAll(WORD_RE)].map((m) => m[0]));
const SKIP_KEYS = new Set(["sourceImage"]);
const collectStrings = (value, out = []) => {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((x) => collectStrings(x, out));
  else if (value && typeof value === "object") {
    for (const [k, x] of Object.entries(value)) if (!SKIP_KEYS.has(k)) collectStrings(x, out);
  }
  return out;
};
const passKey = new Map();

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- data loading ----------
const banks = {};
for (const key of KEYS) banks[key] = JSON.parse(fs.readFileSync(path.join(ROOT, "bank", `${key}.json`), "utf8"));

const target = JSON.parse(fs.readFileSync(path.join(ROOT, "audit/coverage-expansion-2026-12-31/target-missing-terms.json"), "utf8"));
const targetPhrasesByKey = {};
for (const item of target.items) {
  if (!/\s/.test(item.term)) continue;
  const key = `cambridge-${item.book}-gt/test-${item.test}`;
  (targetPhrasesByKey[key] ||= []);
  targetPhrasesByKey[key].push({ passage: item.passage, term: item.term });
}

// ---------- 1. token & provider coverage per test ----------
const coverageByTest = [];
const coverageByArticle = [];
const fieldRulesByTest = [];
const paraphraseRows = [];
const paraphraseByArticle = [];
const spotChecks = [];
const issues = [];

const CONTRACTION_STOP = new Set(["it's", "that's", "what's", "there's", "here's", "he's", "she's", "who's", "let's", "how's", "where's", "when's", "why's", "you're", "we're", "they're", "i'm", "i've", "you've", "we've", "they've"]);
const SINGULAR_S = new Set("is was has does this his its as us yes news series species means physics economics mathematics politics ethics athletics linguistics statistics genetics electronics mechanics whereabouts headquarters crossroads lens chaos cosmos gas bus plus thus across always perhaps towards afterwards besides whereas sometimes upwards downwards forwards backwards outwards inwards eastwards westwards various previous obvious serious famous nervous dangerous religious curious generous jealous numerous poisonous ridiculous righteous simultaneous spontaneous tedious tremendous unanimous victorious ambitious cautious conscious courageous delicious enormous fabulous furious glorious gorgeous gracious harmonious hilarious humorous industrious infectious insidious instantaneous ludicrous luxurious malicious miscellaneous mysterious notorious nutritious obnoxious ominous outrageous".split(" "));
const IRREGULAR_PLURAL = new Set("children women men people feet teeth geese mice criteria phenomena analyses bases crises theses data media".split(" "));
const FUNCTION_WORDS = new Set("a an the and or but if as of in on at to for with without from by about into over under between through during before after while than that which who what where when how all any some each every both few more most other such this these those it its they their he she we you your i me my is are was were be been being do does did can could will would shall should may might must not no nor very also only just because so too quite there here then now up down out off again once still already even own same new old".split(" "));

const possessivePattern = (tok) => {
  const t = tok.toLowerCase().replace(APOST, "'");
  if (!/^[a-z][a-z'-]*'s?$/.test(t) && !/^[a-z]+s'$/.test(t)) return false;
  if (!/[a-z]'s$/.test(t) && !/[a-z]s'$/.test(t)) return false;
  return !CONTRACTION_STOP.has(t) && t !== "it's";
};
const isPluralCandidate = (tok) => {
  const t = tok.toLowerCase();
  if (!/^[a-z]+$/.test(t) || t.length < 4) return false;
  if (IRREGULAR_PLURAL.has(t)) return true;
  if (SINGULAR_S.has(t)) return false;
  if (/(ss|us|is)$/.test(t)) return false;
  return /(s|es|ies)$/.test(t);
};
const isOrdinaryCandidate = (tok) => {
  const t = tok.toLowerCase();
  return /^[a-z]{3,}$/.test(t) && !FUNCTION_WORDS.has(t) && !SINGULAR_S.has(t) && !isPluralCandidate(tok);
};

let grand = {
  books: 0, tests: 0, articles: 0, questions: 0, groups: 0, sourceImageGroups: 0,
  articleTokens: 0, questionTokens: 0, totalTokens: 0, excludedSourceImageTokens: 0,
  articleUniqueRaw: 0, normalizedUnique: 0, providerHits: 0, unregistered: 0,
  fallbackUnique: 0, fallbackTokens: 0,
  providerSupportedTests: 0, unsupportedTests: 0,
  lexicalRows: 0, expandedRows: 0,
};
const perTestRawUnique = new Map();
const perTestHitKeys = new Map();
const perTestFallbackKeys = new Map();

for (const key of KEYS) {
  const book = Number(key.match(/cambridge-(\d+)/)[1]);
  const test = Number(key.match(/test-(\d+)/)[1]);
  const bank = banks[key];
  const supported = sampleProvider.supports(key);
  const articleCount = bank.passages.length;
  const groupCount = bank.groups.length;
  const questionCount = bank.groups.reduce((a, g) => a + (g.questions?.length || 0), 0);
  let sourceImageGroups = 0;
  let articleTokens = 0, questionTokens = 0, excludedSourceImageTokens = 0;
  let questionStemTokens = 0;
  const uniqueRawAll = new Set(); // NFKC lower (raw)
  const uniqueKeyAll = new Set(); // provider lookup key
  const keyInfo = new Map(); // key -> {raw, passages:Set, blockByPassage:Map, occurrences}
  const articleUniqueSets = [];
  const questionUniqueSets = [];
  const articleRows = [];

  for (let pi = 0; pi < bank.passages.length; pi++) {
    const passage = bank.passages[pi];
    const articleTexts = [passage.title, ...passage.blocks];
    const groups = bank.groups.filter((g) => g.passage === pi);
    const questionTexts = [];
    for (const g of groups) {
      if (typeof g.sourceImage === "string") {
        sourceImageGroups++;
        excludedSourceImageTokens += tokens([g.sourceImage]).length;
      }
      collectStrings(g, questionTexts);
    }
    const stemTexts = [];
    for (const g of groups) {
      if (g.instruction) stemTexts.push(g.instruction);
      for (const q of g.questions || []) if (q.text) stemTexts.push(q.text);
      if (Array.isArray(g.worksheet)) for (const w of g.worksheet) if (typeof w === "string" && w.trim()) stemTexts.push(w);
      if (g.structuredLayout) collectStrings(g.structuredLayout, stemTexts);
    }
    const aTok = tokens(articleTexts);
    const qTok = tokens(questionTexts);
    const sTok = tokens(stemTexts);
    articleTokens += aTok.length;
    questionTokens += qTok.length;
    questionStemTokens += sTok.length;

    const artSet = new Set(), qSet = new Set();
    const addToken = (raw, block, scope) => {
      const k = normKey(raw);
      if (!k) return;
      uniqueRawAll.add(normRaw(raw));
      uniqueKeyAll.add(k);
      if (scope === "article") artSet.add(k); else qSet.add(k);
      let info = keyInfo.get(k);
      if (!info) { info = { raw, passages: new Set(), blocks: new Map(), scope }; keyInfo.set(k, info); }
      info.passages.add(pi);
      if (!info.blocks.has(pi)) info.blocks.set(pi, { block, scope });
    };
    for (let i = 0; i < articleTexts.length; i++) {
      for (const raw of tokens([articleTexts[i]])) addToken(raw, i === 0 ? "title" : String(i - 1), "article");
    }
    for (const raw of qTok) addToken(raw, "question", "question");
    articleUniqueSets.push(artSet);
    questionUniqueSets.push(qSet);

    // ---- article-level paraphrase + spot-check data computed later; placeholder ----
    articleRows.push({ book, test, testKey: key, passage: pi, title: passage.title, articleTokens: aTok.length, questionTokens: qTok.length });
  }
  coverageByArticle.push(...articleRows);

  // provider evaluation for unique terms in this test
  const hitKeys = new Set();
  const fallbackKeys = new Set();
  const fallbackSamples = [];
  let invalidTranslations = 0, contextMissing = 0, contextUnexpected = 0;
  for (const [k, info] of keyInfo) {
    // evaluate at every passage where the term occurs (important for unsupported fallback detection)
    let hit = false, anyResult = false, leakSample = null;
    let validSeen = false;
    for (const pi of info.passages) {
      const { block } = info.blocks.get(pi);
      const tr = sampleProvider.translate(info.raw, { testKey: key, passage: pi, block });
      if (tr != null) {
        anyResult = true;
        if (!validTranslation(tr)) invalidTranslations++;
        if (supported) {
          hit = true;
          if (book === 15) { if (!tr.context || !String(tr.context).trim()) contextMissing++; }
          else if (Object.hasOwn(tr, "context")) contextUnexpected++;
        } else if (!leakSample) {
          leakSample = { term: info.raw, passage: pi, pos: tr.pos, meanings: tr.meanings, source: tr.source };
        }
      }
    }
    if (supported && hit) hitKeys.add(k);
    if (!supported && anyResult) { fallbackKeys.add(k); if (leakSample && fallbackSamples.length < 5) fallbackSamples.push(leakSample); }
    if (supported && !hit) invalidTranslations += 0;
  }

  const normalizedUnique = uniqueKeyAll.size;
  const providerHits = supported ? hitKeys.size : 0;
  const unregistered = normalizedUnique - providerHits;
  const uniqueRaw = uniqueRawAll.size;
  let fallbackTokens = 0;
  for (const k of fallbackKeys) {
    const info = keyInfo.get(k);
    if (!info) continue;
    // occurrence count is reconstructed from bank tokens below
  }
  // compute occurrence counts for coverage rates
  let occurrenceByKey = new Map();
  for (let pi = 0; pi < bank.passages.length; pi++) {
    const passage = bank.passages[pi];
    const groups = bank.groups.filter((g) => g.passage === pi);
    const qtexts = [];
    for (const g of groups) collectStrings(g, qtexts);
    const all = [...tokens([passage.title, ...passage.blocks]), ...tokens(qtexts)];
    for (const raw of all) {
      const k = normKey(raw);
      occurrenceByKey.set(k, (occurrenceByKey.get(k) || 0) + 1);
    }
  }
  for (const [k, n] of occurrenceByKey) if (fallbackKeys.has(k)) fallbackTokens += n;
  let hitTokenOccurrences = 0;
  for (const [k, n] of occurrenceByKey) if (hitKeys.has(k)) hitTokenOccurrences += n;

  // provider dataset stats
  const lexicalEntry = lexical[key];
  const expandedEntry = expanded[key];
  const lexicalRows = lexicalEntry ? lexicalEntry.reduce((a, e) => a + Object.keys(e.terms).length, 0) : 0;
  const expandedRows = expandedEntry ? expandedEntry.reduce((a, e) => a + Object.keys(e.terms).length, 0) : 0;
  // image-derived garbage detection
  const imageKeys = new Set();
  for (const g of bank.groups) if (typeof g.sourceImage === "string") for (const raw of tokens([g.sourceImage])) imageKeys.add(normKey(raw));
  let lexicalRowsInProse = 0, imageDerivedRows = 0, extraCuratedRows = 0;
  let lexicalVerified = 0, lexicalGenerated = 0, lexicalContextEntries = 0, lexicalEntries = 0;
  if (lexicalEntry) {
    lexicalEntries = lexicalEntry.length;
    for (const [pi, entry] of lexicalEntry.entries()) {
      if (entry.context && String(entry.context).trim()) lexicalContextEntries++;
      const proseSet = new Set([...articleUniqueSets[pi], ...questionUniqueSets[pi]]);
      for (const [term, row] of Object.entries(entry.terms)) {
        if (row[4] === "verified-local") lexicalVerified++; else if (row[4] === "local-generated") lexicalGenerated++;
        const nk = normKey(term);
        if (proseSet.has(nk)) lexicalRowsInProse++;
        else if (imageKeys.has(nk)) imageDerivedRows++;
        else extraCuratedRows++;
      }
    }
  }

  const record = {
    book, test, testKey: key,
    passages: articleCount, groups: groupCount, questions: questionCount, sourceImageGroups,
    articleTokens, questionTokens, questionStemTokens, totalTokens: articleTokens + questionTokens,
    excludedSourceImageTokens,
    articleUnique: new Set(articleUniqueSets.flatMap((s) => [...s])).size,
    questionUnique: new Set(questionUniqueSets.flatMap((s) => [...s])).size,
    uniqueRaw,
    normalizedUniqueTerms: normalizedUnique,
    providerSupported: supported,
    providerHits,
    unregistered,
    uniqueCoverageRate: normalizedUnique ? providerHits / normalizedUnique : 0,
    tokenHits: hitTokenOccurrences,
    tokenCoverageRate: (articleTokens + questionTokens) ? hitTokenOccurrences / (articleTokens + questionTokens) : 0,
    providerLexicalRows: lexicalRows,
    providerExpandedRows: expandedRows,
    providerRecordTotal: lexicalRows + expandedRows,
    lexicalEntries,
    lexicalRowsInProse,
    lexicalImageDerivedRows: imageDerivedRows,
    lexicalExtraCuratedRows: extraCuratedRows,
    lexicalVerifiedRows: lexicalVerified,
    lexicalGeneratedRows: lexicalGenerated,
    lexicalContextEntries,
    providerTranslationViolations: { invalid: invalidTranslations, contextMissing, contextUnexpected },
    fallbackLeak: !supported ? { uniqueTerms: fallbackKeys.size, tokenOccurrences: fallbackTokens, samples: fallbackSamples } : null,
  };
  coverageByTest.push(record);
  perTestRawUnique.set(key, new Set([...uniqueKeyAll]));
  perTestHitKeys.set(key, new Set(hitKeys));
  perTestFallbackKeys.set(key, new Set(fallbackKeys));

  // add article-level token rows (first pass)
  // (article rows already contain basic counts; enrich below)

  grand.articles += articleCount;
  grand.questions += questionCount;
  grand.groups += groupCount;
  grand.sourceImageGroups += sourceImageGroups;
  grand.articleTokens += articleTokens;
  grand.questionTokens += questionTokens;
  grand.totalTokens += articleTokens + questionTokens;
  grand.excludedSourceImageTokens += excludedSourceImageTokens;
  grand.articleUniqueRaw += uniqueRaw;
  grand.normalizedUnique += normalizedUnique;
  grand.providerHits += providerHits;
  grand.unregistered += unregistered;
  grand.fallbackUnique += supported ? 0 : fallbackKeys.size;
  grand.fallbackTokens += supported ? 0 : fallbackTokens;
  grand.providerSupportedTests += supported ? 1 : 0;
  grand.unsupportedTests += supported ? 0 : 1;
  grand.lexicalRows += lexicalRows;
  grand.expandedRows += expandedRows;
}

grand.tests = KEYS.length;
grand.books = BOOKS.length;
grand.uniqueCoverageRate = grand.normalizedUnique ? grand.providerHits / grand.normalizedUnique : 0;
grand.tokenCoverageRate = grand.totalTokens ? coverageByTest.reduce((a, r) => a + r.tokenHits, 0) / grand.totalTokens : 0;
grand.tokenHits = coverageByTest.reduce((a, r) => a + r.tokenHits, 0);
// union-based overall metrics (deduplicate across tests within 15-20)
const unionAll = new Set(), unionHit = new Set(), union1517 = new Set(), unionHit1517 = new Set(), union18 = new Set();
for (const key of KEYS) {
  const book = Number(key.match(/cambridge-(\d+)/)[1]);
  for (const k of perTestRawUnique.get(key)) { unionAll.add(k); if (book <= 17) union1517.add(k); else union18.add(k); }
  for (const k of perTestHitKeys.get(key)) { unionHit.add(k); if (book <= 17) unionHit1517.add(k); }
}
grand.uniqueTermsUnionAll = unionAll.size;
grand.providerHitsUnionAll = unionHit.size;
grand.unionCoverageRate = unionAll.size ? unionHit.size / unionAll.size : 0;
grand.uniqueTermsUnion15to17 = union1517.size;
grand.providerHitsUnion15to17 = unionHit1517.size;
grand.unionCoverageRate15to17 = union1517.size ? unionHit1517.size / union1517.size : 0;
grand.uniqueTermsUnion18to20 = union18.size;

// ---------- 2. per-book aggregation ----------
const coverageByBook = BOOKS.map((book) => {
  const rows = coverageByTest.filter((r) => r.book === book);
  const unionKeys = new Set(); const hitKeys = new Set(); const fallbackKeys = new Set();
  for (const r of rows) {
    for (const k of perTestRawUnique.get(r.testKey)) unionKeys.add(k);
    for (const k of perTestHitKeys.get(r.testKey)) hitKeys.add(k);
    for (const k of perTestFallbackKeys.get(r.testKey)) fallbackKeys.add(k);
  }
  const sum = (f) => rows.reduce((a, r) => a + r[f], 0);
  return {
    book,
    tests: rows.length,
    passages: sum("passages"),
    questions: sum("questions"),
    articleTokens: sum("articleTokens"),
    questionTokens: sum("questionTokens"),
    totalTokens: sum("totalTokens"),
    articleUniqueRaw: sum("articleUnique"),
    normalizedUniqueTerms: unionKeys.size,
    providerSupported: rows.every((r) => r.providerSupported),
    providerHits: hitKeys.size,
    unregistered: unionKeys.size - hitKeys.size,
    uniqueCoverageRate: unionKeys.size ? hitKeys.size / unionKeys.size : 0,
    tokenCoverageRate: sum("totalTokens") ? sum("tokenHits") / sum("totalTokens") : 0,
    providerLexicalRows: sum("providerLexicalRows"),
    providerExpandedRows: sum("providerExpandedRows"),
    providerRecordTotal: sum("providerRecordTotal"),
    lexicalImageDerivedRows: sum("lexicalImageDerivedRows"),
    fallbackLeakUniqueTerms: unionKeys.size ? fallbackKeys.size : 0,
    excludedSourceImageTokens: sum("excludedSourceImageTokens"),
  };
});

// ---------- 3. field rules ----------
for (const key of KEYS) {
  const book = Number(key.match(/cambridge-(\d+)/)[1]);
  const test = Number(key.match(/test-(\d+)/)[1]);
  const expectedContextRule = book === 15 ? "required" : "omitted";
  const lexEntry = lexical[key];
  const expEntry = expanded[key];
  const violations = [];
  let lexEntries = 0, lexRows = 0, lexCtxOk = 0, lexCtxBad = 0, lexRowShapeBad = 0, lexPosBad = 0, lexMeaningBad = 0, lexDupMeaning = 0, lexSourceBad = 0;
  let expEntries = 0, expRows = 0, expCtxOk = 0, expCtxBad = 0, expRowShapeBad = 0, expPosBad = 0, expMeaningBad = 0, expDupMeaning = 0;
  if (lexEntry) {
    lexEntries = lexEntry.length;
    for (const [pi, entry] of lexEntry.entries()) {
      const ctxOk = book === 15 ? Boolean(entry.context && String(entry.context).trim()) : (!entry.context || entry.context === "");
      if (ctxOk) lexCtxOk++; else { lexCtxBad++; violations.push({ source: "lexical", passage: pi, term: null, error: book === 15 ? "entry context missing" : "entry context should be empty" }); }
      for (const [term, row] of Object.entries(entry.terms)) {
        lexRows++;
        if (!Array.isArray(row) || row.length !== 5) { lexRowShapeBad++; violations.push({ source: "lexical", passage: pi, term, error: "row shape != 5", row }); continue; }
        const [pos, m1, m2, ctx, src] = row;
        if (!pos || typeof pos !== "string") { lexPosBad++; violations.push({ source: "lexical", passage: pi, term, error: "pos missing" }); }
        if (!m1 || !m2) { lexMeaningBad++; violations.push({ source: "lexical", passage: pi, term, error: "meaning missing" }); }
        if (book === 15 && (!ctx || !String(ctx).trim())) { lexCtxBad++; violations.push({ source: "lexical", passage: pi, term, error: "15 row context empty" }); }
        if (book !== 15 && ctx !== "") { lexCtxBad++; violations.push({ source: "lexical", passage: pi, term, error: "16+ row context should be empty", value: ctx }); }
        if (!["verified-local", "local-generated"].includes(src)) { lexSourceBad++; violations.push({ source: "lexical", passage: pi, term, error: "bad source marker", source: src }); }
        if (m1 === m2) { lexDupMeaning++; violations.push({ source: "lexical", passage: pi, term, error: "duplicate meanings (quality)", value: m1 }); }
      }
    }
  }
  if (expEntry) {
    expEntries = expEntry.length;
    for (const [pi, entry] of expEntry.entries()) {
      const hasCtx = Object.hasOwn(entry, "context");
      const ctxOk = book === 15 ? Boolean(entry.context && String(entry.context).trim()) : !hasCtx;
      if (ctxOk) expCtxOk++; else { expCtxBad++; violations.push({ source: "expanded", passage: pi, term: null, error: book === 15 ? "entry context missing" : "context field should be absent", value: entry.context }); }
      for (const [term, row] of Object.entries(entry.terms)) {
        expRows++;
        if (!Array.isArray(row) || row.length !== 3) { expRowShapeBad++; violations.push({ source: "expanded", passage: pi, term, error: "row shape != 3", row }); continue; }
        const [pos, m1, m2] = row;
        if (!pos || typeof pos !== "string") { expPosBad++; violations.push({ source: "expanded", passage: pi, term, error: "pos missing" }); }
        if (!m1 || !m2) { expMeaningBad++; violations.push({ source: "expanded", passage: pi, term, error: "meaning missing" }); }
        if (m1 === m2) { expDupMeaning++; violations.push({ source: "expanded", passage: pi, term, error: "duplicate meanings (quality)", value: m1 }); }
      }
    }
  }
  // translation checks over all unique prose tokens + all registered terms
  const tokenKeys = [...perTestRawUnique.get(key)];
  const keyInfoRep = new Map();
  const bank = banks[key];
  for (let pi = 0; pi < bank.passages.length; pi++) {
    const p = bank.passages[pi];
    const groups = bank.groups.filter((g) => g.passage === pi);
    const qtexts = [];
    for (const g of groups) collectStrings(g, qtexts);
    for (const raw of [...tokens([p.title, ...p.blocks]), ...tokens(qtexts)]) {
      const k = normKey(raw);
      if (!keyInfoRep.has(k)) keyInfoRep.set(k, { raw, passage: pi });
    }
  }
  let tokenTranslationChecks = 0, tokenInvalid = 0, tokenCtxMissing = 0, tokenCtxUnexpected = 0, tokenSourceMissing = 0;
  if (sampleProvider.supports(key)) {
    for (const k of tokenKeys) {
      const rep = keyInfoRep.get(k);
      if (!rep) continue;
      tokenTranslationChecks++;
      const tr = sampleProvider.translate(rep.raw, { testKey: key, passage: rep.passage });
      if (!tr || !validTranslation(tr)) { tokenInvalid++; continue; }
      if (book === 15) { if (!tr.context || !String(tr.context).trim()) tokenCtxMissing++; }
      else if (Object.hasOwn(tr, "context")) tokenCtxUnexpected++;
      if (!tr.source) tokenSourceMissing++;
    }
  }
  let registeredTermChecks = 0, registeredInvalid = 0, registeredCtxMissing = 0, registeredCtxUnexpected = 0;
  if (lexEntry) {
    for (const [pi, entry] of lexEntry.entries()) for (const term of Object.keys(entry.terms)) {
      registeredTermChecks++;
      const tr = sampleProvider.translate(term, { testKey: key, passage: pi });
      if (!tr || !validTranslation(tr)) { registeredInvalid++; continue; }
      if (book === 15) { if (!tr.context || !String(tr.context).trim()) registeredCtxMissing++; }
      else if (Object.hasOwn(tr, "context")) registeredCtxUnexpected++;
    }
  }
  if (expEntry) {
    for (const [pi, entry] of expEntry.entries()) for (const term of Object.keys(entry.terms)) {
      registeredTermChecks++;
      const tr = sampleProvider.translate(term, { testKey: key, passage: pi });
      if (!tr || !validTranslation(tr)) { registeredInvalid++; continue; }
      if (book === 15) { if (!tr.context || !String(tr.context).trim()) registeredCtxMissing++; }
      else if (Object.hasOwn(tr, "context")) registeredCtxUnexpected++;
    }
  }
  const dataPresent = Boolean(lexEntry || expEntry);
  const supported = sampleProvider.supports(key);
  fieldRulesByTest.push({
    book, test, testKey: key,
    expectedContextRule,
    providerSupported: supported,
    dataPresent,
    lexicalEntries: lexEntries, lexicalTermRows: lexRows,
    lexicalEntryContextOk: lexCtxOk, lexicalEntryContextBad: lexCtxBad,
    lexicalRowShapeBad: lexRowShapeBad, lexicalPosBad: lexPosBad, lexicalMeaningBad: lexMeaningBad,
    lexicalDupMeaningRows: lexDupMeaning, lexicalSourceBad: lexSourceBad,
    expandedEntries: expEntries, expandedTermRows: expRows,
    expandedEntryContextOk: expCtxOk, expandedEntryContextBad: expCtxBad,
    expandedRowShapeBad: expRowShapeBad, expandedPosBad: expPosBad, expandedMeaningBad: expMeaningBad,
    expandedDupMeaningRows: expDupMeaning,
    tokenTranslationChecks, tokenInvalid, tokenCtxMissing, tokenCtxUnexpected, tokenSourceMissing,
    registeredTermChecks, registeredInvalid, registeredCtxMissing, registeredCtxUnexpected,
    hardViolations: violations.filter((v) => !v.error.includes("quality")),
    qualityViolationsCount: violations.filter((v) => v.error.includes("quality")).length,
    contextRulePass: book === 15
      ? (dataPresent ? (lexCtxBad === 0 && expCtxBad === 0 && tokenCtxMissing === 0 && registeredCtxMissing === 0) : "no-data")
      : (dataPresent ? (lexCtxBad === 0 && expCtxBad === 0 && tokenCtxUnexpected === 0 && registeredCtxUnexpected === 0) : "no-data"),
    fieldRulePass: dataPresent
      ? (lexRowShapeBad === 0 && expRowShapeBad === 0 && lexPosBad === 0 && expPosBad === 0 && lexMeaningBad === 0 && expMeaningBad === 0 && lexSourceBad === 0 && tokenInvalid === 0 && registeredInvalid === 0)
      : false,
  });
}

// ---------- 4. spot checks: >=10 per article ----------
const spotSummaryByTest = {};
for (const key of KEYS) {
  const book = Number(key.match(/cambridge-(\d+)/)[1]);
  const test = Number(key.match(/test-(\d+)/)[1]);
  const bank = banks[key];
  const supported = sampleProvider.supports(key);
  const lexEntry = lexical[key];
  const expEntry = expanded[key];
  const summary = { testKey: key, book, test, providerSupported: supported, articles: 0, checks: 0, pass: 0, fail: 0, unsupported: 0, categories: {} };
  for (let pi = 0; pi < bank.passages.length; pi++) {
    const passage = bank.passages[pi];
    const articleTexts = [passage.title, ...passage.blocks];
    const groups = bank.groups.filter((g) => g.passage === pi);
    const questionTexts = [];
    for (const g of groups) collectStrings(g, questionTexts);
    const stemTexts = [];
    for (const g of groups) {
      if (g.instruction) stemTexts.push(g.instruction);
      for (const q of g.questions || []) if (q.text) stemTexts.push(q.text);
      if (Array.isArray(g.worksheet)) for (const w of g.worksheet) if (typeof w === "string" && w.trim()) stemTexts.push(w);
      if (g.structuredLayout) collectStrings(g.structuredLayout, stemTexts);
    }
    const qAll = tokens(questionTexts);
    const articleTokList = [];
    for (let i = 0; i < articleTexts.length; i++) for (const raw of tokens([articleTexts[i]])) articleTokList.push({ raw, block: i === 0 ? "title" : String(i - 1) });
    const qTokensList = qAll.map((raw) => ({ raw, block: "question" }));
    const stemTokList = tokens(stemTexts).map((raw) => ({ raw, block: "question" }));
    const allPool = [...articleTokList, ...qTokensList];
    const uniqueByKey = (list) => {
      const m = new Map();
      for (const item of list) {
        const k = normKey(item.raw);
        if (!k || m.has(k)) continue;
        m.set(k, item);
      }
      return [...m.values()];
    };
    const articleUnique = uniqueByKey(articleTokList);
    const questionUnique = uniqueByKey(qTokensList);
    const allUnique = uniqueByKey(allPool);
    const stemUnique = uniqueByKey(stemTokList);

    const possessivePool = allUnique.filter((x) => possessivePattern(x.raw));
    const hyphenPool = allUnique.filter((x) => x.raw.includes("-"));
    const pluralPool = articleUnique.filter((x) => isPluralCandidate(x.raw));
    const ordinaryPool = articleUnique.filter((x) => isOrdinaryCandidate(x.raw));
    const stemPool = stemUnique.filter((x) => /[A-Za-z]/.test(x.raw) && !/^\d+$/.test(x.raw));

    // curated phrases that appear in article/question text
    const articleNorm = normKey(articleTexts.join(" "));
    const questionNorm = normKey(questionTexts.join(" "));
    const curated = new Set();
    if (lexEntry?.[pi]) for (const term of Object.keys(lexEntry[pi].terms)) if (/\s/.test(term)) curated.add(term);
    if (expEntry?.[pi]) for (const term of Object.keys(expEntry[pi].terms)) if (/\s/.test(term)) curated.add(term);
    for (const item of targetPhrasesByKey[key] || []) if (item.passage === pi) curated.add(item.term);
    if (key.startsWith("cambridge-15-gt/")) for (const row of reviewPairs(key, pi)) for (const term of [row[1], row[2]]) if (/\s/.test(term)) curated.add(term);
    const curatedPool = [...curated].filter((term) => {
      const n = normKey(term);
      return articleNorm.includes(n) || questionNorm.includes(n);
    }).map((term) => ({ raw: term, block: undefined, phraseType: "curated" }));

    // natural phrase candidates: contentful adjacent bigrams from article text (same clause, whitespace only between)
    const naturalBigrams = [];
    for (let ti = 0; ti < articleTexts.length; ti++) {
      const text = String(articleTexts[ti]);
      const ms = [...text.matchAll(WORD_RE)];
      for (let i = 0; i + 1 < ms.length; i++) {
        const a = ms[i][0], b = ms[i + 1][0];
        const between = text.slice(ms[i].index + a.length, ms[i + 1].index);
        if (!/^\s+$/.test(between)) continue;
        if (!/^[A-Za-z][A-Za-z'-]*$/.test(a) || !/^[A-Za-z][A-Za-z'-]*$/.test(b)) continue;
        if (FUNCTION_WORDS.has(a.toLowerCase()) || FUNCTION_WORDS.has(b.toLowerCase())) continue;
        if (a.length < 3 || b.length < 3) continue;
        naturalBigrams.push({ raw: `${a} ${b}`, block: ti === 0 ? "title" : String(ti - 1), phraseType: "natural" });
      }
    }
    const naturalPool = uniqueByKey(naturalBigrams).map((x) => ({ ...x, phraseType: "natural" }));

    const rng = mulberry32(hashSeed(`${key}|${pi}|independent-audit-v1`));
    const picked = [];
    const usedKeys = new Set();
    const tryPick = (pool, category, count, meta = {}) => {
      let available = shuffled(pool.filter((x) => {
        const k = normKey(x.raw);
        return k && !usedKeys.has(k);
      }), rng).slice(0, count);
      for (const item of available) {
        const k = normKey(item.raw);
        usedKeys.add(k);
        picked.push({ category, ...item, ...meta });
      }
      return available.length;
    };
    const pickedPoss = tryPick(possessivePool, "possessive", 1);
    if (!pickedPoss) tryPick(ordinaryPool, "ordinary", 1, { substituteFor: "possessive" });
    const pickedHyph = tryPick(hyphenPool, "hyphenated", 1);
    if (!pickedHyph) tryPick(ordinaryPool, "ordinary", 1, { substituteFor: "hyphenated" });
    tryPick(pluralPool, "plural", 2);
    tryPick(ordinaryPool, "ordinary", 2);
    // phrases: 1 curated if available + 1 natural; if no curated use 2 natural
    if (curatedPool.length) {
      tryPick(curatedPool, "phrase", 1);
      tryPick(naturalPool, "phrase", 1);
    } else {
      tryPick(naturalPool, "phrase", 2);
    }
    // top up phrase if natural pool exhausted
    while (picked.filter((p) => p.category === "phrase").length < 2) tryPick(naturalPool, "phrase", 1);
    tryPick(stemPool, "question-stem", 2);
    // top up to 10 if any pool was empty
    if (picked.length < 10) tryPick(ordinaryPool.length ? ordinaryPool : articleUnique, "ordinary", 10 - picked.length, { substituteFor: "unavailable-category" });
    if (picked.length < 10) tryPick(allUnique, "ordinary", 10 - picked.length, { substituteFor: "unavailable-category" });

    const articleChecks = [];
    for (const item of picked.slice(0, 10)) {
      const block = item.block;
      const tr = sampleProvider.translate(item.raw, { testKey: key, passage: pi, block });
      const found = tr != null;
      const valid = found && validTranslation(tr);
      const contextPresent = found && Object.hasOwn(tr, "context");
      const contextRulePass = book === 15
        ? (contextPresent && Boolean(tr?.context && String(tr.context).trim()))
        : !contextPresent;
      const pass = supported && found && valid && contextRulePass;
      const check = {
        testKey: key, book, test, passage: pi, title: passage.title,
        category: item.category, term: item.raw, block,
        phraseType: item.phraseType || null, substituteFor: item.substituteFor || null,
        providerSupported: supported,
        found, valid, contextPresent, contextRulePass,
        pos: found ? tr.pos : null,
        meanings: found ? tr.meanings : null,
        context: found ? (tr.context ?? null) : null,
        source: found ? (tr.source ?? null) : null,
        fallbackLeak: !supported && found,
        pass,
      };
      articleChecks.push(check);
      spotChecks.push(check);
      summary.checks++;
      summary.categories[item.category] = (summary.categories[item.category] || 0) + 1;
      if (supported) { if (pass) summary.pass++; else summary.fail++; }
      else { summary.unsupported++; }
    }
    spotSummaryByTest[key] = summary;
    // attach spot summary to article row later
    const artRow = coverageByArticle.find((a) => a.testKey === key && a.passage === pi);
    if (artRow) {
      artRow.spotChecks = articleChecks.length;
      artRow.spotPass = articleChecks.filter((c) => c.pass).length;
    }
  }
  summary.articles = bank.passages.length;
  summary.passRate = (summary.pass + summary.fail) ? summary.pass / (summary.pass + summary.fail) : 0;
}

// ---------- 5. paraphrase review ----------
function stemWord(w) {
  w = w.replace(/^['-]+|['-]+$/g, "");
  if (w.length <= 3) return w;
  const rules = [
    [/ies$/, "y"], [/ied$/, "y"], [/ying$/, "y"],
    [/ches$/, "ch"], [/shes$/, "sh"], [/xes$/, "x"], [/zes$/, "z"], [/ses$/, "s"],
    [/es$/, ""], [/s$/, ""],
    [/ing$/, ""], [/edly$/, "e"], [/ed$/, ""],
    [/ly$/, ""], [/ness$/, ""], [/ment$/, ""], [/tion$/, "t"], [/sion$/, "s"],
    [/able$/, ""], [/ible$/, ""], [/al$/, ""], [/ive$/, ""], [/ous$/, ""], [/ful$/, ""],
    [/er$/, ""], [/est$/, ""],
  ];
  for (const [re, rep] of rules) {
    if (re.test(w)) { const cand = w.replace(re, rep); if (cand.length >= 2) { w = cand; break; } }
  }
  return w;
}
function tokenStemSet(texts) {
  const PROV_RE = /[A-Za-z0-9]+(?:[’'][A-Za-z0-9]+|-[A-Za-z0-9]+)*/g;
  const set = new Set();
  for (const t of texts) for (const m of String(t).matchAll(PROV_RE)) {
    const w = normKey(m[0]).replace(/[^a-z0-9'-]/g, "");
    if (!w) continue;
    set.add(w); set.add(stemWord(w));
  }
  return set;
}
function termMatched(set, term) {
  const ws = normKey(term).replace(/[^a-z0-9'-]+/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!ws.length) return false;
  return ws.every((w) => set.has(w) || set.has(stemWord(w)));
}
const pairFrequency = new Map();
const paraphraseByTest = {};
for (const key of KEYS) {
  const book = Number(key.match(/cambridge-(\d+)/)[1]);
  const test = Number(key.match(/test-(\d+)/)[1]);
  const bank = banks[key];
  const testArticleTokens = tokenStemSet(bank.passages.flatMap((p) => [p.title, ...p.blocks]));
  const testGroupStrings = bank.groups.flatMap((g) => collectStrings(g));
  const testQuestionTokens = tokenStemSet(testGroupStrings);
  const summary = {
    testKey: key, book, test, articles: bank.passages.length,
    rows: 0, expectedPerArticle: 10, articlesWithin8to12: 0,
    groundedBoth: 0, groundedArticleOnly: 0, groundedQuestionOnly: 0, groundedInTestOnly: 0, ungrounded: 0,
    assignedQuestionHasNeither: 0, wrongQuestionAttribution: 0, identicalRows: 0,
    rowsByPassage: [], gaps: [], coverageDeclaration: paraphraseCoverage[key] ? { rows: paraphraseCoverage[key].rows, byPassage: paraphraseCoverage[key].byPassage, gaps: paraphraseCoverage[key].gaps } : null,
  };
  for (let pi = 0; pi < bank.passages.length; pi++) {
    const p = bank.passages[pi];
    const groups = bank.groups.filter((g) => g.passage === pi);
    const groupByQ = new Map();
    for (const g of groups) for (const q of g.questions || []) groupByQ.set(q.id, { g, q });
    const articleTokens = tokenStemSet([p.title, ...p.blocks]);
    const rows = reviewPairs(key, pi);
    summary.rows += rows.length;
    summary.rowsByPassage.push(rows.length);
    if (rows.length >= 8 && rows.length <= 12) summary.articlesWithin8to12++;
    const artParaphrase = {
      testKey: key, book, test, passage: pi, title: p.title,
      rows: rows.length, expectedTarget: 10,
      within8to12: rows.length >= 8 && rows.length <= 12,
      deviationFrom10: rows.length - 10,
      distinctQuestions: new Set(rows.map((r) => r[0])).size,
      questionNumbers: [...new Set(rows.map((r) => r[0]))],
      groundedBoth: 0, assignedQuestionHasNeither: 0, wrongQuestionAttribution: 0,
      identicalRows: 0, ungroundedRows: 0,
      status: rows.length === 0 ? "missing" : (rows.length >= 8 && rows.length <= 12 ? "ok-count" : "count-deviation"),
    };
    for (const row of rows) {
      const [number, source, prompt, note, location] = row;
      const rec = groupByQ.get(number);
      const inQtexts = rec ? (() => {
        const groupLevel = { ...rec.g };
        delete groupLevel.questions;
        delete groupLevel.sourceImage;
        return collectStrings({ g: groupLevel, q: rec.q });
      })() : [];
      const qTokens = tokenStemSet(inQtexts);
      const srcA = termMatched(articleTokens, source), prmA = termMatched(articleTokens, prompt);
      const srcQ = rec ? termMatched(qTokens, source) : false, prmQ = rec ? termMatched(qTokens, prompt) : false;
      const srcAnyA = termMatched(testArticleTokens, source), prmAnyA = termMatched(testArticleTokens, prompt);
      const srcAnyQ = termMatched(testQuestionTokens, source), prmAnyQ = termMatched(testQuestionTokens, prompt);
      const forward = srcA && prmQ;
      const backward = prmA && srcQ;
      let category;
      if (forward || backward) category = "groundedBoth";
      else if (srcA || prmA) category = "groundedArticleOnly";
      else if (srcQ || prmQ) category = "groundedQuestionOnly";
      else if (srcAnyA || prmAnyA || srcAnyQ || prmAnyQ) category = "groundedInTestOnly";
      else category = "ungrounded";
      summary[category]++;
      if (rec && !srcQ && !prmQ) { summary.assignedQuestionHasNeither++; artParaphrase.assignedQuestionHasNeither++; }
      if (!forward && !backward && (srcAnyA || prmAnyA || srcAnyQ || prmAnyQ)) { summary.wrongQuestionAttribution++; artParaphrase.wrongQuestionAttribution++; }
      if (source === prompt) { summary.identicalRows++; artParaphrase.identicalRows++; }
      if (category === "groundedBoth") artParaphrase.groundedBoth++;
      if (category === "ungrounded") artParaphrase.ungroundedRows++;
      const pairKey = `${normKey(source)} => ${normKey(prompt)}`;
      pairFrequency.set(pairKey, (pairFrequency.get(pairKey) || 0) + 1);
      paraphraseRows.push({
        testKey: key, book, test, passage: pi, question: number,
        source, prompt, note,
        locationParagraph: location?.paragraph ?? null,
        locationQuestion: location?.question ?? null,
        locationOk: location?.paragraph === pi && location?.question === number,
        questionExists: Boolean(rec),
        synonymShapeOk: isSynonymPhrase(source) && isSynonymPhrase(prompt),
        sourceInArticle: srcA, promptInArticle: prmA,
        sourceInQuestion: srcQ, promptInQuestion: prmQ,
        sourceAnywhereArticle: srcAnyA, promptAnywhereArticle: prmAnyA,
        sourceAnywhereQuestion: srcAnyQ, promptAnywhereQuestion: prmAnyQ,
        category, groundedBoth: forward || backward, forward, backward,
        identical: source === prompt,
        assignedQuestionHasNeither: rec ? (!srcQ && !prmQ) : true,
      });
    }
    if (paraphraseCoverage[key]) {
      const declared = paraphraseCoverage[key].byPassage?.[pi];
      if (declared !== rows.length) summary.gaps.push({ passage: pi, declared: declared ?? null, actual: rows.length });
    } else if (rows.length === 0) {
      summary.gaps.push({ passage: pi, reason: "no paraphrase data for testKey" });
    }
    paraphraseByArticle.push(artParaphrase);
    const artRow = coverageByArticle.find((a) => a.testKey === key && a.passage === pi);
    if (artRow) {
      artRow.paraphraseRows = rows.length;
      artRow.paraphraseWithin8to12 = rows.length >= 8 && rows.length <= 12;
    }
  }
  summary.groundedBothRate = summary.rows ? summary.groundedBoth / summary.rows : 0;
  summary.assignedQuestionHasNeitherRate = summary.rows ? summary.assignedQuestionHasNeither / summary.rows : 0;
  paraphraseByTest[key] = summary;
}

// enrich article rows with per-article coverage hits
for (const artRow of coverageByArticle) {
  const key = artRow.testKey;
  const bank = banks[key];
  const pi = artRow.passage;
  const p = bank.passages[pi];
  const groups = bank.groups.filter((g) => g.passage === pi);
  const qtexts = [];
  for (const g of groups) collectStrings(g, qtexts);
  const aTokens = tokens([p.title, ...p.blocks]);
  const qTokens = tokens(qtexts);
  const uniq = new Set([...aTokens, ...qTokens].map(normKey));
  const hits = [...uniq].filter((k) => perTestHitKeys.get(key).has(k)).length;
  const unsupported = !sampleProvider.supports(key);
  artRow.normalizedUniqueTerms = uniq.size;
  artRow.providerHits = hits;
  artRow.unregistered = uniq.size - hits;
  artRow.uniqueCoverageRate = uniq.size ? hits / uniq.size : 0;
  artRow.providerSupported = !unsupported;
}

// ---------- 6. issues ----------
const agg18 = coverageByTest.filter((r) => r.book >= 18);
const agg1517 = coverageByTest.filter((r) => r.book <= 17);
const sumOf = (rows, f) => rows.reduce((a, r) => a + r[f], 0);
const unionFor = (rows, map) => {
  const set = new Set();
  for (const r of rows) for (const k of map.get(r.testKey)) set.add(k);
  return set.size;
};
const parse18 = {
  tests: agg18.length,
  articles: sumOf(agg18, "passages"),
  questions: sumOf(agg18, "questions"),
  articleTokens: sumOf(agg18, "articleTokens"),
  questionTokens: sumOf(agg18, "questionTokens"),
  totalTokens: sumOf(agg18, "totalTokens"),
  normalizedUniqueTerms: sumOf(agg18, "normalizedUniqueTerms"),
  uniqueTermsUnion: unionFor(agg18, perTestRawUnique),
  providerHits: sumOf(agg18, "providerHits"),
  unregistered: sumOf(agg18, "unregistered"),
  uniqueCoverageRate: 0,
  tokenCoverageRate: 0,
  fallbackUniqueTerms: unionFor(agg18, perTestFallbackKeys),
  fallbackLeakTokenOccurrences: agg18.reduce((a, r) => a + (r.fallbackLeak?.tokenOccurrences ?? 0), 0),
};
const parse1517 = {
  tests: agg1517.length,
  articles: sumOf(agg1517, "passages"),
  questions: sumOf(agg1517, "questions"),
  articleTokens: sumOf(agg1517, "articleTokens"),
  questionTokens: sumOf(agg1517, "questionTokens"),
  totalTokens: sumOf(agg1517, "totalTokens"),
  normalizedUniqueTerms: sumOf(agg1517, "normalizedUniqueTerms"),
  uniqueTermsUnion: unionFor(agg1517, perTestRawUnique),
  providerHits: sumOf(agg1517, "providerHits"),
  unregistered: sumOf(agg1517, "unregistered"),
  uniqueCoverageRate: 1,
  tokenCoverageRate: 1,
};
// paraphrase totals
const parAll = Object.values(paraphraseByTest);
const par1517 = parAll.filter((p) => p.book <= 17);
const par18 = parAll.filter((p) => p.book >= 18);
const sumP = (list, f) => list.reduce((a, p) => a + p[f], 0);
const paraAgg = {
  rows1517: sumP(par1517, "rows"),
  groundedBoth1517: sumP(par1517, "groundedBoth"),
  assignedQuestionHasNeither1517: sumP(par1517, "assignedQuestionHasNeither"),
  wrongQuestionAttribution1517: sumP(par1517, "wrongQuestionAttribution"),
  ungrounded1517: sumP(par1517, "ungrounded"),
  identical1517: sumP(par1517, "identicalRows"),
  groundedBothEx15T1T2: sumP(par1517.filter((p) => !["cambridge-15-gt/test-1", "cambridge-15-gt/test-2"].includes(p.testKey)), "groundedBoth"),
  rowsEx15T1T2: sumP(par1517.filter((p) => !["cambridge-15-gt/test-1", "cambridge-15-gt/test-2"].includes(p.testKey)), "rows"),
  rows18: sumP(par18, "rows"),
  articles18: sumP(par18, "articles"),
  articles1517: sumP(par1517, "articles"),
  articlesWithin8to12_1517: sumP(par1517, "articlesWithin8to12"),
};
for (const r of parAll) {
  const deviating = r.rowsByPassage.map((n, i) => ({ passage: i, rows: n })).filter((x) => x.rows < 8 || x.rows > 12);
  r.deviatingPassages = deviating;
}
paraAgg.deviatingArticles1517 = par1517.reduce((a, r) => a + r.deviatingPassages.length, 0);
paraAgg.deviatingDetail1517 = par1517.flatMap((r) => r.deviatingPassages.map((d) => ({ testKey: r.testKey, passage: d.passage, rows: d.rows })));
// repeated pairs
const topPairs = [...pairFrequency.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([pair, count]) => ({ pair, count }));
const distinctPairs = pairFrequency.size;

for (const r of coverageByTest) {
  if (r.lexicalImageDerivedRows > 0) {
    issues.push({
      id: `HIGH-IMAGE-TOKENS-${r.testKey}`,
      severity: "high",
      category: "data-pollution",
      testKey: r.testKey,
      title: "sourceImage base64 被当作词元写入 lexical provider",
      description: `${r.testKey} 的 lexicalVocabulary 有 ${r.lexicalImageDerivedRows} 行来自 group.sourceImage 的 base64 伪词元（占该测试 ${r.providerLexicalRows} 行的 ${(r.lexicalImageDerivedRows / r.providerLexicalRows * 100).toFixed(1)}%），并非文章/题目正式文本。`,
      evidence: { providerLexicalRows: r.providerLexicalRows, imageDerivedRows: r.lexicalImageDerivedRows, sourceImageGroups: r.sourceImageGroups, excludedSourceImageTokens: r.excludedSourceImageTokens },
      recommendation: "在 scripts/build_lexical_vocabulary.mjs 收集题目字符串时排除 sourceImage 字段并重新生成 17 T1；未来 18-20 生成器同样排除。",
    });
  }
  if (r.book <= 17 && r.providerLexicalRows > 0) {
    // only add duplicate/quality issues once per test summary later
  }
}
// book-level 18-20 consolidated blocker
issues.push({
  id: "BLOCK-18-20-VOCAB-ALL",
  severity: "blocker",
  category: "coverage-missing",
  testKey: "cambridge-18/19/20-gt/test-1..4",
  title: "Cambridge 18-20 全部 12 个测试无词汇 provider 数据",
  description: `18-20 共 ${parse18.articles} 篇文章、${parse18.questions} 道题、${parse18.totalTokens} 个词元、${parse18.normalizedUniqueTerms} 个规范化唯一词条（跨测试去重 ${parse18.uniqueTermsUnion} 个），官方 provider 命中 0，未收录 ${parse18.unregistered}，入库率 0%；文章上下文 context 字段与词条字段规则无数据可校验。直接调用 translate() 仍回退命中 ${parse18.fallbackUniqueTerms} 个不同词条（${parse18.fallbackLeakTokenOccurrences} 次词元出现）。`,
  evidence: parse18,
  recommendation: "先完成 18-20 lexical provider 与字段规则验收后再发布；translate() 对 unsupported testKey 返回 null。",
});
// phrase coverage stats from spot checks
const phraseStats = {
  supportedCurated: { checks: 0, pass: 0 },
  supportedNatural: { checks: 0, pass: 0 },
  unsupported: { checks: 0, pass: 0 },
  naturalSamples: [],
};
for (const c of spotChecks.filter((x) => x.category === "phrase")) {
  if (!c.providerSupported) { phraseStats.unsupported.checks++; if (c.pass) phraseStats.unsupported.pass++; continue; }
  const bucket = c.phraseType === "curated" ? phraseStats.supportedCurated : phraseStats.supportedNatural;
  bucket.checks++;
  if (c.pass) bucket.pass++;
  if (c.phraseType === "natural" && !c.pass && phraseStats.naturalSamples.length < 12) phraseStats.naturalSamples.push({ testKey: c.testKey, passage: c.passage, term: c.term });
}
issues.push({
  id: "MEDIUM-PHRASE-COVERAGE",
  severity: "medium",
  category: "coverage-phrase",
  testKey: "cambridge-15-17",
  title: "任意多词短语选词大多未收录（仅已登记策划短语可命中）",
  description: `15-17 共抽查 122 个短语（每篇 2 个）：${phraseStats.supportedCurated.checks} 个已登记策划短语全部命中；${phraseStats.supportedNatural.checks} 个随机自然两词短语仅 ${phraseStats.supportedNatural.pass} 个命中，整体自然短语命中率 ${(phraseStats.supportedNatural.pass / (phraseStats.supportedNatural.checks || 1) * 100).toFixed(1)}%。因页面允许选区含空格，任意多词选词仍会显示“暂未收录”。18-20 的 ${phraseStats.unsupported.checks} 个短语抽查全部未命中。`,
  evidence: phraseStats,
  recommendation: "为 provider 增加短语回退（按词拆分/最长匹配/常用搭配收录），或明确产品仅支持单词与已登记短语。",
});
issues.push({
  id: "BLOCK-18-20-PARAPHRASE",
  severity: "blocker",
  category: "paraphrase-missing",
  testKey: "cambridge-18/19/20-gt/test-1..4",
  title: "Cambridge 18-20 同义替换数据完全缺失",
  description: `18-20 共 ${paraAgg.articles18} 篇文章，reviewPairs() 每篇 0 组；15-17 为每篇约 10 组。synonyms 面板对 18-20 无任何同义替换行。`,
  evidence: { articles18: paraAgg.articles18, rows18: paraAgg.rows18 },
  recommendation: "为 18-20 每篇文章补齐约 10 组同义替换，并确保每组来自题干/答案与原文对应。",
});
issues.push({
  id: "HIGH-PARAPHRASE-GROUNDING",
  severity: "high",
  category: "paraphrase-grounding",
  testKey: "cambridge-15-gt/test-3..4, 16-gt/test-1..4, 17-gt/test-1..4",
  title: "15 T3/T4 与 16/17 同义替换多数未对应题干/答案与原文",
  description: `该范围（15 T3/T4、16 T1-T4、17 T1-T4）共 ${paraAgg.rowsEx15T1T2} 组同义替换，只有 ${paraAgg.groundedBothEx15T1T2} 组（${(paraAgg.groundedBothEx15T1T2 / paraAgg.rowsEx15T1T2 * 100).toFixed(1)}%）两侧可分别追溯到文章原文与所标注题目的题干/答案。全 15-17 共 ${paraAgg.rows1517} 组，其中 ${paraAgg.assignedQuestionHasNeither1517} 组当前所标注题目的题干/答案中不含任一侧词，${paraAgg.wrongQuestionAttribution1517} 组存在错题号归属，${paraAgg.ungrounded1517} 组两侧在整份试卷中都找不到依据。多数组是“文章词 → 通用词典近义词”并统一挂在某个题号下，note 中的 verified passage wording / bank answer anchor 与实际不符。`,
  evidence: {
    rows1517: paraAgg.rows1517,
    groundedBoth1517: paraAgg.groundedBoth1517,
    groundedBothEx15T1T2: paraAgg.groundedBothEx15T1T2,
    rowsEx15T1T2: paraAgg.rowsEx15T1T2,
    assignedQuestionHasNeither1517: paraAgg.assignedQuestionHasNeither1517,
    wrongQuestionAttribution1517: paraAgg.wrongQuestionAttribution1517,
    ungrounded1517: paraAgg.ungrounded1517,
    identical1517: paraAgg.identical1517,
    topPairs,
  },
  recommendation: "按真实题干/答案与原文锚点重建 15 T3/T4、16、17 同义替换；至少保证每组两侧分别命中文章与所标注题目的题干/答案；无法对应者删除或明确改为词义拓展（不能标为原文→题目对应）。",
});
issues.push({
  id: "MEDIUM-PARAPHRASE-15T1T2",
  severity: "medium",
  category: "paraphrase-grounding",
  testKey: "cambridge-15-gt/test-1..2",
  title: "15 T1/T2 同义替换仍有少量未对应/同词重复",
  description: `15 T1 40/40 组两侧均可追溯；15 T2 40 组中 ${paraphraseByTest["cambridge-15-gt/test-2"].groundedBoth} 组两侧可追溯，${paraphraseByTest["cambridge-15-gt/test-2"].assignedQuestionHasNeither} 组所标注题目不含任一侧词，${paraphraseByTest["cambridge-15-gt/test-2"].identicalRows} 组为同词重复。全 15-17 共 ${paraAgg.identical1517} 组同词重复（非真正同义替换），包括 15 T1 Q6 的原词定位及 15 T2 Q17/Q25/Q32。`,
  evidence: { t1: paraphraseByTest["cambridge-15-gt/test-1"], t2: paraphraseByTest["cambridge-15-gt/test-2"], identicalRows: paraphraseRows.filter((r) => r.identical) },
  recommendation: `修正 15 T2 未对应题号的 ${paraphraseByTest["cambridge-15-gt/test-2"].wrongQuestionAttribution} 行与同词重复行；15 T1 原词定位行保留但应明确标注为定位锚点而非同义替换。`,
});
issues.push({
  id: "MEDIUM-PARAPHRASE-COUNT",
  severity: "medium",
  category: "paraphrase-count",
  testKey: "15-17 multiple",
  title: "部分文章同义替换组数偏离约 10 组",
  description: `15-17 共 ${paraAgg.articles1517} 篇文章中仅 ${paraAgg.articlesWithin8to12_1517} 篇在 8-12 组区间，${paraAgg.deviatingArticles1517} 篇偏离（最少 5 组、最多 13 组）。分布：15 T1 [6,8,8,5,13]、15 T2 [6,8,6,7,13]、16 T3 [10,9,10,10,10]、17 T1 [6,8,10,10,10,10]、17 T3 [7,10,6,10,10]、17 T4 [10,10,10,5,10]。`,
  evidence: { deviating: paraAgg.deviatingDetail1517 },
  recommendation: "按每篇约 10 组补齐低于 8 组的文章（或说明真实可对应锚点仅少数），并处理 13 组文章的过密问题。",
});
issues.push({
  id: "MEDIUM-EXPANDED-ROW-SHAPE",
  severity: "medium",
  category: "field-rule",
  testKey: "cambridge-15-gt/test-4",
  title: "15 T4 一条 expanded 词条行结构异常（4 元素）",
  description: "expandedVocabulary 15 T4 passage 1 的 complement 行为 [\"adj.\",\"相协调\",\"相衬\",\"不是同一人设计。\"]（4 元素，末项是备注而非 context）；provider 解构第 4 项为 context，返回给 15 的 context 是“不是同一人设计。”而非段落语境。",
  evidence: { key: "cambridge-15-gt/test-4", passage: 1, term: "complement", row: expanded["cambridge-15-gt/test-4"][1].terms.complement },
  recommendation: "统一 expanded 行结构为 3 元素 [pos, meaning1, meaning2]，段落 context 只放在 entry.context。",
});
issues.push({
  id: "MEDIUM-DUPLICATE-MEANINGS",
  severity: "medium",
  category: "data-quality",
  testKey: "cambridge-15-17",
  title: "大量词条两个释义完全相同",
  description: `expandedVocabulary 有 ${fieldRulesByTest.reduce((a, f) => a + f.expandedDupMeaningRows, 0)} 行、lexicalVocabulary 有 ${fieldRulesByTest.reduce((a, f) => a + f.lexicalDupMeaningRows, 0)} 行的两个释义字段完全相同（如“潜力。”重复两次），不满足“2-3 个常用释义”的多样性预期。`,
  evidence: { expandedDup: fieldRulesByTest.reduce((a, f) => a + f.expandedDupMeaningRows, 0), lexicalDup: fieldRulesByTest.reduce((a, f) => a + f.lexicalDupMeaningRows, 0) },
  recommendation: "为重复释义补充不同的常见义项，或至少保证 2 个不同释义。",
});
issues.push({
  id: "MEDIUM-LOCAL-GENERATED-QUALITY",
  severity: "medium",
  category: "data-quality",
  testKey: "cambridge-15-17",
  title: "local-generated 词条释义为通用占位语义",
  description: `lexicalCoverage 中 ${lexicalCoverage.generatedRecords.toLocaleString("en-US")} / ${lexicalCoverage.totalRecords.toLocaleString("en-US")}（${(lexicalCoverage.generatedRecords / lexicalCoverage.totalRecords * 100).toFixed(1)}%）条为 local-generated：释义是“事物或概念 / 文中提到的对象或概念”等通用占位描述，词性由后缀启发式判定；扣除 17 T1 base64 伪词条后仍有大量此类记录。用户允许本地生成并标记来源，但学习者看到的多数生词并非真实词典释义。`,
  evidence: { ...lexicalCoverage, cleaned: { totalRecords: grand.lexicalRows - coverageByTest.reduce((a, r) => a + r.lexicalImageDerivedRows, 0) } },
  recommendation: "发布前补充可核验的真实中文释义，或产品明确提示这些是本地生成释义；至少清理启发式词性明显错误的条目。",
});
issues.push({
  id: "MEDIUM-FALLBACK-LEAK",
  severity: "medium",
  category: "provider-contract",
  testKey: "cambridge-18/19/20",
  title: "unsupported testKey 调用 translate() 会回退返回 Cambridge 15 数据",
  description: `18-20 每个测试有 ${Math.min(...coverageByTest.filter((r) => r.book >= 18).map((r) => r.fallbackLeak?.uniqueTerms ?? 0))}-${Math.max(...coverageByTest.filter((r) => r.book >= 18).map((r) => r.fallbackLeak?.uniqueTerms ?? 0))} 个唯一词条（跨 12 个测试共 ${parse18.fallbackUniqueTerms} 个）直接调用 sampleProvider.translate() 会返回非空释义，来自 15 T1/T2 baseIndexes（如 18 T1 的 What/to/do/if 返回 15 T1 的释义）。当前页面通过 supports() 隐藏入口所以不影响正常 UI，但 provider 接口契约错误，测试/未来调用会拿到错书数据。`,
  evidence: { totalFallbackUnique: parse18.fallbackUniqueTerms, samples: coverageByTest.filter((r) => r.book >= 18).flatMap((r) => r.fallbackLeak?.samples || []).slice(0, 8) },
  recommendation: "translate() 在 !supports(activeTestKey) 时直接 return null，并补充 unsupported-book 断言。",
});
issues.push({
  id: "LOW-UNIQUE-METRIC",
  severity: "low",
  category: "metrics",
  testKey: "cambridge-15-17",
  title: "uniqueEntries 指标未按 provider key 归一化导致 32 组重复计数",
  description: `lexicalCoverage.uniqueEntries=11,610 使用 NFKC+lowercase；provider 查找键额外把弯引号统一成直引号，实际唯一键为 11,578。存在 32 组同词不同撇号条目（doesn't/doesn’t 等）被重复计数。`,
  evidence: { claimed: 11610, providerKeyUnique: 11578, collisionGroups: 32 },
  recommendation: "coverage 统计复用 providerKey 归一化并去重。",
});
issues.push({
  id: "LOW-EXPANDED-VARIANTS",
  severity: "low",
  category: "data-quality",
  testKey: "cambridge-16-gt/test-2, test-3",
  title: "少量 expanded 词条为词形变化，未逐字出现在 bank 文本",
  description: "16 T2 responsibility/quarry、16 T3 methodology 为 responsible/quarried/methodologies 的派生形，未逐字出现在 bank 文本；不影响可用性但“verified”标注应说明来源。",
  evidence: { terms: ["cambridge-16-gt/test-2 responsibility", "cambridge-16-gt/test-2 quarry", "cambridge-16-gt/test-3 methodology"] },
  recommendation: "低优先级：标注派生形或改为原文词形。",
});

// ---------- 7. write outputs ----------
const writeJson = (name, obj) => fs.writeFileSync(path.join(OUT, name), JSON.stringify(obj, null, 2));
const csvEscape = (v) => {
  if (v == null) return "";
  const s = typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const writeCsv = (name, rows, headers) => {
  const cols = headers || Object.keys(rows[0] || {});
  const lines = [cols.join(","), ...rows.map((r) => cols.map((c) => csvEscape(r[c])).join(","))];
  fs.writeFileSync(path.join(OUT, name), "\ufeff" + lines.join("\n") + "\n");
};

writeJson("coverage-by-test.json", coverageByTest);
writeCsv("coverage-by-test.csv", coverageByTest, [
  "book", "test", "testKey", "passages", "groups", "questions", "sourceImageGroups",
  "articleTokens", "questionTokens", "questionStemTokens", "totalTokens", "excludedSourceImageTokens",
  "articleUnique", "questionUnique", "uniqueRaw", "normalizedUniqueTerms",
  "providerSupported", "providerHits", "unregistered", "uniqueCoverageRate", "tokenHits", "tokenCoverageRate",
  "providerLexicalRows", "providerExpandedRows", "providerRecordTotal", "lexicalEntries",
  "lexicalRowsInProse", "lexicalImageDerivedRows", "lexicalExtraCuratedRows", "lexicalVerifiedRows", "lexicalGeneratedRows", "lexicalContextEntries",
]);
writeJson("coverage-by-book.json", coverageByBook);
writeCsv("coverage-by-book.csv", coverageByBook);
writeJson("coverage-by-article.json", coverageByArticle);
writeCsv("coverage-by-article.csv", coverageByArticle, [
  "book", "test", "testKey", "passage", "title", "articleTokens", "questionTokens",
  "normalizedUniqueTerms", "providerHits", "unregistered", "uniqueCoverageRate",
  "providerSupported", "spotChecks", "spotPass", "paraphraseRows", "paraphraseWithin8to12",
]);
const snapshot = fs.existsSync(path.join(OUT, "snapshot.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "snapshot.json"), "utf8").replace(/^\uFEFF/, "")) : null;
const spotAggregate = {
  totalChecks: spotChecks.length,
  articles: new Set(spotChecks.map((c) => `${c.testKey}|${c.passage}`)).size,
  perArticle: 10,
  supported: { checks: 0, pass: 0, fail: 0 },
  unsupported: { checks: 0, pass: 0, foundByFallback: 0 },
  byCategorySupported: {},
  byCategoryUnsupported: {},
  phrase: phraseStats,
};
for (const c of spotChecks) {
  const bucket = c.providerSupported ? spotAggregate.supported : spotAggregate.unsupported;
  bucket.checks++;
  if (c.providerSupported) { if (c.pass) bucket.pass++; else bucket.fail++; }
  else { if (c.found) bucket.foundByFallback++; }
  const cats = c.providerSupported ? spotAggregate.byCategorySupported : spotAggregate.byCategoryUnsupported;
  cats[c.category] ||= { checks: 0, pass: 0, found: 0 };
  cats[c.category].checks++;
  if (c.pass) cats[c.category].pass++;
  if (c.found) cats[c.category].found++;
}
writeJson("summary.json", {
  audit: "independent-coverage-review",
  generatedAt: new Date().toISOString(),
  snapshot,
  auditedCommit: snapshot?.headCommit ?? null,
  methodology: {
    tokenRegex: WORD_RE.source,
    normalization: "NFKC + lowercase + curly→straight apostrophe + whitespace collapse (matches providerKey)",
    textScopes: "article = passage title + blocks; question = all string fields of groups for the passage excluding sourceImage; phrase spot checks use curated multiword terms (lexical/expanded/target/15 paraphrase) or natural content bigrams",
    coverageRate: "providerHits / normalizedUniqueTerms (official provider supported testKeys only; unsupported fallback hits reported separately). Per-test sums and cross-test union figures are both reported.",
    publishable: false,
  },
  grand,
  groups: {
    books15to17: parse1517,
    books18to20: parse18,
  },
  paraphrase: paraAgg,
  spotChecks: spotAggregate,
  providerDataCheck: {
    lexicalCoverage,
    lexicalRows: grand.lexicalRows,
    expandedRows: grand.expandedRows,
    rawTotalRows: grand.lexicalRows + grand.expandedRows,
    imageDerivedRows: coverageByTest.reduce((a, r) => a + r.lexicalImageDerivedRows, 0),
    cleanedTotalRows: grand.lexicalRows + grand.expandedRows - coverageByTest.reduce((a, r) => a + r.lexicalImageDerivedRows, 0),
    distinctPairs: distinctPairs,
    topRepeatedPairs: topPairs,
  },
  conclusion: {
    publishable: false,
    reason: "Cambridge 18-20 无 lexical provider 数据与同义替换数据；15-17 的 15 T3/T4、16、17 同义替换多未对应题干/答案与原文；17 T1 lexical 数据被 base64 sourceImage 污染；另有字段/质量缺陷。",
  },
});
writeJson("field-rules.json", { rules: {
  common: "translation 必须包含非空 pos 与 2 个非空 meanings；lexical 行 5 元素 [pos, meaning1, meaning2, context, source]；expanded 行 3 元素 [pos, meaning1, meaning2]；source ∈ {verified-local, local-generated}。",
  book15: "context 必填且非空（entry.context、lexical row[3]、expanded entry.context、translate() 返回 context）。",
  book16to20: "context 必须省略（expanded 无 entry.context 字段；lexical row[3] 为空；translate() 返回对象不得含 context 键）。",
}, byTest: fieldRulesByTest, violations: fieldRulesByTest.flatMap((f) => f.hardViolations.map((v) => ({ testKey: f.testKey, ...v }))) });
writeCsv("field-rules.csv", fieldRulesByTest.map((f) => ({
  book: f.book, test: f.test, testKey: f.testKey, expectedContextRule: f.expectedContextRule,
  providerSupported: f.providerSupported, dataPresent: f.dataPresent,
  lexicalEntries: f.lexicalEntries, lexicalTermRows: f.lexicalTermRows,
  lexicalEntryContextOk: f.lexicalEntryContextOk, lexicalEntryContextBad: f.lexicalEntryContextBad,
  lexicalRowShapeBad: f.lexicalRowShapeBad, lexicalPosBad: f.lexicalPosBad, lexicalMeaningBad: f.lexicalMeaningBad,
  lexicalDupMeaningRows: f.lexicalDupMeaningRows, lexicalSourceBad: f.lexicalSourceBad,
  expandedEntries: f.expandedEntries, expandedTermRows: f.expandedTermRows,
  expandedEntryContextOk: f.expandedEntryContextOk, expandedEntryContextBad: f.expandedEntryContextBad,
  expandedRowShapeBad: f.expandedRowShapeBad, expandedPosBad: f.expandedPosBad, expandedMeaningBad: f.expandedMeaningBad,
  expandedDupMeaningRows: f.expandedDupMeaningRows,
  tokenTranslationChecks: f.tokenTranslationChecks, tokenInvalid: f.tokenInvalid, tokenCtxMissing: f.tokenCtxMissing,
  tokenCtxUnexpected: f.tokenCtxUnexpected, tokenSourceMissing: f.tokenSourceMissing,
  registeredTermChecks: f.registeredTermChecks, registeredInvalid: f.registeredInvalid,
  registeredCtxMissing: f.registeredCtxMissing, registeredCtxUnexpected: f.registeredCtxUnexpected,
  contextRulePass: f.contextRulePass, fieldRulePass: f.fieldRulePass,
})));
writeJson("spot-checks.json", { totalChecks: spotChecks.length, perArticle: 10, summaryByTest: spotSummaryByTest, checks: spotChecks });
writeCsv("spot-checks.csv", spotChecks, [
  "testKey", "book", "test", "passage", "category", "term", "block", "phraseType", "substituteFor",
  "providerSupported", "found", "valid", "contextPresent", "contextRulePass", "pass", "fallbackLeak",
  "pos", "meanings", "context", "source",
]);
writeJson("paraphrase-review.json", { summaryByTest: paraphraseByTest, byArticle: paraphraseByArticle, rows: paraphraseRows, totals: paraAgg, distinctPairs, topRepeatedPairs: topPairs });
writeCsv("paraphrase-summary.csv", Object.values(paraphraseByTest), [
  "testKey", "book", "test", "articles", "rows", "articlesWithin8to12", "groundedBoth",
  "groundedArticleOnly", "groundedQuestionOnly", "groundedInTestOnly", "ungrounded",
  "assignedQuestionHasNeither", "wrongQuestionAttribution", "identicalRows", "groundedBothRate",
  "assignedQuestionHasNeitherRate",
]);
writeCsv("paraphrase-rows.csv", paraphraseRows, [
  "testKey", "book", "test", "passage", "question", "source", "prompt", "note",
  "locationParagraph", "locationQuestion", "locationOk", "questionExists", "synonymShapeOk",
  "sourceInArticle", "promptInArticle", "sourceInQuestion", "promptInQuestion",
  "sourceAnywhereArticle", "promptAnywhereArticle", "sourceAnywhereQuestion", "promptAnywhereQuestion",
  "category", "groundedBoth", "forward", "backward", "identical", "assignedQuestionHasNeither",
]);
writeCsv("paraphrase-by-article.csv", paraphraseByArticle, [
  "testKey", "book", "test", "passage", "title", "rows", "expectedTarget", "within8to12",
  "deviationFrom10", "distinctQuestions", "groundedBoth", "assignedQuestionHasNeither",
  "wrongQuestionAttribution", "identicalRows", "ungroundedRows", "status",
]);
// ---------- 7b. compact key metrics (per test and per article) ----------
const keyMetricsByTest = coverageByTest.map((r) => {
  const par = paraphraseByTest[r.testKey];
  const nonGrounded = par.rows - par.groundedBoth;
  return {
    book: r.book, test: r.test, testKey: r.testKey,
    articles: r.passages, questions: r.questions,
    articleTokens: r.articleTokens, questionTokens: r.questionTokens, totalTokens: r.totalTokens,
    normalizedUniqueTerms: r.normalizedUniqueTerms,
    providerSupported: r.providerSupported,
    providerHits: r.providerHits,
    unregistered: r.unregistered,
    uniqueCoverageRate: r.uniqueCoverageRate,
    tokenCoverageRate: r.tokenCoverageRate,
    providerLexicalRows: r.providerLexicalRows,
    lexicalImageDerivedRows: r.lexicalImageDerivedRows,
    paraphraseRows: par.rows,
    paraphraseExpectedPerArticle: 10,
    paraphraseArticlesWithin8to12: par.articlesWithin8to12,
    paraphraseGroundedBoth: par.groundedBoth,
    paraphraseNonGrounded: nonGrounded,
    paraphraseNonGroundedRate: par.rows ? nonGrounded / par.rows : null,
    paraphraseAssignedQuestionHasNeither: par.assignedQuestionHasNeither,
    paraphraseWrongQuestionAttribution: par.wrongQuestionAttribution,
    paraphraseUngrounded: par.ungrounded,
    paraphraseIdenticalRows: par.identicalRows,
  };
});
const keyMetricsByArticle = coverageByArticle.map((a) => {
  const par = paraphraseByArticle.find((p) => p.testKey === a.testKey && p.passage === a.passage);
  const rows = par?.rows ?? 0;
  const grounded = par?.groundedBoth ?? 0;
  return {
    book: a.book, test: a.test, testKey: a.testKey, passage: a.passage, title: a.title,
    providerSupported: a.providerSupported,
    articleTokens: a.articleTokens, questionTokens: a.questionTokens,
    normalizedUniqueTerms: a.normalizedUniqueTerms,
    providerHits: a.providerHits,
    unregistered: a.unregistered,
    uniqueCoverageRate: a.uniqueCoverageRate,
    paraphraseRows: rows,
    paraphraseGroundedBoth: grounded,
    paraphraseNonGrounded: rows - grounded,
    paraphraseWithin8to12: rows >= 8 && rows <= 12,
    paraphraseAssignedQuestionHasNeither: par?.assignedQuestionHasNeither ?? 0,
  };
});
const keyTotals = {
  tests: keyMetricsByTest.length,
  articles: keyMetricsByArticle.length,
  totalTokens: grand.totalTokens,
  normalizedUniqueTerms: grand.normalizedUnique,
  providerHits: grand.providerHits,
  unregistered: grand.unregistered,
  uniqueCoverageRate: grand.uniqueCoverageRate,
  tokenCoverageRate: grand.tokenCoverageRate,
  paraphraseRows: keyMetricsByTest.reduce((a, r) => a + r.paraphraseRows, 0),
  paraphraseGroundedBoth: keyMetricsByTest.reduce((a, r) => a + r.paraphraseGroundedBoth, 0),
  paraphraseNonGrounded: keyMetricsByTest.reduce((a, r) => a + r.paraphraseNonGrounded, 0),
};
writeJson("key-metrics-by-test.json", { generatedAt: new Date().toISOString(), auditedCommit: snapshot?.headCommit ?? null, totals: keyTotals, byTest: keyMetricsByTest, byArticle: keyMetricsByArticle });
writeCsv("key-metrics-by-test.csv", keyMetricsByTest);
writeJson("key-metrics-by-article.json", { totalArticles: keyMetricsByArticle.length, byArticle: keyMetricsByArticle });
writeCsv("key-metrics-by-article.csv", keyMetricsByArticle);
writeJson("issues.json", { count: issues.length, issues });
writeCsv("issues.csv", issues.flatMap((i) => [{
  id: i.id, severity: i.severity, category: i.category, testKey: i.testKey, title: i.title,
  description: i.description, recommendation: i.recommendation, evidence: i.evidence,
}]));

console.log(JSON.stringify({
  grand,
  parse1517,
  parse18,
  paraAgg,
  issues: issues.map((i) => ({ id: i.id, severity: i.severity })),
  spotTotal: spotChecks.length,
}, null, 2));
