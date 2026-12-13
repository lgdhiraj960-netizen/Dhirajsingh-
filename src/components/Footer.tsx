import type { Language, TranslationContent } from '../content/translations';

interface FooterProps {
  t: TranslationContent;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export function Footer({ t, language, onLanguageChange }: FooterProps) {
  return (
    <footer className="bg-navy-950 py-12 text-slate-300 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-center">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-white">
              {t.brandName}
            </p>
            <p className="mt-1 text-sm text-slate-400">{t.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <a href="#about" className="transition-colors hover:text-white whitespace-nowrap">
              {t.nav.about}
            </a>
            <a href="#services" className="transition-colors hover:text-white whitespace-nowrap">
              {t.nav.services}
            </a>
            <a href="#programs" className="transition-colors hover:text-white whitespace-nowrap">
              {t.nav.programs}
            </a>
            <a href="#samples" className="transition-colors hover:text-white whitespace-nowrap">
              {t.nav.samples}
            </a>
            <a href="#faq" className="transition-colors hover:text-white whitespace-nowrap">
              {t.nav.faq}
            </a>

            <div className="inline-flex rounded-lg border border-white/15 bg-navy-900 p-1">
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`min-h-[32px] rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  language === 'en' ? 'bg-accent-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.languageToggle.en}
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('ne')}
                className={`min-h-[32px] rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  language === 'ne' ? 'bg-accent-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.languageToggle.ne}
              </button>
            </div>
          </div>
        </div>

        {/* Mandatory Affiliate Marketing Disclaimer */}
        <div className="mt-8 rounded-xl border border-white/10 bg-navy-900/70 p-4 sm:p-5">
          <p className="text-xs font-semibold text-accent-400">{t.footer.disclaimerTitle}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {t.footer.disclaimerText}
          </p>
        </div>

        <p className="mt-8 text-xs text-slate-400">{t.footer.copyright}</p>
      </div>
    </footer>
  );
}
