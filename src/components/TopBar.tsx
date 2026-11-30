import {
  Captions,
  FileImage,
  History,
  Info,
  Languages,
  Moon,
  SpellCheck2,
  Sun,
} from 'lucide-react';
import type { UiLang } from '../utils/badini';
import type { UiDictionary } from '../utils/i18n';
import { BrandLogo } from './BrandLogo';

export type StudioTab =
  | 'text'
  | 'media'
  | 'subtitles'
  | 'proofread'
  | 'history'
  | 'about';

interface NavItemConfig {
  id: StudioTab;
  labelKey: keyof UiDictionary;
  Icon: typeof Languages;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'text', labelKey: 'tabText', Icon: Languages },
  { id: 'media', labelKey: 'tabMedia', Icon: FileImage },
  { id: 'subtitles', labelKey: 'tabSubtitles', Icon: Captions },
  { id: 'proofread', labelKey: 'tabProofread', Icon: SpellCheck2 },
  { id: 'history', labelKey: 'tabHistory', Icon: History },
  { id: 'about', labelKey: 'tabAbout', Icon: Info },
];

interface StudioSidebarProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  historyCount: number;
  dict: UiDictionary;
}

export function StudioSidebar({
  activeTab,
  onSelectTab,
  historyCount,
  dict,
}: StudioSidebarProps) {
  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="h-16 px-4 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
        <BrandLogo className="w-9 h-9 shrink-0" />
        <div className="min-w-0">
          <div className="text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-50 truncate whitespace-nowrap">
            {dict.brand}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate whitespace-nowrap">
            {dict.studioName}
          </div>
        </div>
      </div>

      <nav
        aria-label="Studio tools"
        className="flex-1 px-3 py-4 flex flex-col gap-1"
      >
        {NAV_ITEMS.map(({ id, labelKey, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full h-11 px-3 rounded-xl flex items-center justify-between gap-2.5 text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-teal-600 ${
                active
                  ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{dict[labelKey]}</span>
              </span>
              {id === 'history' && historyCount > 0 && (
                <span className="font-mono-nums text-xs text-slate-500 dark:text-slate-400 shrink-0">
                  {historyCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-200 dark:border-slate-800 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {dict.footer}
      </div>
    </aside>
  );
}

interface TopBarProps {
  activeTab: StudioTab;
  uiLang: UiLang;
  onUiLangChange: (lang: UiLang) => void;
  dark: boolean;
  onToggleTheme: () => void;
  dict: UiDictionary;
}

export function TopBar({
  activeTab,
  uiLang,
  onUiLangChange,
  dark,
  onToggleTheme,
  dict,
}: TopBarProps) {
  const currentItem = NAV_ITEMS.find((item) => item.id === activeTab);
  const currentLabel = currentItem ? dict[currentItem.labelKey] : dict.brand;

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <BrandLogo className="w-8 h-8 shrink-0 lg:hidden" />
        <div className="flex items-baseline gap-2.5 min-w-0">
          <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-50 lg:hidden whitespace-nowrap">
            {dict.brand}
          </span>
          <span className="hidden lg:inline text-base font-bold text-slate-800 dark:text-slate-100 truncate whitespace-nowrap">
            {currentLabel}
          </span>
          <span className="hidden md:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            · {dict.tagline}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <select
          id="uiLang"
          value={uiLang}
          onChange={(e) => onUiLangChange(e.target.value as UiLang)}
          aria-label={dict.uiLangLabel}
          className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer whitespace-nowrap"
        >
          <option value="ku">بادینی</option>
          <option value="ar">العربية</option>
          <option value="en">English</option>
        </select>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={dict.themeLabel}
          className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600"
        >
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}

interface MobileTabStripProps {
  activeTab: StudioTab;
  onSelectTab: (tab: StudioTab) => void;
  dict: UiDictionary;
}

export function MobileTabStrip({
  activeTab,
  onSelectTab,
  dict,
}: MobileTabStripProps) {
  return (
    <nav
      aria-label="Studio tools mobile"
      className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 flex items-center gap-1.5 overflow-x-auto"
    >
      {NAV_ITEMS.map(({ id, labelKey, Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectTab(id)}
            aria-current={active ? 'page' : undefined}
            className={`h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              active
                ? 'bg-teal-600 text-white font-semibold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{dict[labelKey]}</span>
          </button>
        );
      })}
    </nav>
  );
}
