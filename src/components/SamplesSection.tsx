import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, FileText, X } from 'lucide-react';
import type { TranslationContent, WorkSample } from '../content/translations';

interface SamplesSectionProps {
  t: TranslationContent;
}

export function SamplesSection({ t }: SamplesSectionProps) {
  const [selectedSample, setSelectedSample] = useState<WorkSample | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedSample) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedSample(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSample]);

  return (
    <section id="samples" className="border-y border-slate-200/80 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent-600">{t.samples.kicker}</p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {t.samples.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{t.samples.subtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {t.samples.items.map((sample, idx) => {
            const hasImage = Boolean(sample.image) && !failedImages[sample.id];

            return (
              <motion.article
                key={sample.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-200 bg-navy-900">
                    {hasImage ? (
                      <img
                        src={sample.image}
                        alt={sample.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [sample.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      /* Custom Editorial Script Framework Visual for Slot 3 / Fallback */
                      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-6 text-white">
                        <div className="flex items-center justify-between text-xs text-slate-300">
                          <span>{sample.category}</span>
                          <FileText className="h-4 w-4 text-accent-400" aria-hidden="true" />
                        </div>
                        <div className="space-y-2.5">
                          <div className="h-2 w-16 rounded-full bg-accent-500" />
                          <div className="h-2.5 w-4/5 rounded bg-white/20" />
                          <div className="h-2.5 w-3/5 rounded bg-white/15" />
                          <div className="grid grid-cols-2 gap-2 pt-2">
                            <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                              <div className="h-1.5 w-10 rounded bg-accent-400/70" />
                              <div className="mt-2 h-1.5 w-full rounded bg-white/15" />
                            </div>
                            <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                              <div className="h-1.5 w-10 rounded bg-white/40" />
                              <div className="mt-2 h-1.5 w-full rounded bg-white/15" />
                            </div>
                          </div>
                        </div>
                        <p className="text-xs font-medium text-slate-300">{sample.format}</p>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="text-accent-600">{sample.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sample.format}</span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold leading-snug text-navy-900">
                      {sample.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {sample.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => setSelectedSample(sample)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-accent-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                  >
                    <span>{t.samples.viewSample}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Lightbox / Detail Modal */}
      {selectedSample && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sample-modal-title"
          onClick={() => setSelectedSample(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <p className="text-xs font-semibold text-accent-600">
                {selectedSample.category} · {selectedSample.format}
              </p>
              <button
                type="button"
                onClick={() => setSelectedSample(null)}
                aria-label={t.samples.closeModal}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedSample.image && !failedImages[selectedSample.id] && (
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-slate-200 bg-navy-900">
                <img
                  src={selectedSample.image}
                  alt={selectedSample.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6">
              <h3
                id="sample-modal-title"
                className="font-display text-xl font-bold text-navy-900"
              >
                {selectedSample.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {selectedSample.description}
              </p>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-navy-900">
                  {t.samples.modalNoticeLabel}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {selectedSample.placeholderNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
