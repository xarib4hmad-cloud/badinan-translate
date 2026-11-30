export interface SubtitleCue {
  id: string;
  index: string;
  timing: string;
  text: string;
}

export interface ParsedSubtitles {
  format: 'srt' | 'vtt';
  header: string;
  cues: SubtitleCue[];
}

export function detectSubtitleFormat(
  content: string,
  filename?: string
): 'srt' | 'vtt' {
  const lower = (filename || '').toLowerCase();
  if (lower.endsWith('.vtt')) return 'vtt';
  if (/^\s*WEBVTT/i.test(content)) return 'vtt';
  return 'srt';
}

export function parseSubtitles(
  raw: string,
  filename?: string
): ParsedSubtitles {
  const normalized = (raw || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  const format = detectSubtitleFormat(normalized, filename);

  if (!normalized) {
    return { format, header: format === 'vtt' ? 'WEBVTT' : '', cues: [] };
  }

  const blocks = normalized.split(/\n{2,}/);
  let header = format === 'vtt' ? 'WEBVTT' : '';
  const cues: SubtitleCue[] = [];

  blocks.forEach((block, i) => {
    const lines = block
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.trim() !== '');
    if (lines.length === 0) return;

    if (i === 0 && format === 'vtt' && /^WEBVTT/i.test(lines[0])) {
      header = lines.join('\n');
      return;
    }

    const timingIdx = lines.findIndex((l) => l.includes('-->'));
    if (timingIdx === -1) return;

    const index =
      timingIdx > 0 ? lines.slice(0, timingIdx).join(' ').trim() : String(cues.length + 1);
    const timing = lines[timingIdx].trim();
    const text = lines
      .slice(timingIdx + 1)
      .join('\n')
      .trim();

    if (!text) return;
    cues.push({
      id: `${cues.length + 1}-${timing}`,
      index,
      timing,
      text,
    });
  });

  return { format, header, cues };
}

export function serializeSubtitles(
  parsed: ParsedSubtitles,
  translatedTexts: string[]
): string {
  const body = parsed.cues
    .map((cue, idx) => {
      const nextText = (translatedTexts[idx] ?? cue.text).trim();
      if (parsed.format === 'vtt') {
        return `${cue.timing}\n${nextText}`;
      }
      return `${cue.index || idx + 1}\n${cue.timing}\n${nextText}`;
    })
    .join('\n\n');

  if (parsed.format === 'vtt') {
    const head = parsed.header || 'WEBVTT';
    return `${head}\n\n${body}\n`;
  }
  return `${body}\n`;
}

export const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,200
Hello! Welcome to Duhok.

2
00:00:04,800 --> 00:00:08,500
Today the weather is nice and we are going to the market.

3
00:00:09,100 --> 00:00:12,400
Thank you very much for helping me yesterday.`;
