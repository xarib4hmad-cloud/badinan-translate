export type TranslateMode = 'translate' | 'fix' | 'explain';
export type TranslationStyle = 'normal' | 'formal' | 'everyday';
export type UiLang = 'ku' | 'ar' | 'en';

export const MAX_CHARS = 3000;
export const CHUNK_CHARS = 480;

export const LANG_NAMES: Record<string, string> = {
  auto: 'Auto-Detect the source language',
  'ku-Ar':
    'Badini Kurdish (Behdini dialect of Duhok, Zakho, Amedi, Akre) in Kurdish Arabic script (پ، چ، ژ، ڤ، گ، ێ، ۆ، ک، ی، ە)',
  'ku-Latn':
    'Badini Kurdish (Behdini / Kurmanji) in Hawar Latin script (ê, î, û, ç, ş)',
  ar: 'Arabic',
  en: 'English',
  de: 'German',
  tr: 'Turkish',
  fr: 'French',
  fa: 'Persian',
  es: 'Spanish',
  it: 'Italian',
  nl: 'Dutch',
  sv: 'Swedish',
  ru: 'Russian',
  zh: 'Chinese',
  ja: 'Japanese',
};

export const UI_LANG_NAMES: Record<UiLang, string> = {
  ku: 'Badini Kurdish (Behdini dialect, Arabic script)',
  ar: 'Arabic',
  en: 'English',
};

