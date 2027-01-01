const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('marked Cambridge 15 QA spans resolve locally or follow numeric skip rules', async () => {
  const report = JSON.parse(fs.readFileSync('audit/vocabulary-coverage-2026-12-31/marked-spans.json', 'utf8'));
  const { sampleProvider } = await import('../frontend/data/sample-translations.js');
  const { validTranslation } = await import('../frontend/domain/translation.js');
  for (const item of report.markedSpans) {
    const translation = sampleProvider.translate(item.text, {
      testKey: item.testKey, passage: item.passage, block: item.block,
    });
    if (item.status === 'skipped-numeric') assert.match(item.text, /^\d+$/);
    else assert.ok(validTranslation(translation), `${item.testKey} p${item.passage} ${item.text}`);
  }
  assert.deepEqual(report.unregistered, []);
});

test('all Cambridge 15 review rows are bounded word or phrase mappings', async () => {
  const { reviewPairs, isSynonymPhrase } = await import('../frontend/data/reading-paraphrases.js');
  for (const testKey of ['cambridge-15-gt/test-1', 'cambridge-15-gt/test-2']) {
    const rows = Array.from({ length: 5 }, (_, passage) => reviewPairs(testKey, passage)).flat();
    assert.equal(rows.length, 40);
    assert.deepEqual(rows.map(([number]) => number), Array.from({ length: 40 }, (_, i) => i + 1));
    for (const [, source, paraphrase] of rows) {
      assert.equal(isSynonymPhrase(source), true, source);
      assert.equal(isSynonymPhrase(paraphrase), true, paraphrase);
      assert.doesNotMatch(source, /[.!?,:;\[\]\n]/);
      assert.doesNotMatch(paraphrase, /[.!?,:;\[\]\n]/);
    }
  }
});

test('manual synonyms share built-in shape and reject sentence-sized entries', async () => {
  const { createNotebookRepository } = await import('../frontend/data/notebook-repository.js');
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)) };
  const repo = createNotebookRepository(storage);
  assert.throws(() => repo.addSynonym('cambridge-15-gt/test-2', 0, [null, 'This is an entire sentence.', 'It should never be listed.']), /Invalid synonym/);
  repo.addSynonym('cambridge-15-gt/test-2', 0, [null, 'sent', 'ship', 'verb form']);
  assert.deepEqual(repo.readSynonyms('cambridge-15-gt/test-2', 0), [[null, 'sent', 'ship', 'verb form']]);
});

test('all T1 and T2 review phrase anchors resolve with contextual definitions', async () => {
  const { sampleProvider } = await import('../frontend/data/sample-translations.js');
  const { reviewPairs } = await import('../frontend/data/reading-paraphrases.js');
  const { validTranslation } = await import('../frontend/domain/translation.js');
  const missing = [];
  for (const testNumber of [1, 2]) {
    const testKey = `cambridge-15-gt/test-${testNumber}`;
    for (let passage = 0; passage < 5; passage++) {
      for (const [, source, prompt] of reviewPairs(testKey, passage)) {
        for (const text of [source, prompt]) {
          if (!validTranslation(sampleProvider.translate(text, { testKey, passage })))
            missing.push(`${testKey} p${passage} ${text}`);
        }
      }
    }
  }
  assert.deepEqual(missing, []);
});

test('indexed provider lookup stays bounded after loading both Cambridge books', async () => {
  const { sampleProvider } = await import('../frontend/data/sample-translations.js');
  const terms = [
    ['cambridge-15-gt/test-1', 0, 'doesn’t turn up'],
    ['cambridge-15-gt/test-1', 4, 'trap fine gold'],
    ['cambridge-15-gt/test-2', 0, 'no-nonsense competitive pricing'],
    ['cambridge-15-gt/test-2', 4, 'sea turtle eggs'],
  ];
  const started = performance.now();
  for (let i = 0; i < 10000; i++) {
    const [testKey, passage, text] = terms[i % terms.length];
    assert.ok(sampleProvider.translate(text, { testKey, passage }));
  }
  assert.ok(performance.now() - started < 1000, 'provider lookup exceeded 1s for 10,000 indexed calls');
});

