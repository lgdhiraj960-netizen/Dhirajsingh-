import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import type { TranslationContent } from '../content/translations';

interface ServicesSectionProps {
  t: TranslationContent;
}

export function ServicesSection({ t }: ServicesSectionProps) {
  return (
    <section id="services" className="border-y border-slate-200/80 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent-600">{t.services.kicker}</p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {t.services.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {t.services.subtitle}
          </p>
        </div>

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {t.services.items.map((service, index) => {
            const isWide = index === 0 || index === 3;
            const isDark = index === 3;

            return (
              <motion.article
                key={service.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`rounded-2xl p-6 sm:p-8 ${
                  isWide ? 'lg:col-span-7' : 'lg:col-span-5'
                } ${
                  isDark
                    ? 'bg-navy-900 text-white'
                    : index === 0
                      ? 'border border-navy-100 bg-navy-50 text-navy-900'
                      : 'border border-slate-200 bg-white text-navy-900'
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-xl font-bold tracking-tight">
                    <span
                      className={`mr-2 tabular-nums ${
                        isDark ? 'text-accent-400' : 'text-accent-600'
                      }`}
                    >
                      {service.number}.
                    </span>
                    {service.title}
                  </h3>
                </div>

                <p
                  className={`mt-3 text-sm leading-relaxed sm:text-base ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {service.summary}
                </p>

                <ul
                  className={`mt-6 space-y-2.5 border-t pt-5 text-sm ${
                    isDark ? 'border-white/10 text-slate-200' : 'border-slate-200/80 text-slate-700'
                  }`}
                >
                  {service.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-2.5">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isDark ? 'text-accent-400' : 'text-accent-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