export const BADINI_STYLE_RULES = `
CRITICAL BADINI KURDISH (BEHDINI) RULES:
1. Write ONLY in pure, natural Badini Kurdish (Duhok/Zakho/Amedi/Akre dialect). NEVER mix in Sorani words or Sorani grammar.
2. Vocabulary (Badini vs Sorani):
   - گەلەک (NOT زۆر), چاوا (NOT چۆن), ئەڤە / ئەڤ (NOT ئەمە), دگەل (NOT لەگەڵ), نینە (NOT نییە), بەلێ (for "yes", NOT بەڵێ), لێ (for "but", NOT بەڵام), هەروەسا (NOT هەروەها), ب تنێ (NOT تەنیا/تەنها), ڤێرێ (NOT ئێرە/لێرە), وێرێ (NOT ئەوێ/لەوێ), ژ بەر کو (NOT چونکە/لەبەرئەوەی), پێدڤی (NOT پێویست/پێتڤی), سەقا (NOT کەشوهەوا/هوا), زوی (NOT زوو), باژێڕ (NOT شار), مەزن (NOT گەورە), ئێک / ئێکەم (NOT یەک/یەکەم), خانی / شقە (NOT خانوو), ژۆر (NOT ژوور), هەیڤ / هەیڤانە (for "month/monthly", NOT مەهـ/مەهانە/مانگ), هزر تێدا دکەم / هزرا خۆ تێدا دکەم (for "thinking about", NOT بیر لێ دکەم/بیر ل وێ دکەم), بەری (for "before", NOT پێش), چ (for "what", NOT چی), نێزیک (NOT نزیک), دشێم (NOT دەتوانم), دزانم (NOT دەزانم), دکەم (NOT دەکەم), دژیم (NOT دەژیم), بێ زەحمەت / هیڤی دکەم (NOT تکایە), ئەلمانی / ئەلمانیا (NOT ئەڵمانی/ئەڵمانیا), بێهنەکێ ڤەدەم (NOT پشوو/بێهۆنەکێ), شرۆڤەکرن (NOT شیکارکردن/شیکردنەوە), ژێبرن (NOT لابردن), بەرهەڤکرن (NOT ئامادەکردن), گوهۆڕین (NOT گۆڕین), نوکە (NOT ئێستا), ئەڤرۆ (NOT ئەمڕۆ), دوهی (NOT دوێنێ), سباهی (NOT سبەی), هەمی (NOT هەموو), هنارتن / فرێکرن (NOT ڤرێکرن), زیرەکییا دەستکرد (NOT ژیری دەستکرد).
3. Grammar & Ergativity:
   - Present tense prefix is ALWAYS "دـ" (NEVER Sorani "دەـ"): ئەز دژیم (I live, NOT دەژیم), ئەز دچم (I go, NOT دەچم), ئەز دزانم (I know, NOT دەزانم).
   - Future tense uses "دێ": ئەز دێ چم (I will go), ئەو دێ هێت (he/she will come).
   - Present continuous uses "یێ / یا / یێن" + "دـ": ئەز یێ دچم (I am going), ئەو یا دخوینیت (she is reading).
   - Subject pronouns ("ئەز" vs "من"): Intransitive verbs, copula ("to be"), and present/future ALWAYS use "ئەز": ئەز ٢٣ سالی مە (NOT من ٢٣ سالیەم), ئەز خەلکێ ئەلمانیا مە (NOT من ژ ئەلمانیە), ئەز دگەل خێزانا خۆ دژیم (NOT من دگەل خێزانی من).
   - Ergative "من": Past transitive verbs ALWAYS use "من" (من گۆت, من کر, تە دیت, وی نڤیسی). "I want" = من دڤێت ... (NOT ئەز دخوازم). "I need" = من پێدڤی ب ... هەیە (NOT ئەز پێدڤی ب ... مە).
   - Indefinite singular suffix is "-ەک / -ەکێ / -ەکا" (NEVER Sorani "-ێکی"): باژێڕەکێ مەزن (a big city), خانیەکێ بچووک / شقەیەکا بچووک (a small apartment, NOT ژوورێکی بچووک).
   - Possessive & reflexive: "my name is..." -> ناڤێ من ... یە (NOT ئەز ناڤم ...). "with my family" -> دگەل خێزانا خۆ (NOT دگەل خێزانی من). "my work" -> کارێ خۆ (NOT کاری خۆ).
   - Accurate meaning & compound nouns (especially German/English): Translate compound words accurately by meaning and NEVER invent or garble words:
     * helle Wohnung = شقەیەکا پڕ ڕۆناهی / ڕۆهن (bright apartment, NEVER هەڤپشک)
     * Einbauküche = مەتبەخەکا ئامادەکری (fitted kitchen)
     * Balkon = بالکۆن (NEVER مالبۆر)
     * Schmerzgrenze = دووماهی سنوورێ بهایی / پترترین بهایێ ئەز دشێم بدەم (maximum budget limit, NEVER سنوورێ جاران)
     * Warmmiete = کرێیا دگەل خزمەتگوزارییان (rent including heating/utilities)
     * fest arbeiten = ب شێوەیەکێ جێگیر کار دکەم (permanent job)
     * von zu Hause ausziehen = ژ مال بار بکەم / دەربکەڤم (move out from home)
   - Arabic script spelling: Use Kurdish ک (not ك), ی (not ي), ە (not ه at word ends), never Arabic ؤ, and NEVER write "ەا" together (write نموونەیا, NOT نموونەا).
4. Examples of natural Badini:
   - "Hello! My name is Daniel and I am 23 years old. I am from Germany and live in Munich." -> "سلاڤ! ناڤێ من دانیێلە و ئەز ٢٣ سالی مە. ئەز خەلکێ ئەلمانیا مە و ل میونشنێ دژیم."
   - "Munich is a big and beautiful city. I live with my family in a small apartment." -> "میونشن باژێڕەکێ مەزن و خۆشە. ئەز دگەل خێزانا خۆ د خانیەکێ بچووک دا دژیم."
   - "For several months I have been thinking about moving out. I need a bright two-room apartment with a fitted kitchen and if possible a small balcony." -> "چەند هەیڤە ئەز یێ هزر دکەم ژ مال بار بکەم. من پێدڤی ب شقەیەکا دوو ژۆری یا پڕ ڕۆناهی دگەل مەتبەخەکا ئامادەکری و ئەگەر بگونجیت بالکۆنەکێ بچووک هەیە."
   - "I am going to the market." -> "ئەز یێ دچمە بازاری."
   - "I bought bread this morning and came home." -> "من ئەڤ سپێدێ نان کڕی و هاتمە مال."
   - "Did you see my friend yesterday?" -> "تە دوهی هەڤالێ من دیت؟"
   - "Tomorrow we will go to Duhok." -> "سباهی ئەم دێ چینە دهۆکێ."
   - "Thank you very much for helping me." -> "گەلەک سوپاس بۆ هاریکاریکرنا تە."
`.trim();

