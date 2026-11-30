import { useMemo, useState } from 'react';
import { Check, Copy, Eraser, Sparkles, Wand2 } from 'lucide-react';
import {
  MAX_CHARS,
  cleanOutput,
  countWords,
  detectSoraniWords,
  type UiLang,
} from '../utils/badini';
import type { UiDictionary } from '../utils/i18n';
import { runChunkedRequest } from '../utils/api';
import { mapApiErrorToKey } from '../utils/errors';

interface ProofreadWorkspaceProps {
  uiLang: UiLang;
  dict: UiDictionary;
}

export function ProofreadWorkspace({ uiLang, dict }: ProofreadWorkspaceProps) {
  const [script, setScript] = useState<'ku-Ar' | 'ku-Latn'>('ku-Ar');
  const [inputText, setInputText] = useState<string>('');
  const [outputText, setOutputText] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusState, setStatusState] = useState<{
    key?: keyof UiDictionary;
    suffix?: string;
    isError: boolean;
  }>({ isError: false });

  const statusText = statusState.key
    ? `${dict[statusState.key]}${statusState.suffix || ''}`
    : '';
  const soraniMatches = useMemo(() => {
    if (script !== 'ku-Ar') return [];
    return detectSoraniWords(inputText);
  }, [inputText, script]);
  const outputWords = useMemo(() => countWords(outputText), [outputText]);

  const handleInstantCleanup = () => {
    if (!inputText.trim()) {
      setStatusState({ key: 'empty', isError: true });
      return;
    }
    const cleaned = cleanOutput(inputText, script === 'ku-Ar');
    setOutputText(cleaned);
    setStatusState({ key: 'fixed', isError: false });
  };

  const handleDeepProofread = async () => {
    if (busy) return;
    const trimmed = inputText.trim();
    if (!trimmed) {
      setStatusState({ key: 'empty', isError: true });
      return;
    }
    if (trimmed.length > MAX_CHARS) {
      setStatusState({ key: 'tooLong', isError: true });
      return;
    }

    setBusy(true);
    setStatusState({ key: 'fixing', isError: false });
    try {
      const res = await runChunkedRequest(
        { mode: 'fix', from: script, to: script, ui: uiLang },
        trimmed,
        (done, total) => {
          setStatusState({
            key: 'fixing',
            suffix: ` (${done}/${total})`,
            isError: false,
          });
        }
      );
      if (res.translation) {
        setOutputText(res.translation);
        setStatusState({ key: 'fixed', isError: false });
      }
    } catch (err) {
      setStatusState({ key: mapApiErrorToKey(err), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setStatusState({ key: 'network', isError: true });
    }
  };

  const dir = script === 'ku-Ar' ? 'rtl' : 'ltr';

  return (
    <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
            {dict.proofTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {dict.proofDesc}
          </p>
        </div>

        <div
          role="group"
          aria-label={dict.fixBadini}
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0"
        >
          {(
            [
              ['ku-Ar', 'عەرەبی (دهۆک/زاخۆ)'],
              ['ku-Latn', 'Latînî (Hawar)'],
            ] as const
          ).map(([code, label]) => {
            const active = script === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setScript(code)}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
        <section className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden min-w-0">
          <div className="flex items-center justify-between px-4 pt-3 pb-1 text-xs">
            <label
              htmlFor="proofInput"
              className="font-bold text-slate-800 dark:text-slate-200"
            >
              {dict.inputTitle}
            </label>
            <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
              {inputText.length} / {MAX_CHARS}
            </span>
          </div>

          <textarea
            id="proofInput"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            maxLength={MAX_CHARS}
            dir={dir}
            placeholder={dict.proofInputPlaceholder}
            className="w-full h-52 sm:h-64 resize-y bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-base leading-relaxed outline-none"
          />

          {soraniMatches.length > 0 && (
            <div className="mx-3 mb-2 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/40 flex items-center justify-between gap-2 text-xs">
              <span className="text-amber-900 dark:text-amber-200 leading-relaxed">
                {dict.soraniFoundPrefix}{' '}
                {soraniMatches.map((m) => m.word).join(' · ')}
              </span>
            </div>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 px-3 py-2.5 border-t border-slate-200/70 dark:border-slate-800/80 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setInputText('');
                  setOutputText('');
                  setStatusState({ isError: false });
                }}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{dict.clear}</span>
              </button>

              <button
                type="button"
                onClick={handleInstantCleanup}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/50 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{dict.proofInstantBtn}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleDeepProofread}
              disabled={busy}
              className="h-9 px-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{busy ? dict.fixing : dict.proofRunBtn}</span>
            </button>
          </div>
        </section>

        <section className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden min-w-0">
          <div className="flex items-center justify-between px-4 pt-3 pb-1 text-xs">
            <label
              htmlFor="proofOutput"
              className="font-bold text-slate-800 dark:text-slate-200"
            >
              {dict.proofOutputTitle}
            </label>
            {outputWords > 0 && (
              <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400">
                {outputWords} {dict.wordsUnit}
              </span>
            )}
          </div>

          <textarea
            id="proofOutput"
            readOnly
            value={outputText}
            dir={dir}
            placeholder={dict.outputPlaceholder}
            className="w-full h-52 sm:h-64 resize-y bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-base leading-relaxed outline-none"
          />

          <div className="mt-auto flex items-center justify-between gap-2 px-3 py-2.5 border-t border-slate-200/70 dark:border-slate-800/80">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!outputText}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? dict.copied : dict.copy}</span>
            </button>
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
