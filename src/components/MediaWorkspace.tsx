import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  Check,
  Copy,
  Download,
  Eraser,
  FileText,
  Image as ImageIcon,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  MAX_CHARS,
  computeSwappedLanguages,
  countWords,
  getSpeechLocale,
  getTextDirection,
  type TranslationStyle,
  type UiLang,
} from '../utils/badini';
import {
  LANGUAGES,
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

interface MediaWorkspaceProps {
  uiLang: UiLang;
  dict: UiDictionary;
  fromLang: string;
  toLang: string;
  style: TranslationStyle;
  onFromLangChange: (code: string) => void;
  onToLangChange: (code: string) => void;
  onStyleChange: (style: TranslationStyle) => void;
  onSaveHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
}

export function MediaWorkspace({
  uiLang,
  dict,
  fromLang,
  toLang,
  style,
  onFromLangChange,
  onToLangChange,
  onStyleChange,
  onSaveHistory,
}: MediaWorkspaceProps) {
  const [imageData, setImageData] = useState<ImagePayload | null>(null);
  const [docName, setDocName] = useState<string>('');
  const [docText, setDocText] = useState<string>('');
  const [resultText, setResultText] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [statusState, setStatusState] = useState<{
    key?: keyof UiDictionary;
    suffix?: string;
    isError: boolean;
  }>({ isError: false });

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const statusText = statusState.key
    ? `${dict[statusState.key]}${statusState.suffix || ''}`
    : '';
  const speechLocale = getSpeechLocale(toLang);
  const wordCount = useMemo(() => countWords(resultText), [resultText]);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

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

          setDocName('');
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

  const handleDocumentFile = async (file?: File) => {
    if (!file) return;
    try {
      const content = await file.text();
      setImageData(null);
      setDocName(file.name);
      if (content.length > MAX_CHARS) {
        setDocText(content.slice(0, MAX_CHARS));
        setStatusState({ key: 'tooLong', isError: true });
      } else {
        setDocText(content);
        setStatusState({ isError: false });
      }
    } catch {
      setStatusState({ key: 'server', isError: true });
    }
  };

  const clearMedia = () => {
    stopSpeech();
    setImageData(null);
    setDocName('');
    setDocText('');
    setResultText('');
    setStatusState({ isError: false });
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
    if (docInputRef.current) docInputRef.current.value = '';
  };

  const handleTranslate = async () => {
    if (busy) return;
    const trimmed = docText.trim();
    if (!trimmed && !imageData) {
      setStatusState({ key: 'empty', isError: true });
      return;
    }
    if (trimmed.length > MAX_CHARS) {
      setStatusState({ key: 'tooLong', isError: true });
      return;
    }

    stopSpeech();
    setBusy(true);
    setStatusState({ key: 'working', isError: false });
    setResultText('');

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

      const output = (data.translation || '').trim();
      if (!output) {
        setStatusState({ key: 'noText', isError: true });
        return;
      }

      setResultText(output);
      onSaveHistory({
        fromCode: fromLang,
        toCode: toLang,
        style,
        input: trimmed || docName,
        output,
        hasImage: Boolean(imageData),
      });
      setStatusState({ isError: false });
    } catch (err) {
      setStatusState({ key: mapApiErrorToKey(err), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleSwap = () => {
    stopSpeech();
    const next = computeSwappedLanguages(fromLang, toLang);
    onFromLangChange(next.from);
    onToLangChange(next.to);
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

  const handleDownloadTxt = () => {
    if (!resultText) return;
    const blob = new Blob([resultText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const baseName = docName ? docName.replace(/\.[^.]+$/, '') : 'translation';
    a.href = url;
    a.download = `${baseName}-${toLang}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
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

  return (
    <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
          {dict.mediaTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          {dict.mediaDesc}
        </p>
      </div>

      {/* Language Selector Row */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 sm:gap-3 items-center mb-4">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-3 min-w-0">
          <label
            htmlFor="mediaFromLang"
            className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
          >
            {dict.from}
          </label>
          <select
            id="mediaFromLang"
            value={fromLang}
            onChange={(e) => onFromLangChange(e.target.value)}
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
          className="h-10 sm:h-11 w-full sm:w-11 inline-flex items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-3 min-w-0">
          <label
            htmlFor="mediaToLang"
            className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
          >
            {dict.to}
          </label>
          <select
            id="mediaToLang"
            value={toLang}
            onChange={(e) => {
              stopSpeech();
              onToLangChange(e.target.value);
            }}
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

      {/* Style Bar */}
      <div className="flex items-center gap-2.5 flex-wrap mb-4">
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

      {/* Media & Document Upload / Result Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
        <section className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden min-w-0">
          <div className="flex items-center justify-between px-4 pt-3 pb-2 text-xs border-b border-slate-200/70 dark:border-slate-800/80">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {docName ? docName : dict.inputTitle}
            </span>
            <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
              {docText.length} / {MAX_CHARS}
            </span>
          </div>

          <div className="p-3 flex flex-wrap gap-2 border-b border-slate-200/70 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{dict.camera}</span>
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{dict.gallery}</span>
            </button>
            <button
              type="button"
              onClick={() => docInputRef.current?.click()}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/50 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{dict.uploadDocBtn}</span>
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
            <input
              ref={docInputRef}
              type="file"
              accept=".txt,.md,.csv,.log,text/plain"
              hidden
              onChange={(e) => handleDocumentFile(e.target.files?.[0])}
            />
          </div>

          {imageData && (
            <div className="mx-3 mt-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center gap-3">
              <img
                src={imageData.previewUrl}
                alt={dict.imagePreviewAlt}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300 truncate flex-1">
                {imageData.name}
              </span>
              <button
                type="button"
                onClick={() => setImageData(null)}
                aria-label={dict.removeImage}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <textarea
            value={docText}
            onChange={(e) => setDocText(e.target.value)}
            maxLength={MAX_CHARS}
            placeholder={dict.uploadImageHint}
            dir={getTextDirection(fromLang)}
            className="w-full h-44 sm:h-52 resize-y bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-sm sm:text-base leading-relaxed outline-none"
          />

          <div className="mt-auto flex items-center justify-between gap-2 px-3 py-2.5 border-t border-slate-200/70 dark:border-slate-800/80">
            <button
              type="button"
              onClick={clearMedia}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>{dict.clear}</span>
            </button>
            <button
              type="button"
              onClick={handleTranslate}
              disabled={busy}
              className="h-9 px-5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {busy ? dict.translatingBtn : dict.translate}
            </button>
          </div>
        </section>

        <section className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden min-w-0">
          <div className="flex items-center justify-between px-4 pt-3 pb-2 text-xs border-b border-slate-200/70 dark:border-slate-800/80">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {dict.outputTitle}
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-[180px]">
              {getLanguageLabel(toLang, uiLang)}
            </span>
          </div>

          <textarea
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
            className="w-full flex-1 min-h-52 resize-y bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-sm sm:text-base leading-relaxed outline-none"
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
                onClick={handleDownloadTxt}
                disabled={!resultText}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/50 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{dict.downloadTxt}</span>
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
    </section>
  );
}
