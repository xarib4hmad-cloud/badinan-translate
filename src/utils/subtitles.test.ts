import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_SRT,
  parseSubtitles,
  serializeSubtitles,
} from './subtitles';

test('parseSubtitles parses SRT cues and preserves multiline dialogue and timings', () => {
  const srt = `1
00:00:01,000 --> 00:00:03,500
First line
Second line

2
00:00:04,000 --> 00:00:07,000
Hello Duhok!`;

  const parsed = parseSubtitles(srt, 'movie.srt');
  assert.equal(parsed.format, 'srt');
  assert.equal(parsed.cues.length, 2);
  assert.equal(parsed.cues[0].timing, '00:00:01,000 --> 00:00:03,500');
  assert.equal(parsed.cues[0].text, 'First line\nSecond line');
  assert.equal(parsed.cues[1].index, '2');

  const out = serializeSubtitles(parsed, ['دێرا ئێکێ\nدێرا دووێ', 'سلاڤ دهۆک!']);
  assert.ok(out.includes('00:00:01,000 --> 00:00:03,500\nدێرا ئێکێ\nدێرا دووێ'));
  assert.ok(out.includes('2\n00:00:04,000 --> 00:00:07,000\nسلاڤ دهۆک!'));
});

test('parseSubtitles parses WEBVTT files and preserves header', () => {
  const vtt = `WEBVTT

00:00:02.000 --> 00:00:05.000
Good morning`;

  const parsed = parseSubtitles(vtt, 'clip.vtt');
  assert.equal(parsed.format, 'vtt');
  assert.equal(parsed.header, 'WEBVTT');
  assert.equal(parsed.cues.length, 1);

  const out = serializeSubtitles(parsed, ['سپێدە باش']);
  assert.ok(out.startsWith('WEBVTT\n\n00:00:02.000 --> 00:00:05.000\nسپێدە باش'));
});

test('SAMPLE_SRT parses cleanly into 3 cues', () => {
  const parsed = parseSubtitles(SAMPLE_SRT);
  assert.equal(parsed.cues.length, 3);
});