test('Cambridge 15 T3/T4 and Cambridge 16/17 review terms use the local indexed provider', async () => {
  const { sampleProvider } = await import('../frontend/data/sample-translations.js');
  const { validTranslation } = await import('../frontend/domain/translation.js');
  const { default: expanded } = await import('../frontend/data/expanded-vocabulary.js');
  for (const [book, tests] of [[15, [3, 4]], [16, [1, 2, 3, 4]], [17, [1, 2, 3, 4]]]) {
    for (const testNumber of tests) {
      const testKey = `cambridge-${book}-gt/test-${testNumber}`;
      assert.equal(sampleProvider.supports(testKey), true, testKey);
      assert.equal(expanded[testKey].length, book === 17 && testNumber === 1 ? 6 : 5);
      for (const [passage, entry] of expanded[testKey].entries()) {
        const terms = Object.entries(entry.terms);
        assert.ok(terms.length > 0, `${testKey} passage ${passage} has no review terms`);
        for (const [text] of terms) {
          const translation = sampleProvider.translate(text, { testKey, passage });
          assert.ok(validTranslation(translation), `${testKey} p${passage} ${text}`);
          if (book === 15) assert.ok(translation.context, `${testKey} p${passage} ${text} context`);
          else assert.equal(Object.hasOwn(translation, 'context'), false, `${testKey} ${text} context should be omitted`);
        }
      }
    }
  }
});

test('Cambridge 15 T1-T4, 16 and 17 expose bounded paraphrase coverage per article', async () => {
  const { reviewPairs, paraphraseCoverage, isSynonymPhrase } = await import('../frontend/data/reading-paraphrases.js');
  const expected = [
    ['cambridge-15-gt/test-1', 5], ['cambridge-15-gt/test-2', 5],
    ['cambridge-15-gt/test-3', 5], ['cambridge-15-gt/test-4', 5],
    ['cambridge-16-gt/test-1', 5], ['cambridge-16-gt/test-2', 5],
    ['cambridge-16-gt/test-3', 5], ['cambridge-16-gt/test-4', 5],
    ['cambridge-17-gt/test-1', 6], ['cambridge-17-gt/test-2', 5],
    ['cambridge-17-gt/test-3', 5], ['cambridge-17-gt/test-4', 5],
  ];
  for (const [testKey, passageCount] of expected) {
    assert.ok(paraphraseCoverage[testKey], `${testKey} coverage`);
    assert.deepEqual(paraphraseCoverage[testKey].gaps, [], `${testKey} gaps`);
    for (let passage = 0; passage < passageCount; passage++) {
      const rows = reviewPairs(testKey, passage);
      assert.ok(rows.length >= 4, `${testKey} passage ${passage} has too few rows`);
      for (const row of rows) {
        const [number, source, prompt, note, location] = row;
        assert.ok(number, `${testKey} passage ${passage} question id`);
        assert.equal(isSynonymPhrase(source), true, source);
        assert.equal(isSynonymPhrase(prompt), true, prompt);
        assert.equal(typeof note, 'string');
        assert.equal(location?.paragraph, passage);
        assert.equal(location?.question, number);
      }
    }
  }
});

test('expanded provider article switching remains indexed for 10,000 lookups', async () => {
  const { sampleProvider } = await import('../frontend/data/sample-translations.js');
  const { default: expanded } = await import('../frontend/data/expanded-vocabulary.js');
  const terms = [];
  for (const [testKey, passages] of Object.entries(expanded)) {
    for (const [passage, entry] of passages.entries()) {
      const text = Object.keys(entry.terms)[0];
      if (text) terms.push([testKey, passage, text]);
    }
  }
  const started = performance.now();
  for (let i = 0; i < 10000; i++) {
    const [testKey, passage, text] = terms[i % terms.length];
    assert.ok(sampleProvider.translate(text, { testKey, passage }));
  }
  assert.ok(performance.now() - started < 1000, 'expanded provider lookup exceeded 1s');
});