export const BADINI_SUBSTRING_FIXES: Record<string, string> = {
  هەروتسا: 'هەروەسا',
  'هەر وەتسا': 'هەروەسا',
  نموونەا: 'نموونەیا',
  پێتڤی: 'پێدڤی',
  پەیفا: 'پەیڤا',
  ئەفە: 'ئەڤە',
  بەله: 'بەلێ',
  'بێهۆنەکێ ڤەگرتم': 'بێهنەکێ ڤەدەم',
  بێهۆنەکێ: 'بێهنەکێ',
  ڤرێکرن: 'فرێکرن',
  ڤرێدکەت: 'فرێدکەت',
  ڤرێبکە: 'فرێبکە',
  'ژیرێن دەستکرد': 'زیرەکییا دەستکرد',
  'ژیریی دەستکرد': 'زیرەکییا دەستکرد',
  'ژیری دەستکرد': 'زیرەکییا دەستکرد',
  'هەری زێدە': 'پتر ژ',
  'بیر ل وێ یێ دکەم': 'هزر تێدا دکەم',
  'بیر ل وێ دکەم': 'هزر تێدا دکەم',
  'بیر ل وێ کر': 'هزر تێدا کر',
  'بیر دکەمەوە': 'هزر دکەم',
  'پێش هەمی تشتکی': 'بەری هەمی تشتەکی',
  'پێش هەمی تشتەکی': 'بەری هەمی تشتەکی',
  هزرۆرامان: 'هزر و ڕامان',
};

