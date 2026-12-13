import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Play,
  Send,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { GalleryItem, SiteContent } from '../types/site';
import { buildWhatsappUrl, formatFullWhatsappNumber } from '../utils/whatsapp';
import { WhatsAppIcon } from './FloatingWhatsApp';

interface ExtendedSectionsProps {
  content: SiteContent;
  onNavigateAdmin: () => void;
}

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function ExtendedSections({ content, onNavigateAdmin }: ExtendedSectionsProps) {
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'success' | 'income'>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  // Contact form state (posts to /api/contact -> stored in Admin Inbox)
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactSubject, setContactSubject] = useState('Training Inquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<{
    type: 'idle' | 'submitting' | 'sent' | 'error';
    text?: string;
  }>({ type: 'idle' });

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  const handleSelectPackage = (pkgName: string) => {
    setContactSubject(`Package Inquiry: ${pkgName}`);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactStatus({ type: 'submitting' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          subject: contactSubject,
          message: contactMessage,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setContactStatus({
          type: 'error',
          text: data.error || 'Could not submit inquiry. Please check your details.',
        });
        return;
      }
      setContactStatus({
        type: 'sent',
        text: 'Thank you! Your inquiry has been submitted and saved.',
      });
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
    } catch {
      setContactStatus({
        type: 'error',
        text: 'Network error while sending message. You can also connect via WhatsApp below.',
      });
    }
  };

  const filteredGallery = content.gallery.items.filter((item) =>
    galleryFilter === 'all' ? true : item.category === galleryFilter
  );

  const whatsappDirectUrl = buildWhatsappUrl(content.settings.whatsapp);
  const formattedWhatsappNumber = formatFullWhatsappNumber(content.settings.whatsapp);

  return (
    <div className="bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#030917] dark:text-slate-100">
      {/* 1. ABOUT ME */}
      {content.sections.about && (
        <section id="about" className="border-t border-slate-200/80 py-16 dark:border-cyan-400/10 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-5"
              >
                <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                  {content.about.kicker}
                </p>
                <h2
                  className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
                  style={{ textWrap: 'balance' }}
                >
                  {content.about.title}
                </h2>
                <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                  {content.about.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="mt-7 rounded-2xl border border-cyan-500/30 bg-white p-6 shadow-xs dark:border-cyan-400/25 dark:bg-[#07152b]/90">
                  <p className="text-xs font-semibold tracking-wide text-cyan-600 dark:text-cyan-400">
                    {content.about.missionLabel}
                  </p>
                  <p className="mt-2 font-display text-base font-semibold leading-snug text-slate-900 dark:text-white sm:text-lg">
                    {content.about.missionText}
                  </p>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {content.about.values.map((val, idx) => (
                  <div
                    key={val.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-cyan-500/40 dark:border-cyan-400/20 dark:bg-[#07152b]/75 dark:hover:border-cyan-400/45"
                  >
                    <span className="font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      0{idx + 1}.
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {val.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. SKILLS & EXPERTISE */}
      {content.sections.skills && (
        <section
          id="skills"
          className="border-t border-slate-200/80 bg-white py-16 dark:border-cyan-400/10 dark:bg-[#051022] sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                {content.skills.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {content.skills.title}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                {content.skills.subtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {content.skills.items.map((skill) => (
                <div
                  key={skill.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-cyan-400/20 dark:bg-[#07152b]/85"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{skill.category}</span>
                    <span className="font-mono font-semibold tabular-nums text-cyan-600 dark:text-cyan-400">
                      {skill.level}%
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {skill.name}
                  </h3>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                      style={{ width: `${Math.min(100, Math.max(0, skill.level))}%` }}
                    />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {skill.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. MY SERVICES */}
      {content.sections.services && (
        <section
          id="services"
          className="border-t border-slate-200/80 py-16 dark:border-cyan-400/10 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                {content.services.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {content.services.title}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                {content.services.subtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {content.services.items.map((srv) => (
                <article
                  key={srv.id}
                  className="rounded-2xl border border-slate-200 bg-white p-7 transition-colors hover:border-cyan-500/45 dark:border-cyan-400/20 dark:bg-[#07152b]/85 dark:hover:border-cyan-400/50"
                >
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    <span className="mr-2 font-mono text-cyan-600 dark:text-cyan-400">
                      {srv.number}.
                    </span>
                    {srv.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {srv.description}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-700 dark:border-cyan-400/15 dark:text-slate-200">
                    {srv.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. STUDENT VIDEO REVIEWS */}
      {content.sections.videos && (
        <section
          id="reviews"
          className="border-t border-slate-200/80 bg-white py-16 dark:border-cyan-400/10 dark:bg-[#051022] sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                {content.videos.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {content.videos.title}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                {content.videos.subtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {content.videos.items.map((vid) => {
                const embedUrl = vid.videoUrl ? getYoutubeEmbedUrl(vid.videoUrl) : null;
                return (
                  <article
                    key={vid.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 dark:border-cyan-400/20 dark:bg-[#07152b]/85"
                  >
                    <div className="aspect-video w-full border-b border-slate-200 bg-slate-900 dark:border-cyan-400/15">
                      {embedUrl ? (
                        <iframe
                          src={embedUrl}
                          title={vid.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full"
                        />
                      ) : vid.videoUrl ? (
                        <video src={vid.videoUrl} controls className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#07152b] to-[#0c264d] p-6 text-center text-white">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-500/15">
                            <Play className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-cyan-200">{vid.cohort}</p>
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{vid.studentName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{vid.cohort}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                        {vid.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {vid.summary}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. STUDENT SUCCESS GALLERY & SCREENSHOTS */}
      {content.sections.gallery && (
        <section
          id="portfolio"
          className="border-t border-slate-200/80 py-16 dark:border-cyan-400/10 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                  {content.gallery.kicker}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  {content.gallery.title}
                </h2>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                  {content.gallery.subtitle}
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-cyan-400/20 dark:bg-[#07152b]">
                {(['all', 'success', 'income'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setGalleryFilter(tab)}
                    className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      galleryFilter === tab
                        ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {tab === 'all'
                      ? 'All'
                      : tab === 'success'
                        ? 'Success Gallery'
                        : 'Screenshots'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {filteredGallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-colors hover:border-cyan-500/45 dark:border-cyan-400/20 dark:bg-[#07152b]/85 dark:hover:border-cyan-400/50"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-200 bg-slate-900 dark:border-cyan-400/15">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#07152b] to-[#0e2a54] p-6 text-center text-white">
                        <ImageIcon className="h-8 w-8 text-cyan-400" aria-hidden="true" />
                        <p className="mt-3 text-xs font-medium text-slate-300">
                          Upload Screenshot in Admin
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. AWARDS & RECOGNITION */}
      {content.sections.awards && (
        <section
          id="awards"
          className="border-t border-slate-200/80 bg-white py-16 dark:border-cyan-400/10 dark:bg-[#051022] sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                {content.awards.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {content.awards.title}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                {content.awards.subtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {content.awards.items.map((award) => (
                <article
                  key={award.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 dark:border-cyan-400/20 dark:bg-[#07152b]/85"
                >
                  <div className="aspect-[4/3] w-full border-b border-slate-200 bg-slate-900 dark:border-cyan-400/15">
                    {award.imageUrl ? (
                      <img
                        src={award.imageUrl}
                        alt={award.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#07152b] to-[#112d58] p-6 text-center text-white">
                        <Award className="h-9 w-9 text-cyan-400" aria-hidden="true" />
                        <p className="mt-2 font-mono text-xs text-cyan-200">{award.year}</p>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{award.issuer}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{award.year}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {award.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {award.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. MY TEAM */}
      {content.sections.team && (
        <section
          id="team"
          className="border-t border-slate-200/80 py-16 dark:border-cyan-400/10 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                {content.team.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {content.team.title}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                {content.team.subtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {content.team.items.map((member) => (
                <article
                  key={member.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-cyan-400/20 dark:bg-[#07152b]/85"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-cyan-500/40 bg-slate-900">
                      {member.photoUrl ? (
                        <img
                          src={member.photoUrl}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-cyan-400">
                          <User className="h-7 w-7" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {member.name}
                      </h3>
                      <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {member.bio}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. STUDENT TESTIMONIALS */}
      {content.sections.testimonials && (
        <section
          id="testimonials"
          className="border-t border-slate-200/80 bg-white py-16 dark:border-cyan-400/10 dark:bg-[#051022] sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                {content.testimonials.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {content.testimonials.title}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                {content.testimonials.subtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {content.testimonials.items.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 dark:border-cyan-400/20 dark:bg-[#07152b]/85"
                >
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
                    “{item.quote}”
                  </p>
                  <footer className="mt-5 border-t border-slate-200 pt-4 text-xs dark:border-cyan-400/15">
                    <span className="font-display font-bold text-slate-900 dark:text-white">
                      {item.studentName}
                    </span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">{item.role}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. TRAINING PACKAGES */}
      {content.sections.packages && (
        <section
          id="packages"
          className="border-t border-slate-200/80 py-16 dark:border-cyan-400/10 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                {content.packages.kicker}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {content.packages.title}
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                {content.packages.subtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {content.packages.items.map((pkg) => (
                <article
                  key={pkg.id}
                  className={`flex flex-col justify-between rounded-2xl border p-7 ${
                    pkg.featured
                      ? 'border-cyan-500 bg-white shadow-[0_0_35px_-12px_rgba(6,182,212,0.35)] dark:border-cyan-400/60 dark:bg-[#091c3a]'
                      : 'border-slate-200 bg-white dark:border-cyan-400/20 dark:bg-[#07152b]/85'
                  }`}
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {pkg.name}
                    </h3>
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 dark:border-cyan-400/15">
                      <div>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Duration</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                          {pkg.duration}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 dark:text-slate-400">Fee</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                          {pkg.fee}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                      {pkg.description}
                    </p>
                    <ul className="mt-5 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSelectPackage(pkg.name)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                    >
                      <span>Inquire About Track</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <a
                      href={buildWhatsappUrl(
                        content.settings.whatsapp,
                        `Hello Dhiraj Singh! I am interested in the "${pkg.name}" (${pkg.duration}) training package. Please share more details.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/10 px-4 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-[#25D366] hover:text-white dark:text-[#25D366] dark:hover:text-slate-950"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      <span>WhatsApp Inquiry</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. CONTACT SECTION */}
      {content.sections.contact && (
        <section
          id="contact"
          className="border-t border-slate-200/80 bg-white py-16 dark:border-cyan-400/10 dark:bg-[#051022] sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                  {content.contact.kicker}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  {content.contact.title}
                </h2>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                  {content.contact.subtitle}
                </p>

                <form
                  onSubmit={handleContactSubmit}
                  className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-cyan-400/20 dark:bg-[#07152b]/85 sm:p-8"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="block text-xs font-semibold">
                        Full Name
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-cyan-400/25 dark:bg-slate-900/70 dark:text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-email" className="block text-xs font-semibold">
                        Email Address
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-cyan-400/25 dark:bg-slate-900/70 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-phone" className="block text-xs font-semibold">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+977-98XXXXXXXX"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-cyan-400/25 dark:bg-slate-900/70 dark:text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-subject" className="block text-xs font-semibold">
                        Subject
                      </label>
                      <input
                        id="c-subject"
                        type="text"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-cyan-400/25 dark:bg-slate-900/70 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-message" className="block text-xs font-semibold">
                      Message
                    </label>
                    <textarea
                      id="c-message"
                      rows={4}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Tell Dhiraj what skills you would like to learn..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-cyan-400/25 dark:bg-slate-900/70 dark:text-white"
                    />
                  </div>

                  {contactStatus.type === 'error' && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{contactStatus.text}</span>
                    </div>
                  )}

                  {contactStatus.type === 'sent' && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
                    >
                      <Check className="h-4 w-4 shrink-0" />
                      <span>{contactStatus.text}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={contactStatus.type === 'submitting'}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-cyan-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cyan-500 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {contactStatus.type === 'submitting' ? 'Sending...' : 'Send Message'}
                      </span>
                    </button>

                    <a
                      href={whatsappDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1EBE5D]"
                    >
                      <WhatsAppIcon className="h-4 w-4 shrink-0" />
                      <span>Message on WhatsApp</span>
                    </a>
                  </div>
                </form>
              </div>

              {/* Direct Details & Social Channels */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-cyan-400/20 dark:bg-[#07152b]/85 sm:p-8">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Direct Contact Details
                  </h3>

                  <div className="mt-5 space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                        <a
                          href={`mailto:${content.contact.emailAddress}`}
                          className="font-medium hover:text-cyan-600 dark:hover:text-cyan-300"
                        >
                          {content.contact.emailAddress}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MessageCircle className="mt-0.5 h-4 w-4 text-[#25D366]" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">WhatsApp</p>
                        <a
                          href={whatsappDirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium hover:text-[#25D366]"
                        >
                          {formattedWhatsappNumber}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Location</p>
                        <p className="font-medium">{content.contact.location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 border-t border-slate-200 pt-5 dark:border-cyan-400/15">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Social Media Profiles
                    </p>
                    <div className="mt-3 space-y-2.5">
                      {content.contact.socials.map((soc) => {
                        const isWhatsapp = soc.platform === 'whatsapp';
                        const href = isWhatsapp ? whatsappDirectUrl : soc.url || '#contact';
                        const handle = isWhatsapp ? formattedWhatsappNumber : soc.handle;
                        return (
                          <a
                            key={soc.id}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm transition-colors hover:border-cyan-500/50 dark:border-cyan-400/15 dark:bg-slate-900/60 dark:hover:border-cyan-400/45"
                          >
                            <div>
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {soc.label}
                              </span>
                              <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                                {handle}
                              </span>
                            </div>
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-slate-900 py-12 text-slate-300 dark:border-cyan-400/15 dark:bg-[#020611]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-center">
            <div>
              <p className="font-display text-lg font-bold text-white">
                {content.branding.logoText}
              </p>
              <p className="mt-1 text-xs text-slate-400">{content.branding.brandTagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm">
              {content.navigation.map((nav) => (
                <a key={nav.id} href={nav.href} className="hover:text-cyan-300">
                  {nav.label}
                </a>
              ))}
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Footer WhatsApp (${formattedWhatsappNumber})`}
                title={`WhatsApp: ${formattedWhatsappNumber}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#25D366] transition-colors hover:bg-[#25D366] hover:text-white"
              >
                <WhatsAppIcon className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-semibold text-cyan-300">{content.footer.disclaimerTitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {content.footer.disclaimerText}
            </p>
          </div>

          <p className="mt-6 text-xs text-slate-400">{content.footer.copyright}</p>
        </div>
      </footer>

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#07152b] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-cyan-400/15 px-5 py-3.5">
              <p className="text-xs font-semibold text-cyan-300">
                {lightboxItem.category === 'income' ? 'Milestone / Screenshot' : 'Success Gallery'}
              </p>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {lightboxItem.imageUrl && (
              <div className="aspect-video w-full bg-slate-900">
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>
            )}
            <div className="p-6">
              <h3 className="font-display text-lg font-bold">{lightboxItem.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
