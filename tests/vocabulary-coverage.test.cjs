const test = require('node:test');
const assert = require('node:assert/strict');

const wordPattern = /^[A-Za-z]+(?:['-][A-Za-z]+)*$/;
const placeholderMeanings = new Set(['事物或概念', '文中提到的对象或概念', '性质或特征']);

async function modules() {
  const [{ sampleProvider }, lexical] = await Promise.all([
    import('../frontend/data/sample-translations.js'),
    import('../frontend/data/lexical-vocabulary.js'),
  ]);
  return { sampleProvider, ...lexical };
}

test('lexical inventory contains verified single words only', async () => {
  const { sampleProvider, lexicalVocabulary, lexicalCoverage } = await modules();
  let rows = 0;
  for (const [testKey, passages] of Object.entries(lexicalVocabulary)) {
    assert.equal(sampleProvider.supports(testKey), true, testKey);
    for (const [passage, entry] of passages.entries()) {
      for (const [text, row] of Object.entries(entry.terms)) {
        rows++;
        assert.match(text, wordPattern, `${testKey} p${passage} ${text}`);
        assert.equal(row[4], 'verified-local');
        assert.equal(sampleProvider.translate(text, { testKey, passage })?.source, 'verified-local');
        assert.equal(row.slice(1, 3).some((meaning) => placeholderMeanings.has(meaning)), false, text);
      }
    }
  }
  assert.equal(rows, lexicalCoverage.totalRecords);
  assert.equal(lexicalCoverage.generatedRecords, 0);
  assert.equal(lexicalCoverage.pendingMissing, lexicalCoverage.unregisteredRecords);
  assert.ok(lexicalCoverage.unregisteredRecords > 0);
  assert.ok(lexicalCoverage.coverage >= 0.8, `coverage ${lexicalCoverage.coverage}`);
  assert.equal(lexicalCoverage.coverage, lexicalCoverage.verifiedRecords / lexicalCoverage.candidateRecords);
});

test('single-word provider policy rejects phrases and proper names', async () => {
  const { sampleProvider, lexicalProperNames } = await modules();
  assert.equal(sampleProvider.translate('no-nonsense competitive pricing', { testKey: 'cambridge-15-gt/test-2', passage: 0 }), null);
  assert.equal(sampleProvider.translate('sea turtle eggs', { testKey: 'cambridge-15-gt/test-2', passage: 4 }), null);
  for (const name of [...lexicalProperNames].slice(0, 20))
    assert.equal(sampleProvider.translate(name, { testKey: 'cambridge-18-gt/test-1', passage: 0 }), null, name);
});

test('ordinary-word casing is normalised and QA words have local meanings', async () => {
  const { sampleProvider } = await modules();
  const cases = [
    ['area', 'cambridge-18-gt/test-1', 2, ['地区', '范围']],
    ['district', 'cambridge-17-gt/test-1', 2, ['地区', '行政区']],
    ['ceramics', 'cambridge-16-gt/test-1', 1, ['陶瓷', '陶艺']],
    ['Children', 'cambridge-20-gt/test-1', 4, ['儿童', '孩子们']],
  ];
  for (const [term, testKey, passage, meanings] of cases) {
    const translation = sampleProvider.translate(term, { testKey, passage });
    assert.deepEqual(translation?.meanings, meanings, term);
  }
  assert.deepEqual(
    sampleProvider.translate('Children', { testKey: 'cambridge-20-gt/test-1', passage: 4 })?.meanings,
    sampleProvider.translate('children', { testKey: 'cambridge-20-gt/test-1', passage: 4 })?.meanings,
  );
});

test('regular word families reuse verified local meanings', async () => {
  const { sampleProvider, lexicalCoverage } = await modules();
  assert.ok(lexicalCoverage.derivedUniqueEntries > 0);
  for (const [term, testKey, passage, root] of [
    ['payments', 'cambridge-15-gt/test-1', 3, 'payment'],
    ['buildings', 'cambridge-15-gt/test-2', 1, 'building'],
  ]) {
    const derived = sampleProvider.translate(term, { testKey, passage });
    const base = sampleProvider.translate(root, { testKey, passage });
    assert.deepEqual(derived?.meanings, base?.meanings, term);
    assert.equal(derived?.source, 'verified-local', term);
  }
});

test('all Cambridge tests expose local lexical indexes', async () => {
  const { sampleProvider, lexicalVocabulary } = await modules();
  for (const book of [15, 16, 17, 18, 19, 20]) for (let testNumber = 1; testNumber <= 4; testNumber++) {
    const testKey = `cambridge-${book}-gt/test-${testNumber}`;
    assert.equal(sampleProvider.supports(testKey), true, testKey);
    assert.ok(lexicalVocabulary[testKey]);
  }
});

test('paraphrase rows remain source-backed data and are independent from word translation', async () => {
  const { reviewPairs, paraphraseCoverage } = await import('../frontend/data/reading-paraphrases.js');
  for (const book of [15, 16, 17, 18, 19, 20]) for (let testNumber = 1; testNumber <= 4; testNumber++) {
    const testKey = `cambridge-${book}-gt/test-${testNumber}`;
    assert.deepEqual(paraphraseCoverage[testKey].gaps, []);
    for (let passage = 0; passage < 5; passage++) {
      const rows = reviewPairs(testKey, passage);
      assert.ok(rows.length >= 4, `${testKey} p${passage}`);
      for (const [, source, prompt, note, location] of rows) {
        assert.equal(typeof source, 'string');
        assert.equal(typeof prompt, 'string');
        assert.equal(typeof note, 'string');
        assert.equal(location.paragraph, passage);
      }
    }
  }
});

test('word lookup remains indexed for 10,000 calls', async () => {
  const { sampleProvider, lexicalVocabulary } = await modules();
  const terms = [];
  for (const [testKey, passages] of Object.entries(lexicalVocabulary)) {
    for (const [passage, entry] of passages.entries()) {
      const text = Object.keys(entry.terms)[0];
      if (text) terms.push([testKey, passage, text]);
    }
  }
  assert.ok(terms.length > 0);
  const started = performance.now();
  for (let i = 0; i < 10000; i++) {
    const [testKey, passage, text] = terms[i % terms.length];
    assert.ok(sampleProvider.translate(text, { testKey, passage }));
  }
  assert.ok(performance.now() - started < 1000);
});
