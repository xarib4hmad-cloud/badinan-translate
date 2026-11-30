import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  MAX_CHARS,
  buildPrompts,
  cleanOutput,
  detectSoraniWords,
  type TranslateMode,
  type TranslationStyle,
  type UiLang,
} from './badini';

const DEFAULT_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientHighDemand(err: unknown): boolean {
  const statusCode =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 0;
  const message =
    err instanceof Error ? err.message : String(err ?? '');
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

  if (
    statusCode === 401 ||
    statusCode === 403 ||
    lower.includes('api_key') ||
    lower.includes('api key') ||
    lower.includes('permission_denied') ||
    lower.includes('access_token_scope_insufficient') ||
    lower.includes('401') ||
    lower.includes('403')
  ) {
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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateContentWithFallback(
  ai: GoogleGenAI,
  contents:
    | string
    | { parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> },
  systemInstruction: string
): Promise<{ text: string; modelUsed: string }> {
  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    return { text: response.text ?? '', modelUsed: DEFAULT_MODEL };
  } catch (err) {
    if (!isTransientHighDemand(err)) {
      throw err;
    }
    await sleep(900);
    const retryResponse = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    return { text: retryResponse.text ?? '', modelUsed: DEFAULT_MODEL };
  }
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
      config: {
        systemInstruction: proofSystem,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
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

export async function executeTranslation(
  body: Record<string, unknown>
): Promise<{ status: number; payload: Record<string, unknown> }> {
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
    return { status: 400, payload: { error: 'bad_input' } };
  }
  if (text.length > MAX_CHARS) {
    return { status: 400, payload: { error: 'too_many_words' } };
  }

  let image: { mimeType: string; data: string } | null = null;
  if (rawImage?.data) {
    const mimeType = String(rawImage.mimeType ?? '');
    const data = String(rawImage.data ?? '');
    if (!mimeType.startsWith('image/') || mimeType === 'image/svg+xml') {
      return { status: 400, payload: { error: 'bad_image' } };
    }
    if (data.length > 2 * 1024 * 1024) {
      return { status: 413, payload: { error: 'too_large' } };
    }
    image = { mimeType, data };
  }

  const ai = createAiClient();
  if (!ai) {
    return { status: 401, payload: { error: 'api_key' } };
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

    const { text: rawOut, modelUsed } = await generateContentWithFallback(
      ai,
      contents,
      systemPrompt
    );

    if (rawOut.includes('__NO_TEXT__')) {
      return {
        status: 200,
        payload: { translation: '', noText: true, reviewed: false },
      };
    }

    let result = cleanOutput(rawOut, polishBadini);
    if (!result) {
      return {
        status: 200,
        payload: { translation: '', noText: true, reviewed: false },
      };
    }

    let reviewed = false;
    if (
      polishBadini &&
      mode !== 'explain' &&
      (mode === 'fix' || detectSoraniWords(rawOut).length > 0)
    ) {
      const checked = await proofreadBadini(ai, result, modelUsed);
      result = checked.text;
      reviewed = checked.reviewed;
    }

    return {
      status: 200,
      payload: {
        translation: result,
        noText: false,
        reviewed,
      },
    };
  } catch (err) {
    const mapped = classifyGeminiError(err);
    return { status: mapped.status, payload: { error: mapped.code } };
  }
}
