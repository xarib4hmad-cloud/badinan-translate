import type { UiDictionary } from '../utils/i18n';
import { BrandLogo } from './BrandLogo';

interface AboutSectionProps {
  dict: UiDictionary;
}

export function AboutSection({ dict }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 sm:p-8"
    >
      <div className="flex items-center gap-3.5 mb-5">
        <BrandLogo className="w-11 h-11 shrink-0" />
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
            {dict.aboutTitle}
          </h2>
          <p className="text-xs sm:text-sm text-teal-700 dark:text-teal-400 font-semibold">
            {dict.studioName}
          </p>
        </div>
      </div>

      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
        {dict.aboutOwner}
      </p>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 mb-6">
        {dict.aboutText}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
          <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">
            {dict.tabText} &amp; {dict.tabMedia}
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
            {dict.mediaDesc}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
          <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">
            {dict.tabSubtitles} &amp; {dict.tabProofread}
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
            {dict.proofDesc}
          </p>
        </div>
      </div>
    </section>
  );
}
