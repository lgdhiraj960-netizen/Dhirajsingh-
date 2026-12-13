import { motion } from 'motion/react';
import { Compass } from 'lucide-react';
import type { TranslationContent } from '../content/translations';

interface AboutSectionProps {
  t: TranslationContent;
}

export function AboutSection({ t }: AboutSectionProps) {
  return (
    <section id="about" className="bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Narrative + Mission */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-sm font-semibold text-accent-600">{t.about.kicker}</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {t.about.title}
            </h2>

            <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-600">
              {t.about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 rounded-2xl bg-navy-900 p-6 text-white sm:p-7">
              <div className="flex items-center gap-2.5 text-accent-400">
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">
                  {t.about.missionLabel}
                </span>
              </div>
              <p className="mt-3 font-display text-lg font-semibold leading-snug text-white">
                {t.about.missionText}
              </p>
            </div>
          </motion.div>

          {/* Right Column: Core Values 2x2 Grid */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <p className="mb-5 text-sm font-semibold text-navy-800">{t.about.valuesLabel}</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {t.about.values.map((value, idx) => (
                <div
                  key={value.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors duration-150 hover:border-navy-900/25"
                >
                  <span className="font-display text-xs font-semibold tabular-nums text-accent-600">
                    0{idx + 1}.
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-navy-900">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
