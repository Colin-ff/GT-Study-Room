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
