import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanOutput,
  computeSwappedLanguages,
  countWords,
  detectSoraniWords,
  getSpeechLocale,
  getTextDirection,
  splitTextIntoChunks,
} from './badini';
import { DICT, LANGUAGES, getLanguageLabel } from './i18n';

test('cleanOutput converts Sorani words and Arabic letters to pure Badini', () => {
  const sorani =
    'من زۆر پێویستم بە ئەمە هەیە، بەڵام ئێستا لێرە نییە و ئەڵمانی دەزانم ك ي.';
  const cleaned = cleanOutput(sorani, true);
  assert.equal(cleaned.includes('زۆر'), false);
  assert.equal(cleaned.includes('پێویست'), false);
  assert.equal(cleaned.includes('نییە'), false);
  assert.equal(cleaned.includes('بەڵام'), false);
  assert.equal(cleaned.includes('ئێستا'), false);
  assert.equal(cleaned.includes('لێرە'), false);
  assert.equal(cleaned.includes('ئەڵمانی'), false);
  assert.equal(cleaned.includes('ك'), false);
  assert.equal(cleaned.includes('ي'), false);
  assert.ok(cleaned.includes('گەلەک'));
  assert.ok(cleaned.includes('نینە'));
  assert.ok(cleaned.includes('لێ'));
  assert.ok(cleaned.includes('ئەلمانی'));

  const soraniBio = cleanOutput('ئەڤ شاری گەورە یە و ئەز ل وێرێ دەژیم یەک ڕۆژ.', true);
  assert.equal(soraniBio, 'ئەڤ باژێڕێ مەزن یە و ئەز ل وێرێ دژیم ئێک ڕۆژ.');
});

test('cleanOutput distinguishes بەڵام (but -> لێ) from بەڵێ (yes -> بەلێ)', () => {
  assert.equal(cleanOutput('بەڵێ، ئەز دێ هێم.', true), 'بەلێ، ئەز دێ هێم.');
  assert.equal(cleanOutput('ئەز هاتم بەڵام ئەو نەهات.', true), 'ئەز هاتم لێ ئەو نەهات.');
});

test('cleanOutput fixes housing/time/thinking Sorani words and garbled loanwords', () => {
  const sample =
    'چەند مەهێن بۆری یە ئەز بیر ل وێ یێ دکەم. پێش هەمی تشتکی، ئەز ل چی دگەڕێم؟ من یەکەم خانوویێ دوو ژووری دگەل مالبۆرەکێ بچووک ل نزیک وێستگەهێ کرێ کر ب ٨٥٠ یۆرۆ مەهانە.';
  const cleaned = cleanOutput(sample, true);
  assert.equal(cleaned.includes('مەهێن'), false);
  assert.equal(cleaned.includes('مەهانە'), false);
  assert.equal(cleaned.includes('بیر ل وێ'), false);
  assert.equal(cleaned.includes('پێش هەمی'), false);
  assert.equal(cleaned.includes('تشتکی'), false);
  assert.equal(cleaned.includes('یەکەم'), false);
  assert.equal(cleaned.includes('خانوویێ'), false);
  assert.equal(cleaned.includes('ژووری'), false);
  assert.equal(cleaned.includes('مالبۆرەکێ'), false);
  assert.equal(cleaned.includes('نزیک'), false);
  assert.ok(cleaned.includes('هەیڤێن'));
  assert.ok(cleaned.includes('هزر تێدا دکەم'));
  assert.ok(cleaned.includes('بەری هەمی تشتەکی'));
  assert.ok(cleaned.includes('ل چ دگەڕێم'));
  assert.ok(cleaned.includes('ئێکەم خانیێ دوو ژۆری'));
  assert.ok(cleaned.includes('بالکۆنەکێ بچووک'));
  assert.ok(cleaned.includes('نێزیک'));
  assert.ok(cleaned.includes('هەیڤانە'));
});

test('cleanOutput strips closed and unclosed <think> tags and markdown', () => {
  const raw = '<think>internal reasoning</think>\n# سەردێر\n**سلاڤ**';
  assert.equal(cleanOutput(raw, false), 'سەردێر\nسلاڤ');

  const unclosed = 'بەرسڤا دروست<think>unclosed reasoning';
  assert.equal(cleanOutput(unclosed, false), 'بەرسڤا دروست');
});