export const BADINI_WORD_FIXES: ReadonlyArray<readonly [string, string]> = [
  ['زۆر', 'گەلەک'],
  ['زۆربەی', 'پترییا'],
  ['زۆرتر', 'پتر'],
  ['چۆن', 'چاوا'],
  ['چۆنە', 'چاوایە'],
  ['چۆنن', 'چاوانن'],
  ['چونکە', 'ژ بەر کو'],
  ['لەبەرئەوەی', 'ژ بەر کو'],
  ['لەبەر', 'ژ بەر'],
  ['لەگەڵم', 'دگەل من'],
  ['لەگەڵت', 'دگەل تە'],
  ['لەگەڵی', 'دگەل وی'],
  ['لەگەڵمان', 'دگەل مە'],
  ['لەگەڵتان', 'دگەل هەوە'],
  ['لەگەڵیان', 'دگەل وان'],
  ['لەگەڵ', 'دگەل'],
  ['نییە', 'نینە'],
  ['ئەمە', 'ئەڤە'],
  ['ئەمانە', 'ئەڤە'],
  ['ئەوەی', 'ئەوا'],
  ['هەروەها', 'هەروەسا'],
  ['تەنیا', 'ب تنێ'],
  ['تەنها', 'ب تنێ'],
  ['ئێرە', 'ڤێرێ'],
  ['لێرە', 'ل ڤێرێ'],
  ['لەوێ', 'ل وێرێ'],
  ['پێویستم', 'پێدڤی'],
  ['پێویستت', 'پێدڤی'],
  ['پێویستمان', 'پێدڤی'],
  ['پێویستە', 'پێدڤییە'],
  ['پێویست', 'پێدڤی'],
  ['تکایە', 'بێ زەحمەت'],
  ['بەڵام', 'لێ'],
  ['بەڵێ', 'بەلێ'],
  ['دەتوانم', 'دشێم'],
  ['دەتوانیت', 'دشێی'],
  ['دەتوانێت', 'دشێت'],
  ['دەتوانین', 'دشێین'],
  ['دەتوانن', 'دشێن'],
  ['دەزانم', 'دزانم'],
  ['دەزانیت', 'دزانی'],
  ['دەزانێت', 'دزانیت'],
  ['دەکەم', 'دکەم'],
  ['دەکات', 'دکەت'],
  ['دەکەین', 'دکەین'],
  ['دەکەن', 'دکەن'],
  ['دەڵێم', 'دبێژم'],
  ['دەڵێت', 'دبێژیت'],
  ['زوو', 'زوی'],
  ['هوا', 'سەقا'],
  ['کەشوهەوا', 'سەقا'],
  ['پشوو', 'بێهنڤەدان'],
  ['پڕ', 'تژی'],
  ['قەبارە', 'مەزناهی'],
  ['قەبارێ', 'مەزناهییا'],
  ['جۆر', 'جور'],
  ['جۆرێ', 'جورێ'],
  ['لەوانەیە', 'دبیت'],
  ['بەڕاستی', 'ب ڕاستی'],
  ['ئێستا', 'نوکە'],
  ['ئەمرۆ', 'ئەڤرۆ'],
  ['ئەمڕۆ', 'ئەڤرۆ'],
  ['دوێنێ', 'دوهی'],
  ['سبەی', 'سباهی'],
  ['سبەینێ', 'سباهی'],
  ['هەموو', 'هەمی'],
  ['چو', 'چ'],
  ['چی', 'چ'],
  ['چییە', 'چ یە'],
  ['کەی', 'کەنگی'],
  ['کوێ', 'کیڤە'],
  ['لەکوێ', 'ل کیڤە'],
  ['سەبارەت', 'دەربارەی'],
  ['شیکارکرن', 'شرۆڤەکرن'],
  ['شیکردنەوە', 'شرۆڤەکرن'],
  ['شیکارکردن', 'شرۆڤەکرن'],
  ['لابردن', 'ژێبرن'],
  ['ئامادە', 'بەرهەڤ'],
  ['ئامادەکردن', 'بەرهەڤکرن'],
  ['گۆڕین', 'گوهۆڕین'],
  ['هەوڵ', 'بزاڤ'],
  ['هەول', 'تاقیکرن'],
  ['وەک', 'وەکی'],
  ['وەکو', 'وەکی'],
  ['یەکەم', 'ئێکەم'],
  ['یەک', 'ئێک'],
  ['خانوو', 'خانی'],
  ['خانووی', 'خانی'],
  ['خانوویێ', 'خانیێ'],
  ['خانوویەک', 'خانییەک'],
  ['خانوویەکێ', 'خانییەکێ'],
  ['خانوویەکی', 'خانییەکێ'],
  ['خانووان', 'خانییان'],
  ['ژوور', 'ژۆر'],
  ['ژووری', 'ژۆری'],
  ['ژوورێ', 'ژۆرێ'],
  ['ژوورەک', 'ژۆرەک'],
  ['ژوورەکێ', 'ژۆرەکێ'],
  ['ژوورێکی', 'ژۆرەکێ'],
  ['ژوورێک', 'ژۆرەک'],
  ['ژوورە', 'ژۆرە'],
  ['ژووران', 'ژۆران'],
  ['ژوورێن', 'ژۆرێن'],
  ['نزیک', 'نێزیک'],
  ['نزیکی', 'نێزیکی'],
  ['نزیکە', 'نێزیکە'],
  ['مەهـ', 'هەیڤ'],
  ['مەهانە', 'هەیڤانە'],
  ['مەهێن', 'هەیڤێن'],
  ['مەهەکێ', 'هەیڤەکێ'],
  ['مەهێ', 'هەیڤێ'],
  ['مانگ', 'هەیڤ'],
  ['مانگانە', 'هەیڤانە'],
  ['تشتکی', 'تشتەکی'],
  ['مالبۆرەکێ', 'بالکۆنەکێ'],
  ['مالبۆر', 'بالکۆن'],
  ['سنۆر', 'سنوور'],
  ['سنۆرێ', 'سنوورێ'],
  ['دەژیم', 'دژیم'],
  ['دەژیت', 'دژیت'],
  ['دەژین', 'دژین'],
  ['گەورە', 'مەزن'],
  ['شار', 'باژێڕ'],
  ['شاری', 'باژێڕێ'],
  ['شارێکی', 'باژێڕەکێ'],
  ['ئەڵمانی', 'ئەلمانی'],
  ['ئەڵمانیا', 'ئەلمانیا'],
  ['ئیتاڵی', 'ئیتالی'],
  ['هۆڵەندی', 'هۆلەندی'],
];

