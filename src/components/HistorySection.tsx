import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import type { TranslationStyle, UiLang } from '../utils/badini';
import { getLanguageLabel, type UiDictionary } from '../utils/i18n';

export interface HistoryItem {
  id: string;
  fromCode: string;
  toCode: string;
  style: TranslationStyle;
  input: string;
  output: string;
  hasImage: boolean;
  timestamp: number;
}

interface HistorySectionProps {
  items: HistoryItem[];
  uiLang: UiLang;
  dict: UiDictionary;
  onLoad: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  standalone?: boolean;
}

export function HistorySection({
  items,
  uiLang,
  dict,
  onLoad,
  onDelete,
  onClearAll,
  standalone = false,
}: HistorySectionProps) {
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.input.toLowerCase().includes(q) ||
        item.output.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <section
      id="historySection"
      className={
        standalone
          ? 'rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4 sm:p-6'
          : 'mt-8'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
          {dict.history}
        </h2>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline cursor-pointer whitespace-nowrap px-2 py-1 rounded focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            {dict.clearHistory}
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="relative mb-4">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.historySearchPlaceholder}
            className="w-full h-10 ps-10 pe-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-teal-500"
          />
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-6 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {dict.historyEmpty}
          </p>
        </div>
      ) : (
        <ul className="grid gap-2.5">
          {filteredItems.map((item) => {
            const fromLabel = getLanguageLabel(item.fromCode, uiLang);
            const toLabel = getLanguageLabel(item.toCode, uiLang);
            const previewInput = item.input
              ? item.input
              : item.hasImage
              ? dict.imageMarker
              : '';

            return (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-1">
                    <span>{fromLabel}</span>
                    <span aria-hidden="true">→</span>
                    <span>{toLabel}</span>
                    {item.hasImage && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500 dark:text-slate-400 font-normal">
                          {dict.imageMarker}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {previewInput} — {item.output}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoad(item)}
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {dict.loadHistory}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`${dict.deleteItem}: ${previewInput.slice(0, 24)}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-700 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
