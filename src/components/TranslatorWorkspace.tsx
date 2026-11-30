import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  Check,
  Copy,
  Eraser,
  Image as ImageIcon,
  Lightbulb,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  MAX_CHARS,
  cleanOutput,
  computeSwappedLanguages,
  countWords,
  detectSoraniWords,
  getSpeechLocale,
  getTextDirection,
  type TranslationStyle,
  type UiLang,
} from '../utils/badini';
import {
  LANGUAGES,
  QUICK_PHRASES,
  getLanguageLabel,
  type UiDictionary,
} from '../utils/i18n';
import {
  callApiWithRetry,
  runChunkedRequest,
  type ImagePayload,
} from '../utils/api';
import { mapApiErrorToKey } from '../utils/errors';
import type { HistoryItem } from './HistorySection';

interface TranslatorWorkspaceProps {
  uiLang: UiLang;
  dict: UiDictionary;
  fromLang: string;
  toLang: string;
  style: TranslationStyle;
  sourceText: string;
  resultText: string;
  onFromLangChange: (code: string) => void;
  onToLangChange: (code: string) => void;
  onStyleChange: (style: TranslationStyle) => void;
  onSourceTextChange: (text: string) => void;
  onResultTextChange: (text: string) => void;
  onSaveHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
}

export function TranslatorWorkspace({
  uiLang,
  dict,
  fromLang,
  toLang,
  style,
  sourceText,
  resultText,
  onFromLangChange,
  onToLangChange,
  onStyleChange,
  onSourceTextChange,
  onResultTextChange,
  onSaveHistory,
}: TranslatorWorkspaceProps) {
  const [imageData, setImageData] = useState<ImagePayload | null>(null);
  const [busyAction, setBusyAction] = useState<
    null | 'translate' | 'fix' | 'explain'
  >(null);
  const [statusState, setStatusState] = useState<{
    key?: keyof UiDictionary;
    suffix?: string;
    isError: boolean;
  }>({ isError: false });
  const [explainText, setExplainText] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const statusText = statusState.key
    ? `${dict[statusState.key]}${statusState.suffix || ''}`
    : '';

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const lastRequestRef = useRef<number>(0);

  const speechLocale = getSpeechLocale(toLang);
  const wordCount = useMemo(() => countWords(resultText), [resultText]);
  const soraniMatches = useMemo(() => {
    if (fromLang !== 'ku-Ar' && fromLang !== 'auto') return [];
    return detectSoraniWords(sourceText);
  }, [fromLang, sourceText]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const mapErrorToKey = mapApiErrorToKey;

  const handleImageFile = (file?: File) => {
    if (!file) return;
    const mime = (file.type || '').toLowerCase();
    if (
      !mime.startsWith('image/') ||
      mime === 'image/svg+xml' ||
      mime === 'image/gif'
    ) {
      setStatusState({ key: 'imageType', isError: true });
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setStatusState({ key: 'imageSize', isError: true });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setStatusState({ key: 'imageBad', isError: true });
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          let q = 0.82;
          let dataUrl = '';
          do {
            dataUrl = canvas.toDataURL('image/jpeg', q);
            q -= 0.1;
          } while (dataUrl.length > 1.4 * 1024 * 1024 && q >= 0.42);

          if (dataUrl.length > 1.4 * 1024 * 1024) {
            setStatusState({ key: 'imageSize', isError: true });
            return;
          }

          setImageData({
            mimeType: 'image/jpeg',
            data: dataUrl.split(',')[1] || '',
            name: file.name || 'image.jpg',
            previewUrl: dataUrl,
          });
          setStatusState({ isError: false });
        } catch {
          setStatusState({ key: 'imageBad', isError: true });
        }
      };
      img.onerror = () => setStatusState({ key: 'imageBad', isError: true });
      img.src = String(reader.result || '');
    };
    reader.onerror = () => setStatusState({ key: 'imageBad', isError: true });
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageData(null);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const checkRateAndLength = (text: string): boolean => {
    if (text.length > MAX_CHARS) {
      setStatusState({ key: 'tooLong', isError: true });
      return false;
    }
    const now = Date.now();
    if (now - lastRequestRef.current < 1000) {
      setStatusState({ key: 'rate', isError: true });
      return false;
    }
    lastRequestRef.current = now;
    return true;
  };

  const handleTranslate = async () => {
    if (busyAction) return;
    const trimmed = sourceText.trim();
    if (!trimmed && !imageData) {
      setStatusState({ key: 'empty', isError: true });
      return;
    }
    if (!checkRateAndLength(trimmed)) return;

    stopSpeech();
    setBusyAction('translate');
    setStatusState({ key: 'working', isError: false });
    onResultTextChange('');
    setExplainText('');

    try {
      const base = {
        mode: 'translate' as const,
        from: fromLang,
        to: toLang,
        style,
        ui: uiLang,
      };
      const data = imageData
        ? await callApiWithRetry({
            ...base,
            text: trimmed,
            image: { mimeType: imageData.mimeType, data: imageData.data },
          })
        : await runChunkedRequest(base, trimmed, (done, total) => {
            setStatusState({
              key: 'working',
              suffix: ` (${done}/${total})`,
              isError: false,
            });
          });

      if (data.noText && !trimmed) {
        setStatusState({ key: 'noText', isError: true });
        return;
      }

      const result = (data.translation || '').trim();
      if (!result) {
        setStatusState({ key: 'noText', isError: true });
        return;
      }

      onResultTextChange(result);
      onSaveHistory({
        fromCode: fromLang,
        toCode: toLang,
        style,
        input: trimmed,
        output: result,
        hasImage: Boolean(imageData),
      });
      setStatusState({ isError: false });
    } catch (err) {
      setStatusState({ key: mapErrorToKey(err), isError: true });
    } finally {
      setBusyAction(null);
    }
  };

  const handleFixBadini = async () => {
    if (busyAction) return;
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setStatusState({ key: 'empty', isError: true });
      return;
    }
    if (!checkRateAndLength(trimmed)) return;

    setBusyAction('fix');
    setStatusState({ key: 'fixing', isError: false });

    try {
      const fixFrom =
        fromLang === 'ku-Ar' || fromLang === 'ku-Latn' ? fromLang : 'auto';
      const data = await runChunkedRequest(
        { mode: 'fix', from: fixFrom, to: fixFrom, ui: uiLang },
        trimmed,
        (done, total) => {
          setStatusState({
            key: 'fixing',
            suffix: ` (${done}/${total})`,
            isError: false,
          });
        }
      );

      if (data.translation) {
        onSourceTextChange(data.translation);
        setStatusState({ key: 'fixed', isError: false });
      }
    } catch (err) {
      setStatusState({ key: mapErrorToKey(err), isError: true });
    } finally {
      setBusyAction(null);
    }
  };

  const handleExplain = async () => {
    if (busyAction) return;
    const trimmed = sourceText.trim();
    const outTrimmed = resultText.trim();
    if (!trimmed && !outTrimmed) {
      setStatusState({ key: 'empty', isError: true });
      return;
    }
    if (!checkRateAndLength(trimmed)) return;

    setBusyAction('explain');
    setStatusState({ key: 'explaining', isError: false });

    try {
      const data = await callApiWithRetry({
        mode: 'explain',
        text: trimmed.slice(0, 800),
        translation: outTrimmed.slice(0, 800),
        from: fromLang,
        to: toLang,
        ui: uiLang,
      });

      if (data.translation) {
        setExplainText(data.translation);
        setStatusState({ isError: false });
      }
    } catch (err) {
      setStatusState({ key: mapErrorToKey(err), isError: true });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSwap = () => {
    stopSpeech();
    const next = computeSwappedLanguages(fromLang, toLang);
    onFromLangChange(next.from);
    onToLangChange(next.to);
    if (resultText.trim()) {
      const prevSource = sourceText;
      onSourceTextChange(resultText);
      onResultTextChange(prevSource);
    }
    if (imageData) clearImage();
    setExplainText('');
    setStatusState({ isError: false });
  };

  const handleClearAll = () => {
    stopSpeech();
    onSourceTextChange('');
    onResultTextChange('');
    setExplainText('');
    clearImage();
    setStatusState({ isError: false });
  };

  const handleCopy = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setStatusState({ key: 'network', isError: true });
    }
  };

  const handleSpeakToggle = () => {
    if (!resultText || !speechLocale || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(resultText);
    utterance.lang = speechLocale;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleLocalBadiniConvert = () => {
    const cleaned = cleanOutput(sourceText, true);
    onSourceTextChange(cleaned);
    setStatusState({ key: 'fixed', isError: false });
  };

  const isBusy = busyAction !== null;
  const charCount = sourceText.length;
  const isOverLimit = charCount > MAX_CHARS;

  return (
    <main
      id="translator"
      className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 sm:p-6"
    >
      {/* Language Selector Row */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 sm:gap-3 items-center mb-4">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-3 min-w-0">
          <label
            htmlFor="fromLang"
            className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
          >
            {dict.from}
          </label>
          <select
            id="fromLang"
            value={fromLang}
            onChange={(e) => onFromLangChange(e.target.value)}
            aria-label={dict.from}
            className="w-full py-3 bg-transparent text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium outline-none min-w-0 cursor-pointer"
          >
            <option value="auto" className="bg-white dark:bg-slate-900">
              {dict.autoDetect}
            </option>
            {LANGUAGES.map((l) => (
              <option
                key={l.code}
                value={l.code}
                className="bg-white dark:bg-slate-900"
              >
                {l[uiLang]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          aria-label={dict.swapLabel}
          title={dict.swapLabel}
          className="h-10 sm:h-11 w-full sm:w-11 inline-flex items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-3 min-w-0">
          <label
            htmlFor="toLang"
            className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
          >
            {dict.to}
          </label>
          <select
            id="toLang"
            value={toLang}
            onChange={(e) => {
              stopSpeech();
              onToLangChange(e.target.value);
            }}
            aria-label={dict.to}
            className="w-full py-3 bg-transparent text-slate-900 dark:text-slate-100 text-xs sm:text-sm font-medium outline-none min-w-0 cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option
                key={l.code}
                value={l.code}
                className="bg-white dark:bg-slate-900"
              >
                {l[uiLang]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Style Segmented Control + Quick Samples */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {dict.style}
          </span>
          <div
            role="group"
            aria-label={dict.style}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
          >
            {(
              [
                ['normal', dict.normal],
                ['formal', dict.formal],
                ['everyday', dict.everyday],
              ] as const
            ).map(([key, label]) => {
              const active = style === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onStyleChange(key)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {dict.quickTryLabel}
          </span>
          {QUICK_PHRASES.map((phrase) => (
            <button
              key={phrase.id}
              type="button"
              onClick={() => {
                onFromLangChange(phrase.from);
                onToLangChange(phrase.to);
                onSourceTextChange(phrase.text);
                onResultTextChange('');
                setExplainText('');
                setStatusState({ isError: false });
              }}
              className="text-teal-700 dark:text-teal-400 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              {phrase.label[uiLang]}
            </button>
          ))}
        </div>
      </div>

      {/* Dual Editors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
        {/* Source Editor */}
        <section className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden min-w-0">
          <div className="flex items-center justify-between px-4 pt-3 pb-1 text-xs">
            <label
              htmlFor="sourceText"
              className="font-bold text-slate-800 dark:text-slate-200"
            >
              {dict.inputTitle}
            </label>
            <span
              className={`font-mono-nums text-xs ${
                isOverLimit
                  ? 'text-rose-600 dark:text-rose-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {charCount} / {MAX_CHARS}
            </span>
          </div>

          <textarea
            id="sourceText"
            value={sourceText}
            onChange={(e) => onSourceTextChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handleTranslate();
              }
            }}
            maxLength={MAX_CHARS}
            placeholder={dict.inputPlaceholder}
            dir={getTextDirection(fromLang)}
            className="w-full h-48 sm:h-56 resize-y bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-base leading-relaxed outline-none"
          />

          {/* Sorani Detector Inline Alert */}
          {soraniMatches.length > 0 && (
            <div className="mx-3 mb-2 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/40 flex items-center justify-between gap-2 text-xs">
              <span className="text-amber-900 dark:text-amber-200 leading-relaxed">
                {dict.soraniFoundPrefix}{' '}
                {soraniMatches.map((m) => m.word).join(' · ')}
              </span>
              <button
                type="button"
                onClick={handleLocalBadiniConvert}
                className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-medium hover:bg-amber-700 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {dict.soraniCleanBtn}
              </button>
            </div>
          )}

          {/* Attached Image Preview */}
          {imageData && (
            <div className="mx-3 mb-2 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center gap-3">
              <img
                src={imageData.previewUrl}
                alt={dict.imagePreviewAlt}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <span className="text-xs text-slate-600 dark:text-slate-300 truncate flex-1">
                {imageData.name}
              </span>
              <button
                type="button"
                onClick={clearImage}
                aria-label={dict.removeImage}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 px-3 py-2.5 border-t border-slate-200/70 dark:border-slate-800/80 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleClearAll}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{dict.clear}</span>
              </button>
              <button
                type="button"
                onClick={handleFixBadini}
                disabled={isBusy}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/50 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{dict.fixBadini}</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {dict.maxWords}
            </span>
          </div>
        </section>

        {/* Output Editor */}
        <section className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden min-w-0">
          <div className="flex items-center justify-between px-4 pt-3 pb-1 text-xs">
            <label
              htmlFor="resultText"
              className="font-bold text-slate-800 dark:text-slate-200"
            >
              {dict.outputTitle}
            </label>
            <span className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-[180px]">
              {getLanguageLabel(toLang, uiLang)}
            </span>
          </div>

          <textarea
            id="resultText"
            readOnly
            value={resultText}
            placeholder={dict.outputPlaceholder}
            dir={
              resultText
                ? getTextDirection(toLang)
                : uiLang === 'en'
                ? 'ltr'
                : 'rtl'
            }
            className="w-full h-48 sm:h-56 resize-y bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-base leading-relaxed outline-none"
          />

          <div className="mt-auto flex items-center justify-between gap-2 px-3 py-2.5 border-t border-slate-200/70 dark:border-slate-800/80 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!resultText}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? dict.copied : dict.copy}</span>
              </button>

              {speechLocale && resultText.trim() && (
                <button
                  type="button"
                  onClick={handleSpeakToggle}
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {speaking ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>{speaking ? dict.stopSpeak : dict.speak}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleExplain}
                disabled={isBusy}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/50 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{dict.explainBtn}</span>
              </button>
            </div>

            {wordCount > 0 && (
              <span className="font-mono-nums text-[11px] text-slate-500 dark:text-slate-400">
                {wordCount} {dict.wordsUnit}
              </span>
            )}
          </div>
        </section>
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between gap-3 mt-4 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            aria-label={dict.camera}
            title={dict.camera}
            className="h-11 w-11 inline-flex items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            aria-label={dict.gallery}
            title={dict.gallery}
            className="h-11 w-11 inline-flex items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
          </button>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => handleImageFile(e.target.files?.[0])}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleImageFile(e.target.files?.[0])}
          />
        </div>

        <button
          type="button"
          onClick={handleTranslate}
          disabled={isBusy}
          className="h-11 px-7 rounded-2xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white text-sm font-bold shadow-sm disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap min-w-[150px]"
        >
          {busyAction === 'translate' ? dict.translatingBtn : dict.translate}
        </button>
      </div>

      {/* Status & Error Line */}
      <div
        role="status"
        aria-live="polite"
        className={`min-h-6 mt-3 text-xs leading-relaxed ${
          statusState.isError
            ? 'text-rose-600 dark:text-rose-400 font-medium'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        {statusText}
      </div>

      {/* AI Explanation Box */}
      {explainText && (
        <div className="mt-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
              {dict.explainTitle}
            </span>
            <button
              type="button"
              onClick={() => setExplainText('')}
              aria-label={dict.close}
              className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div
            dir="auto"
            className="text-sm leading-loose text-slate-800 dark:text-slate-200 whitespace-pre-wrap"
          >
            {explainText}
          </div>
        </div>
      )}
    </main>
  );
}