const BOUNDARY_PREFIX = '(^|[\\s،.؛؟!«»"()\\[\\]\\-:ـ])';
const BOUNDARY_SUFFIX = '(?=$|[\\s،.؛؟!«»"()\\[\\]\\-:ـ])';

export function cleanOutput(raw: string, polishBadini: boolean): string {
  let out = (raw || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<think>[\s\S]*$/gi, '')
    .replace(/\*\*/g, '')
    .replace(/^#{1,4}\s+/gm, '')
    .trim();

  if (polishBadini) {
    // Enforce Kurdish Arabic kaf & yeh
    out = out.replace(/ك/g, 'ک').replace(/ي/g, 'ی');

    for (const [wrong, right] of Object.entries(BADINI_SUBSTRING_FIXES)) {
      out = out.split(wrong).join(right);
    }
    for (const [wrong, right] of BADINI_WORD_FIXES) {
      const re = new RegExp(`${BOUNDARY_PREFIX}${wrong}${BOUNDARY_SUFFIX}`, 'g');
      out = out.replace(re, `$1${right}`);
    }
  }
  return out.trim();
}

export interface SoraniMatch {
  word: string;
  replacement: string;
}

export function detectSoraniWords(text: string): SoraniMatch[] {
  if (!text.trim()) return [];
  const matches: SoraniMatch[] = [];
  const seen = new Set<string>();

  for (const [wrong, right] of Object.entries(BADINI_SUBSTRING_FIXES)) {
    if (text.includes(wrong) && !seen.has(wrong)) {
      seen.add(wrong);
      matches.push({ word: wrong, replacement: right });
    }
  }

  for (const [wrong, right] of BADINI_WORD_FIXES) {
    const re = new RegExp(`${BOUNDARY_PREFIX}${wrong}${BOUNDARY_SUFFIX}`, 'g');
    if (re.test(text) && !seen.has(wrong)) {
      seen.add(wrong);
      matches.push({ word: wrong, replacement: right });
    }
  }

  return matches;
}

export interface TextSegment {
  t: string;
  sep: string;
}

export function splitTextIntoChunks(
  text: string,
  maxLen = CHUNK_CHARS
): TextSegment[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxLen) return [{ t: trimmed, sep: '' }];

  const segs: TextSegment[] = [];
  const paras = trimmed.split(/\n{2,}/);

  paras.forEach((para, pi) => {
    const rawLines = para.split('\n');
    const lines = rawLines.map((s) => s.trim()).filter(Boolean);
    lines.forEach((line, li) => {
      const sentences = line.split(/(?<=[.!?؟…])\s+/);
      let cur = '';
      const flush = (sep: string) => {
        if (cur) {
          segs.push({ t: cur, sep });
          cur = '';
        }
      };

      sentences.forEach((sentence) => {
        let s = sentence;
        while (s.length > maxLen) {
          let cut = s.lastIndexOf(' ', maxLen);
          if (cut < maxLen * 0.4) cut = maxLen;
          if (cur) flush(' ');
          segs.push({ t: s.slice(0, cut).trim(), sep: ' ' });
          s = s.slice(cut).trim();
        }
        if (cur && cur.length + s.length + 1 > maxLen) {
          flush(' ');
        }
        cur = cur ? `${cur} ${s}` : s;
      });

      const lineSep =
        li < lines.length - 1 ? '\n' : pi < paras.length - 1 ? '\n\n' : '';
      flush(lineSep);
    });
  });

  return segs.length ? segs : [{ t: trimmed, sep: '' }];
}

export function countWords(s: string): number {
  const t = (s || '').trim();
  return t ? t.split(/\s+/).length : 0;
}

export function getTextDirection(code: string): 'rtl' | 'ltr' | 'auto' {
  if (code === 'auto') return 'auto';
  return code === 'ku-Ar' || code === 'ar' || code === 'fa' ? 'rtl' : 'ltr';
}

const SPEECH_LOCALES: Record<string, string> = {
  ar: 'ar-SA',
  en: 'en-US',
  de: 'de-DE',
  tr: 'tr-TR',
  fr: 'fr-FR',
  fa: 'fa-IR',
  es: 'es-ES',
  it: 'it-IT',
  nl: 'nl-NL',
  sv: 'sv-SE',
  ru: 'ru-RU',
  zh: 'zh-CN',
  ja: 'ja-JP',
};

