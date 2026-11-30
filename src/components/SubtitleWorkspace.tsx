import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Captions,
  Download,
  Eraser,
  FileUp,
  Play,
} from 'lucide-react';
import {
  computeSwappedLanguages,
  getTextDirection,
  type TranslationStyle,
  type UiLang,
} from '../utils/badini';
import { LANGUAGES, type UiDictionary } from '../utils/i18n';
import { callApiWithRetry } from '../utils/api';
import { mapApiErrorToKey } from '../utils/errors';
import {
  SAMPLE_SRT,
  parseSubtitles,
  serializeSubtitles,
  type ParsedSubtitles,
} from '../utils/subtitles';

interface SubtitleWorkspaceProps {
  uiLang: UiLang;
  dict: UiDictionary;
  fromLang: string;
  toLang: string;
  style: TranslationStyle;
  onFromLangChange: (code: string) => void;
  onToLangChange: (code: string) => void;
  onStyleChange: (style: TranslationStyle) => void;
}

const CUE_SEP = '\n<<<CUE_SPLIT>>>\n';
const BATCH_SIZE = 5;

export function SubtitleWorkspace({
  uiLang,
  dict,
  fromLang,
  toLang,
  style,
  onFromLangChange,
  onToLangChange,
  onStyleChange,
}: SubtitleWorkspaceProps) {
  const [filename, setFilename] = useState<string>('subtitles.srt');
  const [parsed, setParsed] = useState<ParsedSubtitles>(() =>
    parseSubtitles(SAMPLE_SRT, 'sample.srt')
  );
  const [translatedCues, setTranslatedCues] = useState<string[]>(() =>
    parseSubtitles(SAMPLE_SRT, 'sample.srt').cues.map(() => '')
  );
  const [busy, setBusy] = useState(false);
  const [statusState, setStatusState] = useState<{
    key?: keyof UiDictionary;
    suffix?: string;
    isError: boolean;
  }>({ isError: false });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const statusText = statusState.key
    ? `${dict[statusState.key]}${statusState.suffix || ''}`
    : '';

  const applyRawSubtitles = (raw: string, nextFilename: string) => {
    const nextParsed = parseSubtitles(raw, nextFilename);
    setFilename(nextFilename);
    setParsed(nextParsed);
    setTranslatedCues(nextParsed.cues.map(() => ''));
    if (nextParsed.cues.length === 0) {
      setStatusState({ key: 'noCues', isError: true });
    } else {
      setStatusState({ isError: false });
    }
  };

  const handleFileUpload = async (file?: File) => {
    if (!file) return;
    try {
      const content = await file.text();
      applyRawSubtitles(content, file.name);
    } catch {
      setStatusState({ key: 'server', isError: true });
    }
  };

  const handleLoadSample = () => {
    applyRawSubtitles(SAMPLE_SRT, 'sample.srt');
  };

  const handleClear = () => {
    setFilename('subtitles.srt');
    setParsed({ format: 'srt', header: '', cues: [] });
    setTranslatedCues([]);
    setStatusState({ isError: false });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSwap = () => {
    const next = computeSwappedLanguages(fromLang, toLang);
    onFromLangChange(next.from);
    onToLangChange(next.to);
  };

  const translateSingleCue = async (text: string): Promise<string> => {
    const res = await callApiWithRetry({
      mode: 'translate',
      text,
      from: fromLang,
      to: toLang,
      style,
      ui: uiLang,
    });
    return (res.translation || '').trim();
  };

  const handleTranslateCues = async () => {
    if (busy) return;
    if (parsed.cues.length === 0) {
      setStatusState({ key: 'noCues', isError: true });
      return;
    }

    setBusy(true);
    const total = parsed.cues.length;
    const nextOutputs = [...translatedCues];
    let done = 0;
    setStatusState({
      key: 'working',
      suffix: ` (0/${total})`,
      isError: false,
    });

    try {
      for (let start = 0; start < parsed.cues.length; start += BATCH_SIZE) {
        const batch = parsed.cues.slice(start, start + BATCH_SIZE);
        const joined = batch.map((c) => c.text).join(CUE_SEP);

        let batchParts: string[] | null = null;
        if (batch.length > 1 && joined.length <= 2200) {
          const batchRes = await callApiWithRetry({
            mode: 'translate',
            text: `Translate each subtitle block separated by <<<CUE_SPLIT>>> and preserve <<<CUE_SPLIT>>> between blocks:\n${joined}`,
            from: fromLang,
            to: toLang,
            style,
            ui: uiLang,
          });
          const candidate = (batchRes.translation || '')
            .split(/<<<CUE_SPLIT>>>/)
            .map((part) => part.trim());
          if (candidate.length === batch.length && candidate.every(Boolean)) {
            batchParts = candidate;
          }
        }

        if (batchParts) {
          batchParts.forEach((txt, offset) => {
            nextOutputs[start + offset] = txt;
          });
          done += batch.length;
          setTranslatedCues([...nextOutputs]);
          setStatusState({
            key: 'working',
            suffix: ` (${done}/${total})`,
            isError: false,
          });
        } else {
          for (let offset = 0; offset < batch.length; offset++) {
            const single = await translateSingleCue(batch[offset].text);
            nextOutputs[start + offset] = single;
            done += 1;
            setTranslatedCues([...nextOutputs]);
            setStatusState({
              key: 'working',
              suffix: ` (${done}/${total})`,
              isError: false,
            });
          }
        }
      }
      setStatusState({ isError: false });
    } catch (err) {
      setStatusState({ key: mapApiErrorToKey(err), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadSubtitle = () => {
    if (parsed.cues.length === 0) return;
    const content = serializeSubtitles(parsed, translatedCues);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const ext = parsed.format;
    const baseName = filename.replace(/\.[^.]+$/, '') || 'subtitles';
    a.href = url;
    a.download = `${baseName}-${toLang}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const hasAnyTranslation = translatedCues.some((t) => t.trim().length > 0);
  const targetDir = getTextDirection(toLang);

  return (
    <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
          {dict.subTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          {dict.subDesc}
        </p>
      </div>

      {/* Language Selector Row */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 sm:gap-3 items-center mb-4">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-3 min-w-0">
          <label
            htmlFor="subFromLang"
            className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
          >
            {dict.from}
          </label>
          <select
            id="subFromLang"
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
            htmlFor="subToLang"
            className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
          >
            {dict.to}
          </label>
          <select
            id="subToLang"
            value={toLang}
            onChange={(e) => onToLangChange(e.target.value)}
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

      {/* Style + Upload / Actions Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileUp className="w-4 h-4" />
            <span>{dict.uploadSrtBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleLoadSample}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-teal-700 dark:text-teal-400 hover:border-teal-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Captions className="w-4 h-4" />
            <span>{dict.loadSampleSrt}</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>{dict.clear}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".srt,.vtt,text/plain"
            hidden
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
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
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
      </div>

      {/* Cue Count + Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 mb-4">
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          <span className="font-mono-nums font-bold text-slate-900 dark:text-slate-100">
            {parsed.cues.length} {dict.cuesCount}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-nums uppercase">{parsed.format}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[180px]">{filename}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleTranslateCues}
            disabled={busy || parsed.cues.length === 0}
            className="h-10 px-5 inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{busy ? dict.translatingBtn : dict.translateCues}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSubtitle}
            disabled={!hasAnyTranslation || parsed.cues.length === 0}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/50 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{dict.downloadSub}</span>
          </button>
        </div>
      </div>

      {/* Cues Table */}
      {parsed.cues.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          {dict.noCues}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-start border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 text-xs font-bold text-slate-600 dark:text-slate-300">
                <th className="py-3 px-3 text-start w-12">#</th>
                <th className="py-3 px-3 text-start w-48">{dict.timingCol}</th>
                <th className="py-3 px-3 text-start">{dict.sourceCol}</th>
                <th className="py-3 px-3 text-start">{dict.targetCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {parsed.cues.map((cue, idx) => (
                <tr
                  key={cue.id}
                  className="bg-white dark:bg-slate-900 align-top"
                >
                  <td className="py-3 px-3 font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                    {cue.index}
                  </td>
                  <td
                    dir="ltr"
                    className="py-3 px-3 font-mono-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap"
                  >
                    {cue.timing}
                  </td>
                  <td
                    dir={getTextDirection(fromLang)}
                    className="py-3 px-3 text-slate-800 dark:text-slate-200 whitespace-pre-wrap"
                  >
                    {cue.text}
                  </td>
                  <td className="py-2 px-3">
                    <textarea
                      rows={2}
                      value={translatedCues[idx] || ''}
                      onChange={(e) => {
                        const next = [...translatedCues];
                        next[idx] = e.target.value;
                        setTranslatedCues(next);
                      }}
                      dir={targetDir}
                      placeholder={dict.outputPlaceholder}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-teal-500 resize-y"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
