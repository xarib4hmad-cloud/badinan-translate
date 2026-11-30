import { useEffect, useState } from 'react';
import type { TranslationStyle, UiLang } from './utils/badini';
import { DICT } from './utils/i18n';
import {
  MobileTabStrip,
  StudioSidebar,
  TopBar,
  type StudioTab,
} from './components/TopBar';
import { TranslatorWorkspace } from './components/TranslatorWorkspace';
import { MediaWorkspace } from './components/MediaWorkspace';
import { SubtitleWorkspace } from './components/SubtitleWorkspace';
import { ProofreadWorkspace } from './components/ProofreadWorkspace';
import { HistorySection, type HistoryItem } from './components/HistorySection';
import { AboutSection } from './components/AboutSection';

const UI_STORAGE_KEY = 'badini_translate_ui';
const THEME_STORAGE_KEY = 'badini_translate_theme';
const HISTORY_STORAGE_KEY = 'badini_translate_history';

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function loadInitialHistory(): HistoryItem[] {
  try {
    const raw = readStorage(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is HistoryItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as HistoryItem).output === 'string' &&
          typeof (item as HistoryItem).fromCode === 'string' &&
          typeof (item as HistoryItem).toCode === 'string'
      )
      .slice(0, 15);
  } catch {
    return [];
  }
}

export default function App() {
  const [uiLang, setUiLang] = useState<UiLang>(() => {
    const saved = readStorage(UI_STORAGE_KEY);
    return saved === 'en' || saved === 'ar' ? saved : 'ku';
  });

  const [dark, setDark] = useState<boolean>(() => {
    return readStorage(THEME_STORAGE_KEY) === 'dark';
  });

  const [activeTab, setActiveTab] = useState<StudioTab>('text');
  const [fromLang, setFromLang] = useState<string>('auto');
  const [toLang, setToLang] = useState<string>('ku-Ar');
  const [style, setStyle] = useState<TranslationStyle>('normal');
  const [sourceText, setSourceText] = useState<string>('');
  const [resultText, setResultText] = useState<string>('');
  const [history, setHistory] = useState<HistoryItem[]>(loadInitialHistory);

  const dict = DICT[uiLang];

  useEffect(() => {
    const dir = uiLang === 'en' ? 'ltr' : 'rtl';
    document.documentElement.lang = uiLang;
    document.documentElement.dir = dir;
    document.body.dir = dir;
    writeStorage(UI_STORAGE_KEY, uiLang);
  }, [uiLang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    writeStorage(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', dark ? '#020617' : '#0d9488');
    }
  }, [dark]);

  const persistHistory = (items: HistoryItem[]) => {
    setHistory(items);
    writeStorage(HISTORY_STORAGE_KEY, JSON.stringify(items));
  };

  const handleSaveHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const nextItem: HistoryItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    persistHistory([nextItem, ...history].slice(0, 15));
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setFromLang(item.fromCode);
    setToLang(item.toCode);
    setStyle(item.style || 'normal');
    setSourceText(item.input);
    setResultText(item.output);
    setActiveTab('text');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistoryItem = (id: string) => {
    persistHistory(history.filter((h) => h.id !== id));
  };

  const handleClearHistory = () => {
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <StudioSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        historyCount={history.length}
        dict={dict}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeTab={activeTab}
          uiLang={uiLang}
          onUiLangChange={setUiLang}
          dark={dark}
          onToggleTheme={() => setDark((prev) => !prev)}
          dict={dict}
        />

        <MobileTabStrip
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          dict={dict}
        />

        <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-14">
          {activeTab === 'text' && (
            <>
              <section className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance mb-1.5">
                  {dict.heroTitle}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {dict.heroSub}
                </p>
              </section>

              <TranslatorWorkspace
                uiLang={uiLang}
                dict={dict}
                fromLang={fromLang}
                toLang={toLang}
                style={style}
                sourceText={sourceText}
                resultText={resultText}
                onFromLangChange={setFromLang}
                onToLangChange={setToLang}
                onStyleChange={setStyle}
                onSourceTextChange={setSourceText}
                onResultTextChange={setResultText}
                onSaveHistory={handleSaveHistory}
              />
            </>
          )}

          {activeTab === 'media' && (
            <MediaWorkspace
              uiLang={uiLang}
              dict={dict}
              fromLang={fromLang}
              toLang={toLang}
              style={style}
              onFromLangChange={setFromLang}
              onToLangChange={setToLang}
              onStyleChange={setStyle}
              onSaveHistory={handleSaveHistory}
            />
          )}

          {activeTab === 'subtitles' && (
            <SubtitleWorkspace
              uiLang={uiLang}
              dict={dict}
              fromLang={fromLang}
              toLang={toLang}
              style={style}
              onFromLangChange={setFromLang}
              onToLangChange={setToLang}
              onStyleChange={setStyle}
            />
          )}

          {activeTab === 'proofread' && (
            <ProofreadWorkspace uiLang={uiLang} dict={dict} />
          )}

          {activeTab === 'history' && (
            <HistorySection
              items={history}
              uiLang={uiLang}
              dict={dict}
              onLoad={handleLoadHistory}
              onDelete={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
              standalone
            />
          )}

          {activeTab === 'about' && <AboutSection dict={dict} />}

          <footer className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400 lg:hidden">
            {dict.footer}
          </footer>
        </div>
      </div>
    </div>
  );
}
