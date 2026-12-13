import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import type { TranslationContent } from '../content/translations';

interface ProgramsSectionProps {
  t: TranslationContent;
  onSelectProgram: (programName: string) => void;
}

export function ProgramsSection({ t, onSelectProgram }: ProgramsSectionProps) {
  return (
    <section id="programs" className="bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-accent-600">{t.programs.kicker}</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {t.programs.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {t.programs.subtitle}
            </p>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-slate-500">
            {t.programs.placeholderBanner}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {t.programs.items.map((program, idx) => (
            <motion.article
              key={program.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-7"
            >
              <div>
                <p className="text-xs font-semibold text-accent-600">{program.trackLabel}</p>

                <div className="mt-3">
                  <p className="text-xs font-medium text-slate-500">
                    {t.programs.courseNameLabel}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold leading-snug text-navy-900">
                    {program.courseName}
                  </h3>
                </div>

                {/* Structured Placeholder Metadata Rows */}
                <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-slate-100 py-4">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      {t.programs.durationLabel}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold tabular-nums text-navy-900">
                      {program.duration}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">{t.programs.feeLabel}</dt>
                    <dd className="mt-1 text-sm font-semibold tabular-nums text-navy-900">
                      {program.fee}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">{program.focus}</p>

                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  {program.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-600"
                        aria-hidden="true"
                      />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-2">
                <a
                  href="#contact"
                  onClick={() => onSelectProgram(program.courseName)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
                >
                  <span>{t.programs.ctaButton}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