test('full Cambridge 15-17 lexical inventory is registered with source markers', async () => {
  const { sampleProvider, } = await import('../frontend/data/sample-translations.js');
  const { lexicalVocabulary, lexicalCoverage } = await import('../frontend/data/lexical-vocabulary.js');
  const { validTranslation } = await import('../frontend/domain/translation.js');
  let count = 0;
  for (const [testKey, passages] of Object.entries(lexicalVocabulary)) {
    assert.equal(sampleProvider.supports(testKey), true, testKey);
    for (const [passage, entry] of passages.entries()) {
      for (const [text, row] of Object.entries(entry.terms)) {
        count++;
        const translation = sampleProvider.translate(text, { testKey, passage });
        assert.ok(validTranslation(translation), `${testKey} p${passage} ${text}`);
        assert.ok(['verified-local', 'local-generated'].includes(translation.source), `${testKey} ${text} source`);
        if (testKey.startsWith('cambridge-15-gt/')) assert.ok(translation.context, `${testKey} ${text} context`);
        else assert.equal(Object.hasOwn(translation, 'context'), false, `${testKey} ${text} context`);
      }
    }
  }
  assert.equal(count, lexicalCoverage.totalRecords);
  assert.equal(lexicalCoverage.pendingMissing, 0);
  assert.equal(lexicalCoverage.skipped, 0);
  assert.equal(lexicalCoverage.coverage, 1);
});

test('Cambridge 18-20 lexical inventory and synonym rows are complete', async () => {
  const { sampleProvider } = await import('../frontend/data/sample-translations.js');
  const { lexicalVocabulary, lexicalCoverage } = await import('../frontend/data/lexical-vocabulary.js');
  const { reviewPairs, paraphraseCoverage, isSynonymPhrase } = await import('../frontend/data/reading-paraphrases.js');
  const { validTranslation } = await import('../frontend/domain/translation.js');
  let count = 0;
  for (const book of [18, 19, 20]) for (let testNumber = 1; testNumber <= 4; testNumber++) {
    const testKey = `cambridge-${book}-gt/test-${testNumber}`;
    assert.equal(sampleProvider.supports(testKey), true, testKey);
    assert.equal(lexicalVocabulary[testKey].length, 5, `${testKey} passages`);
    assert.deepEqual(paraphraseCoverage[testKey].gaps, []);
    for (let passage = 0; passage < 5; passage++) {
      const pairs = reviewPairs(testKey, passage);
      assert.ok(pairs.length >= 4, `${testKey} p${passage} synonym rows`);
      for (const [number, source, prompt, note, location] of pairs) {
        assert.ok(number);
        assert.equal(isSynonymPhrase(source), true, source);
        assert.equal(isSynonymPhrase(prompt), true, prompt);
        assert.equal(location.paragraph, passage);
        assert.equal(typeof note, 'string');
        for (const text of [source, prompt]) {
          const translation = sampleProvider.translate(text, { testKey, passage });
          assert.ok(validTranslation(translation), `${testKey} p${passage} ${text}`);
        }
      }
      for (const text of Object.keys(lexicalVocabulary[testKey][passage].terms)) {
        count++;
        assert.ok(validTranslation(sampleProvider.translate(text, { testKey, passage })), `${testKey} p${passage} ${text}`);
      }
    }
  }
  // sourceImage base64 payloads are deliberately excluded from the lexical
  // inventory, so the clean bank/OCR token count is substantially smaller.
  assert.ok(count > 20000, `expected full 18-20 inventory, got ${count}`);
  assert.equal(lexicalCoverage.pendingMissing, 0);
  assert.equal(lexicalCoverage.skipped, 0);
  assert.equal(lexicalCoverage.coverage, 1);
});

test('Cambridge 18-20 provider remains indexed for 10,000 article switches', async () => {
  const { sampleProvider } = await import('../frontend/data/sample-translations.js');
  const { lexicalVocabulary } = await import('../frontend/data/lexical-vocabulary.js');
  const terms = [];
  for (const [testKey, passages] of Object.entries(lexicalVocabulary)) {
    if (!/^cambridge-(18|19|20)-gt\//.test(testKey)) continue;
    for (const [passage, entry] of passages.entries()) terms.push([testKey, passage, Object.keys(entry.terms)[0]]);
  }
  const started = performance.now();
  for (let i = 0; i < 10000; i++) {
    const [testKey, passage, text] = terms[i % terms.length];
    assert.ok(sampleProvider.translate(text, { testKey, passage }));
  }
  assert.ok(performance.now() - started < 1000, '18-20 provider lookup exceeded 1s');
});