export function getSpeechLocale(code: string): string | null {
  if (code === 'ku-Ar' || code === 'ku-Latn' || code === 'auto') return null;
  return SPEECH_LOCALES[code] || code;
}

export function computeSwappedLanguages(
  from: string,
  to: string
): { from: string; to: string } {
  if (from === 'auto') {
    return {
      from: to,
      to: to === 'ku-Ar' ? 'en' : 'ku-Ar',
    };
  }
  return { from: to, to: from };
}

export function buildPrompts(params: {
  mode: TranslateMode;
  text: string;
  translation?: string;
  from: string;
  to: string;
  style?: TranslationStyle;
  ui?: UiLang;
  hasImage?: boolean;
}): { systemPrompt: string; userPrompt: string } {
  const {
    mode,
    text,
    translation = '',
    from,
    to,
    style = 'normal',
    ui = 'ku',
    hasImage = false,
  } = params;
  const fromName = LANG_NAMES[from] || from;
  const toName = LANG_NAMES[to] || to;
  const isBadiniTarget = to === 'ku-Ar' || to === 'ku-Latn';

  if (mode === 'fix') {
    const scriptHint =
      from === 'ku-Latn'
        ? 'Write in Hawar Latin script (ê, î, û, ç, ş).'
        : from === 'ku-Ar'
        ? 'Write in Kurdish Arabic script (پ، چ، ژ، ڤ، گ، ێ، ۆ، ک، ی، ە).'
        : 'Keep the exact same script (Arabic script or Hawar Latin) that the user wrote in.';
    return {
      systemPrompt: [
        `You are a native Badini Kurdish (Behdini) language editor.`,
        `Fix spelling, grammar, ergativity, word spacing, and punctuation mistakes in the user's text.`,
        BADINI_STYLE_RULES,
        `- ${scriptHint}`,
        `- Output ONLY the corrected text with NO explanations, NO quotes, and NO markdown.`,
      ].join('\n'),
      userPrompt: text,
    };
  }

  if (mode === 'explain') {
    const explainLang = UI_LANG_NAMES[ui] || UI_LANG_NAMES.ku;
    return {
      systemPrompt: [
        `You are a native, clear language teacher specializing in Badini Kurdish (Behdini) and world languages.`,
        `Write your entire response in ${explainLang}.`,
        ui === 'ku' ? BADINI_STYLE_RULES : '',
        `Provide:`,
        `1) A brief, natural explanation of the meaning and grammar (2 short lines, simple grammar terms, NO invented words).`,
        `2) 2 practical example sentences with translations.`,
        `Strict rules: Do NOT write any greeting (like "سلاڤ"), do NOT use markdown symbols (**, *, #), and double-check every Badini word.`,
      ]
        .filter(Boolean)
        .join('\n'),
      userPrompt: [
        `Source language: ${fromName}`,
        `Target language: ${toName}`,
        text ? `Original: ${text}` : '',
        translation ? `Translation: ${translation}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    };
  }

  const styleDesc =
    style === 'formal'
      ? 'Use a formal, polite, and professional tone.'
      : style === 'everyday'
      ? 'Use natural everyday spoken language.'
      : 'Use clear, accurate, and natural language.';

  return {
    systemPrompt: [
      `You are an elite native translator specializing in Badini Kurdish (Behdini) and world languages.`,
      `Source language: ${fromName}.`,
      `Target language: ${toName}.`,
      `Style: ${styleDesc}`,
      isBadiniTarget ? BADINI_STYLE_RULES : '',
      `Output rules:`,
      `- Output ONLY the final translation without explanations, quotes, greetings, or markdown.`,
      hasImage
        ? `- Read all visible text in the image and translate it accurately. If there is no readable text in the image and no user text was provided, reply with exactly: __NO_TEXT__`
        : '',
    ]
      .filter(Boolean)
      .join('\n'),
    userPrompt: text || 'Read the visible text in the image and translate it.',
  };
}
