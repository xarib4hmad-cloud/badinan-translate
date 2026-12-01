import { useState } from 'react';
import type { UiDictionary } from '../utils/i18n';
import { BrandLogo } from './BrandLogo';

interface AboutSectionProps {
  dict: UiDictionary;
}

export function AboutSection({ dict }: AboutSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
    >
      {/* Top Header */}
      <div className="px-6 sm:px-8 pt-6 sm:pt-8 pb-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4 bg-gradient-to-l from-teal-500/10 via-emerald-500/5 to-transparent">
        <div className="flex items-center gap-3.5">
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
      </div>

      {/* Creator Profile Card */}
      <div className="p-6 sm:p-8">
        <div className="rounded-2xl border border-teal-200/70 dark:border-teal-900/50 bg-gradient-to-br from-teal-50/70 via-white to-slate-50 dark:from-teal-950/30 dark:via-slate-900 dark:to-slate-950 p-5 sm:p-6 mb-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 text-center sm:text-start">
            {/* Profile Photo */}
            <div className="relative shrink-0 group">
              <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-teal-500 via-emerald-400 to-cyan-500 opacity-35 blur-sm group-hover:opacity-60 transition duration-300" />
              {!imgError ? (
                <img
                  src="/me.jpg"
                  alt={dict.aboutOwner}
                  onError={() => setImgError(true)}
                  className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-md"
                />
              ) : (
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-teal-50 dark:bg-teal-950 border-4 border-white dark:border-slate-900 shadow-md flex items-center justify-center">
                  <BrandLogo className="w-14 h-14" />
                </div>
              )}
            </div>

            {/* Owner Info & Bio */}
            <div className="flex-1 min-w-0 pt-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/80 dark:bg-teal-900/40 text-teal-800 dark:text-teal-300 text-xs font-semibold mb-2.5">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                <span>{dict.studioName}</span>
              </div>

              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 mb-2">
                {dict.aboutOwner}
              </h3>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {dict.aboutText}
              </p>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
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
      </div>
    </section>
  );
}
