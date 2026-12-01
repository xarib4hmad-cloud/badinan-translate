import { GoogleGenAI, ThinkingLevel } from '@google/genai';

type TranslateMode = 'translate' | 'fix' | 'explain';
type TranslationStyle = 'normal' | 'formal' | 'everyday';
type UiLang = 'ku' | 'ar' | 'en';

const MAX_CHARS = 3000;

const FREE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-4-hydrogen',
];

const ENV_MODEL = process.env.GEMINI_MODEL?.trim();
const MODEL_CHAIN = Array.from(
  new Set([ENV_MODEL, ...FREE_MODELS].filter((m): m is string => Boolean(m)))
);

const LANG_NAMES: Record<string, string> = {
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

const UI_LANG_NAMES: Record<UiLang, string> = {
  ku: 'Badini Kurdish (Behdini dialect, Arabic script)',
  ar: 'Arabic',
  en: 'English',
};

const BADINI_STYLE_RULES = `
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
   - Arabic script spelling: Use Kurdish ک (not ك), ی (not ي), ە (not ه at word ends), never Arabic ؤ, and NEVER write "ەا" together (write نموونەیا, NOT نموونەا).
`.trim();

const BADINI_SUBSTRING_FIXES: Record<string, string> = {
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

const BADINI_WORD_FIXES: ReadonlyArray<readonly [string, string]> = [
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

function cleanOutput(raw: string, polishBadini: boolean): string {
  let out = (raw || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<think>[\s\S]*$/gi, '')
    .replace(/\*\*/g, '')
    .replace(/^#{1,4}\s+/gm, '')
    .trim();

  if (polishBadini) {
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

function hasSoraniWords(text: string): boolean {
  if (!text.trim()) return false;
  for (const wrong of Object.keys(BADINI_SUBSTRING_FIXES)) {
    if (text.includes(wrong)) return true;
  }
  for (const [wrong] of BADINI_WORD_FIXES) {
    const re = new RegExp(`${BOUNDARY_PREFIX}${wrong}${BOUNDARY_SUFFIX}`, 'g');
    if (re.test(text)) return true;
  }
  return false;
}

function buildPrompts(params: {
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

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({ apiKey });
}

function isAuthError(err: unknown): boolean {
  const statusCode =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  const message = err instanceof Error ? err.message : String(err ?? '');
  const lower = message.toLowerCase();
  return (
    statusCode === 401 ||
    statusCode === 403 ||
    lower.includes('api_key') ||
    lower.includes('api key') ||
    lower.includes('permission_denied') ||
    lower.includes('access_token_scope_insufficient')
  );
}

function isTransientHighDemand(err: unknown): boolean {
  const statusCode =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  const message = err instanceof Error ? err.message : String(err ?? '');
  const lower = message.toLowerCase();
  return (
    statusCode === 503 ||
    lower.includes('"code":503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  );
}

function classifyGeminiError(err: unknown): { status: number; code: string } {
  console.error('[api/translate] Gemini error:', err);
  const statusCode =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  const message =
    err instanceof Error ? err.message : String(err ?? 'Unknown error');
  const lower = message.toLowerCase();

  if (isAuthError(err)) {
    return { status: 401, code: 'api_key' };
  }
  if (
    statusCode === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('429')
  ) {
    return { status: 429, code: 'quota' };
  }
  if (isTransientHighDemand(err)) {
    return { status: 503, code: 'busy' };
  }
  if (lower.includes('timeout') || lower.includes('abort')) {
    return { status: 504, code: 'timeout' };
  }
  return { status: 500, code: 'server' };
}

function getModelConfig(
  model: string,
  systemInstruction: string
): Record<string, unknown> {
  const config: Record<string, unknown> = { systemInstruction };
  if (
    model.startsWith('gemini-3.6') ||
    model.startsWith('gemini-3.8') ||
    model.startsWith('gemini-4')
  ) {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
  }
  return config;
}

async function generateWithResilience(
  ai: GoogleGenAI,
  contents:
    | string
    | { parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> },
  systemInstruction: string
): Promise<{ text: string; modelUsed: string }> {
  let lastErr: unknown;

  for (const model of MODEL_CHAIN) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents,
        config: getModelConfig(model, systemInstruction),
      });
      const text = res.text ?? '';
      if (!text.trim()) {
        throw new Error(`Empty response from ${model}`);
      }
      return { text, modelUsed: model };
    } catch (err) {
      lastErr = err;
      console.warn(`[api/translate] Model ${model} failed, trying next:`, err);
      if (isAuthError(err)) {
        throw err;
      }
    }
  }

  throw lastErr;
}

async function proofreadBadini(
  ai: GoogleGenAI,
  draft: string,
  preferredModel: string
): Promise<{ text: string; reviewed: boolean }> {
  const proofSystem = [
    `You are a strict Badini Kurdish (Behdini, Duhok/Zakho) proofreader.`,
    `Fix ONLY:`,
    `1) Spelling typos (نموونەا -> نموونەیا, پێتڤی -> پێدڤی, تشتکی -> تشتەکی, مالبۆر -> بالکۆن, هزرۆرامان -> هزر و ڕامان, Arabic ك/ي -> ک/ی).`,
    `2) Sorani words -> pure Badini (زۆر -> گەلەک, چۆن -> چاوا, نییە -> نینە, لەگەڵ -> دگەل, بەڵام -> لێ, بەڵێ -> بەلێ, هوا -> سەقا, ئێستا -> نوکە, یەکەم -> ئێکەم, خانوو -> خانی/شقە, ژوور -> ژۆر, بیر لێ/وێ -> هزر تێدا, پێش هەمی -> بەری هەمی, چی -> چ, نزیک -> نێزیک, مەهـ/مەهانە/مانگ -> هەیڤ/هەیڤانە).`,
    `3) Badini ergative grammar (کردم -> من کر, ئەز دخوازم -> من دڤێت, ئەز پێدڤی ب ... مە -> من پێدڤی ب ... هەیە, کاری خۆ -> کارێ خۆ).`,
    `Keep the exact same meaning, language, and format. If it is already pure Badini, output it unchanged.`,
    `Output ONLY the final text with NO comments, NO greetings, and NO markdown.`,
  ].join('\n');

  try {
    const res = await ai.models.generateContent({
      model: preferredModel,
      contents: draft,
      config: getModelConfig(preferredModel, proofSystem),
    });
    const edited = cleanOutput(res.text ?? '', true);
    if (
      edited &&
      edited.length >= draft.length * 0.45 &&
      edited.length <= draft.length * 1.55
    ) {
      return { text: edited, reviewed: true };
    }
  } catch {
    // Keep polished first pass if proofreading fails
  }
  return { text: draft, reviewed: false };
}

interface VercelLikeRequest {
  method?: string;
  body?: unknown;
  on?: (event: string, listener: (chunk?: unknown) => void) => void;
}

interface VercelLikeResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => {
    json: (payload: unknown) => void;
    end: () => void;
  };
}

async function readBodyFallback(
  req: VercelLikeRequest
): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    const parsed = JSON.parse(req.body) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {};
  }
  if (Buffer.isBuffer(req.body)) {
    const parsed = JSON.parse(req.body.toString('utf8')) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {};
  }
  if (typeof req.on !== 'function') {
    return {};
  }

  const raw = await new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on?.('data', (chunk) => {
      if (chunk !== undefined) {
        chunks.push(
          Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
        );
      }
    });
    req.on?.('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on?.('error', (err) => reject(err));
  });

  if (!raw.trim()) return {};
  const parsed = JSON.parse(raw) as unknown;
  return parsed && typeof parsed === 'object'
    ? (parsed as Record<string, unknown>)
    : {};
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse
) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  let body: Record<string, unknown>;
  try {
    body = await readBodyFallback(req);
  } catch {
    return res.status(400).json({ error: 'bad_input' });
  }

  const mode: TranslateMode =
    body.mode === 'fix' || body.mode === 'explain' ? body.mode : 'translate';
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const translation =
    typeof body.translation === 'string' ? body.translation.trim() : '';
  const from = typeof body.from === 'string' ? body.from : 'auto';
  const to = typeof body.to === 'string' ? body.to : 'ku-Ar';
  const style: TranslationStyle =
    body.style === 'formal' || body.style === 'everyday'
      ? body.style
      : 'normal';
  const ui: UiLang =
    body.ui === 'en' || body.ui === 'ar' ? body.ui : 'ku';
  const rawImage =
    mode === 'translate' && body.image && typeof body.image === 'object'
      ? (body.image as { mimeType?: unknown; data?: unknown })
      : null;

  if (!text && !translation && !rawImage?.data) {
    return res.status(400).json({ error: 'bad_input' });
  }
  if (text.length > MAX_CHARS) {
    return res.status(400).json({ error: 'too_many_words' });
  }

  let image: { mimeType: string; data: string } | null = null;
  if (rawImage?.data) {
    const mimeType = String(rawImage.mimeType ?? '');
    const data = String(rawImage.data ?? '');
    if (!mimeType.startsWith('image/') || mimeType === 'image/svg+xml') {
      return res.status(400).json({ error: 'bad_image' });
    }
    if (data.length > 2 * 1024 * 1024) {
      return res.status(413).json({ error: 'too_large' });
    }
    image = { mimeType, data };
  }

  const ai = createAiClient();
  if (!ai) {
    return res.status(401).json({ error: 'api_key' });
  }

  const polishBadini =
    mode === 'fix' ||
    (mode === 'explain' && ui === 'ku') ||
    (mode === 'translate' && to === 'ku-Ar');

  const { systemPrompt, userPrompt } = buildPrompts({
    mode,
    text,
    translation,
    from,
    to,
    style,
    ui,
    hasImage: !!image,
  });

  try {
    const contents = image
      ? {
          parts: [
            { inlineData: { mimeType: image.mimeType, data: image.data } },
            { text: userPrompt },
          ],
        }
      : userPrompt;

    const { text: rawOut, modelUsed } = await generateWithResilience(
      ai,
      contents,
      systemPrompt
    );

    if (rawOut.includes('__NO_TEXT__')) {
      return res
        .status(200)
        .json({ translation: '', noText: true, reviewed: false });
    }

    let result = cleanOutput(rawOut, polishBadini);
    if (!result) {
      return res
        .status(200)
        .json({ translation: '', noText: true, reviewed: false });
    }

    let reviewed = false;
    if (
      polishBadini &&
      mode !== 'explain' &&
      (mode === 'fix' || hasSoraniWords(rawOut))
    ) {
      const checked = await proofreadBadini(ai, result, modelUsed);
      result = checked.text;
      reviewed = checked.reviewed;
    }

    return res.status(200).json({
      translation: result,
      noText: false,
      reviewed,
    });
  } catch (err) {
    const mapped = classifyGeminiError(err);
    return res.status(mapped.status).json({ error: mapped.code });
  }
}
