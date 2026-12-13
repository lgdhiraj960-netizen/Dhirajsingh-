import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Globe, Mail, User } from 'lucide-react';
import type { Language, TranslationContent } from '../content/translations';

interface HeroSectionProps {
  t: TranslationContent;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_dhiraj_studio_1797182009605.jpg';

export function HeroSection({ t, language, onLanguageChange }: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-6 pb-14 sm:pt-10 sm:pb-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Utility Strip: Kicker + Language Toggle */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <p className="text-sm font-medium text-slate-600">{t.hero.kicker}</p>

          <div
            role="group"
            aria-label={t.languageToggle.label}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1"
          >
            <span className="hidden items-center gap-1.5 pl-2 pr-1 text-xs font-medium text-slate-500 sm:inline-flex">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {t.languageToggle.label}
            </span>
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-500 ${
                language === 'en'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-navy-900'
              }`}
            >
              {t.languageToggle.en}
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('ne')}
              aria-pressed={language === 'ne'}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-500 ${
                language === 'ne'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:bg-white hover:text-navy-900'
              }`}
            >
              {t.languageToggle.ne}
            </button>
          </div>
        </div>

        {/* Asymmetric 2-Column Hero Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <p className="font-display text-sm font-semibold tracking-wide text-accent-600">
              {t.hero.name} · {t.brandName}
            </p>

            <h1
              className="mt-3 font-display font-extrabold tracking-tight text-navy-900"
              style={{
                fontSize: 'clamp(2.125rem, 4vw, 3.375rem)',
                lineHeight: language === 'ne' ? 1.24 : 1.12,
                textWrap: 'balance',
              }}
            >
              {t.hero.tagline}
            </h1>

            <p className="mt-4 text-base font-semibold text-navy-800 sm:text-lg">
              {t.hero.role}
            </p>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              {t.hero.intro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#programs"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-accent-600 px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-accent-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#contact"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-navy-900/20 bg-white px-6 py-3 text-sm font-semibold text-navy-900 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-navy-900 hover:bg-navy-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
              >
                <Mail className="h-4 w-4 text-navy-700" aria-hidden="true" />
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column Portrait / Studio Visual */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-navy-900 sm:min-h-[360px]">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt={t.hero.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-8 text-center text-white">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                    <User className="h-8 w-8 text-accent-400" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-display text-xl font-bold">{t.hero.name}</p>
                  <p className="mt-1 text-sm text-slate-300">{t.brandName}</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-navy-950/60 via-navy-950/15 to-transparent"
              />
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Anchor Strip */}
        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {t.hero.pillars.map((pillar) => (
            <div key={pillar.label} className="bg-slate-50/70 px-5 py-4">
              <p className="text-xs font-medium text-slate-500">{pillar.label}</p>
              <p className="mt-1 font-display text-sm font-semibold text-navy-900">
                {pillar.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
