import { useEffect, useState, type MouseEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  PlaySquare,
  Share2,
  Video,
} from 'lucide-react';
import type { TranslationContent } from '../content/translations';

interface ContactSectionProps {
  t: TranslationContent;
  selectedProgram: string;
}

function isValidEmailOrPhone(value: string): boolean {
  const trimmed = value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[+]?[\d\s()-]{7,18}$/;
  return emailRegex.test(trimmed) || phoneRegex.test(trimmed);
}

export function ContactSection({ t, selectedProgram }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [program, setProgram] = useState(t.contact.form.programOptions[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [launchNotice, setLaunchNotice] = useState<'whatsapp' | 'email' | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedProgram) {
      setProgram(selectedProgram);
    } else {
      setProgram(t.contact.form.programOptions[0]);
    }
  }, [selectedProgram, t.contact.form.programOptions]);

  const formattedBody = [
    `Name: ${name.trim()}`,
    `Contact: ${contactInfo.trim()}`,
    `Interest: ${program}`,
    '',
    message.trim(),
  ].join('\n');

  const isFormValid =
    name.trim().length >= 2 && isValidEmailOrPhone(contactInfo) && message.trim().length >= 5;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(formattedBody)}`;
  const emailSubject = `Info Insight Inquiry: ${program}`;
  const emailHref = `mailto:contact@infoinsight.example?subject=${encodeURIComponent(
    emailSubject
  )}&body=${encodeURIComponent(formattedBody)}`;

  const handleLaunch =
    (channel: 'whatsapp' | 'email') => (event: MouseEvent<HTMLAnchorElement>) => {
      if (!isFormValid) {
        event.preventDefault();
        setError(t.contact.form.validationError);
        setLaunchNotice(null);
        return;
      }
      setError('');
      setLaunchNotice(channel);
    };

  const handleCopy = async () => {
    if (!isFormValid) {
      setError(t.contact.form.validationError);
      return;
    }
    setError('');
    try {
      await navigator.clipboard.writeText(formattedBody);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const getChannelIcon = (id: 'whatsapp' | 'email' | 'facebook' | 'youtube' | 'tiktok') => {
    switch (id) {
      case 'whatsapp':
        return <MessageCircle className="h-4 w-4 text-accent-600" aria-hidden="true" />;
      case 'email':
        return <Mail className="h-4 w-4 text-accent-600" aria-hidden="true" />;
      case 'facebook':
        return <Share2 className="h-4 w-4 text-accent-600" aria-hidden="true" />;
      case 'youtube':
        return <PlaySquare className="h-4 w-4 text-accent-600" aria-hidden="true" />;
      case 'tiktok':
        return <Video className="h-4 w-4 text-accent-600" aria-hidden="true" />;
    }
  };

  return (
    <section id="contact" className="border-t border-slate-200/80 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Functional WhatsApp / Email Form */}
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-accent-600">{t.contact.kicker}</p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {t.contact.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {t.contact.subtitle}
            </p>

            <form
              onSubmit={(e) => e.preventDefault()}
              noValidate
              className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {t.contact.form.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t.contact.form.namePlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-info"
                    className="block text-sm font-semibold text-navy-900"
                  >
                    {t.contact.form.contactLabel}
                  </label>
                  <input
                    id="contact-info"
                    type="text"
                    value={contactInfo}
                    onChange={(e) => {
                      setContactInfo(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t.contact.form.contactPlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-program"
                  className="block text-sm font-semibold text-navy-900"
                >
                  {t.contact.form.programLabel}
                </label>
                <select
                  id="contact-program"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-navy-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/15"
                >
                  {t.contact.form.programOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold text-navy-900"
                >
                  {t.contact.form.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={t.contact.form.messagePlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/15"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              {launchNotice && !error && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-lg border border-navy-200 bg-navy-50 px-4 py-3 text-sm text-navy-900"
                >
                  <ExternalLink
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent-600"
                    aria-hidden="true"
                  />
                  <span>
                    {launchNotice === 'whatsapp'
                      ? t.contact.form.openedWhatsappNote
                      : t.contact.form.openedEmailNote}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLaunch('whatsapp')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-accent-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.contact.form.sendWhatsapp}</span>
                </a>

                <a
                  href={emailHref}
                  onClick={handleLaunch('email')}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.contact.form.sendEmail}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy-900 whitespace-nowrap transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
                      <span>{t.contact.form.copiedLabel}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                      <span>{t.contact.form.copyMessage}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Direct Channels & Social Links */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
              <h3 className="font-display text-lg font-bold text-navy-900">
                {t.contact.channelsTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.contact.channelsSubtitle}
              </p>

              <div className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
                {t.contact.channels.map((channel) => (
                  <a
                    key={channel.id}
                    href={channel.href}
                    target={channel.id === 'email' ? undefined : '_blank'}
                    rel={channel.id === 'email' ? undefined : 'noopener noreferrer'}
                    className="group flex min-h-[54px] items-center justify-between gap-4 py-3.5 transition-colors hover:text-accent-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white">
                        {getChannelIcon(channel.id)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy-900 group-hover:text-accent-600">
                          {channel.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">{channel.handle}</p>
                      </div>
                    </div>
                    <ExternalLink
                      className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-accent-600"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
