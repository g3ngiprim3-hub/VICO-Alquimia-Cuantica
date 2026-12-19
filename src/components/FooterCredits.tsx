import React from 'react';
import type { Language } from '../types/game';
import { getUiText } from '../data/i18n';

interface FooterCreditsProps {
  lang: Language;
}

export const FooterCredits: React.FC<FooterCreditsProps> = ({ lang }) => {
  const t = getUiText(lang);

  return (
    <footer className="mt-10 pb-24 border-t border-slate-200/80 dark:border-slate-800/80 pt-5 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span>
          {t.footer.createdBy}{' '}
          <a
            href="https://www.linkedin.com/in/jaime-andr%C3%A9s-due%C3%B1as-vicu%C3%B1a"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-cyan-700 dark:text-cyan-400 hover:underline"
          >
            {t.footer.authorName}
          </a>
        </span>
        <span aria-hidden="true">·</span>
        <a
          href="https://jamkai.com/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 hover:underline"
        >
          {t.footer.privacy}
        </a>
      </div>
      <p className="max-w-3xl mx-auto text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 px-4">
        {t.footer.legal}
      </p>
    </footer>
  );
};