test('detectSoraniWords flags Sorani vocabulary and passes pure Badini', () => {
  const pureBadini =
    'ئەز گەلەک سوپاسدارم، ئەڤرۆ سەقا سارە و ئەم دێ چینە دهۆکێ.';
  assert.deepEqual(detectSoraniWords(pureBadini), []);

  const mixed = 'ئەڤە زۆر باشە بەڵام چۆن بچینە ئێرە؟';
  const found = detectSoraniWords(mixed);
  assert.ok(found.some((m) => m.word === 'زۆر' && m.replacement === 'گەلەک'));
  assert.ok(found.some((m) => m.word === 'بەڵام' && m.replacement === 'لێ'));
  assert.ok(found.some((m) => m.word === 'چۆن' && m.replacement === 'چاوا'));
  assert.ok(found.some((m) => m.word === 'ئێرە' && m.replacement === 'ڤێرێ'));
});

test('Badini UI dictionary contains zero Sorani leakage', () => {
  const bannedSoraniTerms = [
    'لابرن',
    'شیکارکرن',
    'هەری زێدە',
    'چو',
    'قەبارێ',
    'پڕ',
    'ڤرێکرن',
    'ژیرێن دەستکرد',
    'ئامادە',
    'زۆر',
    'چۆن',
    'لەگەڵ',
    'نییە',
    'هەروەها',
    'تەنها',
    'تەنیا',
    'ئێرە',
    'چونکە',
    'پێویست',
    'تکایە',
    'بەڵام',
    'بەڵێ',
  ];

  for (const [key, value] of Object.entries(DICT.ku)) {
    const found = detectSoraniWords(value);
    assert.deepEqual(
      found,
      [],
      `Sorani word found in DICT.ku.${key}: ${JSON.stringify(found)}`
    );
    for (const term of bannedSoraniTerms) {
      const re = new RegExp(`(^|\\s)${term}($|\\s|[.!؟،])`);
      assert.equal(
        re.test(value),
        false,
        `Banned term "${term}" found in DICT.ku.${key}: "${value}"`
      );
    }
  }
});

test('splitTextIntoChunks preserves paragraphs and limits chunk sizes', () => {
  const longPara = Array.from({ length: 12 }, () => 'This is a test sentence.').join(' ');
  const text = `${longPara}\n\nSecond paragraph.`;
  const chunks = splitTextIntoChunks(text, 80);
  assert.ok(chunks.length > 2);
  for (const c of chunks) {
    assert.ok(c.t.length <= 80);
  }
  const reconstructed = chunks.map((c) => c.t + c.sep).join('');
  assert.ok(reconstructed.includes('\n\nSecond paragraph.'));
});

test('computeSwappedLanguages handles auto-detect and explicit pairs', () => {
  assert.deepEqual(computeSwappedLanguages('auto', 'ku-Ar'), {
    from: 'ku-Ar',
    to: 'en',
  });
  assert.deepEqual(computeSwappedLanguages('auto', 'en'), {
    from: 'en',
    to: 'ku-Ar',
  });
  assert.deepEqual(computeSwappedLanguages('de', 'ku-Latn'), {
    from: 'ku-Latn',
    to: 'de',
  });
});

test('helpers: countWords, direction, speech locale, and localized language names', () => {
  assert.equal(countWords('   سلاڤ   هەڤال  '), 2);
  assert.equal(countWords('   '), 0);
  assert.equal(getTextDirection('ku-Ar'), 'rtl');
  assert.equal(getTextDirection('ku-Latn'), 'ltr');
  assert.equal(getTextDirection('auto'), 'auto');
  assert.equal(getSpeechLocale('ku-Ar'), null);
  assert.equal(getSpeechLocale('zh'), 'zh-CN');
  assert.equal(getLanguageLabel('de', 'ku'), 'ئەلمانی');
  assert.equal(getLanguageLabel('de', 'en'), 'German');
  assert.equal(LANGUAGES.length, 15);
});
