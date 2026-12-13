import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { TranslationContent } from '../content/translations';

interface HowITeachSectionProps {
  t: TranslationContent;
}

export function HowITeachSection({ t }: HowITeachSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section id="methodology" className="bg-navy-900 py-16 text-white sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-accent-400">{t.howITeach.kicker}</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {t.howITeach.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              {t.howITeach.subtitle}
            </p>
          </div>

          {/* Interactive Stage Sequence Indicator */}
          <div
            role="tablist"
            aria-label={t.howITeach.kicker}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-navy-950/60 p-1.5"
          >
            {t.howITeach.steps.map((item, idx) => (
              <div key={item.step} className="flex items-center gap-1.5">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-400 ${
                    activeIndex === idx
                      ? 'bg-accent-600 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
                {idx < t.howITeach.steps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 4-Stage Learning Cards (Always Readable in DOM) */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.howITeach.steps.map((item, idx) => {
            const isActive = activeIndex === idx;
            return (
              <motion.button
                key={item.step}
                type="button"
                onClick={() => setActiveIndex(idx)}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`flex h-full flex-col justify-between rounded-2xl border p-6 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 ${
                  isActive
                    ? 'border-accent-400/70 bg-navy-800'
                    : 'border-white/10 bg-navy-950/50 hover:border-white/25 hover:bg-navy-800/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-xs font-semibold tabular-nums text-accent-400">
                      {item.step}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">{item.label}</span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-white">
                    {item.headline}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="text-xs font-medium text-accent-400">{item.takeaway}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
