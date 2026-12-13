import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Download,
  Facebook,
  Instagram,
  Mail,
  Menu,
  MessageCircle,
  Moon,
  Sun,
  User,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import type { SiteContent, SocialLinkItem, StatItem } from '../types/site';
import { buildWhatsappUrl, formatFullWhatsappNumber } from '../utils/whatsapp';
import { WhatsAppIcon } from './FloatingWhatsApp';
import { ParticleField } from './ParticleField';

interface GlassHeroProps {
  content: SiteContent;
  isDark: boolean;
  onToggleTheme: () => void;
}

function useTypingCycle(roles: string[]) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  const safeRoles = roles.length > 0 ? roles : ['Affiliate Marketer'];
  const currentWord = safeRoles[roleIndex % safeRoles.length] || '';

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setCharCount(currentWord.length);
      return;
    }

    let timeoutId: number;
    if (!deleting && charCount < currentWord.length) {
      timeoutId = window.setTimeout(() => setCharCount((c) => c + 1), 65);
    } else if (!deleting && charCount === currentWord.length) {
      timeoutId = window.setTimeout(() => setDeleting(true), 1800);
    } else if (deleting && charCount > 0) {
      timeoutId = window.setTimeout(() => setCharCount((c) => c - 1), 38);
    } else {
      setDeleting(false);
      setRoleIndex((idx) => (idx + 1) % safeRoles.length);
    }

    return () => window.clearTimeout(timeoutId);
  }, [charCount, deleting, currentWord, safeRoles.length]);

  return currentWord.slice(0, charCount);
}

function AnimatedCounter({ stat }: { stat: StatItem }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number.isFinite(stat.value) ? Math.max(0, stat.value) : 0;
    if (target === 0) {
      setDisplayValue(0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(target);
      return;
    }

    const duration = 900;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [stat.value]);

  return (
    <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white sm:text-3xl">
      {displayValue}
      <span style={{ color: 'var(--site-accent)' }}>{stat.suffix}</span>
    </span>
  );
}

function renderSocialIcon(platform: SocialLinkItem['platform']) {
  switch (platform) {
    case 'whatsapp':
      return <MessageCircle className="h-4 w-4" aria-hidden="true" />;
    case 'facebook':
      return <Facebook className="h-4 w-4" aria-hidden="true" />;
    case 'youtube':
      return <Youtube className="h-4 w-4" aria-hidden="true" />;
    case 'instagram':
      return <Instagram className="h-4 w-4" aria-hidden="true" />;
    case 'tiktok':
      return <Video className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Mail className="h-4 w-4" aria-hidden="true" />;
  }
}

export function GlassHero({ content, isDark, onToggleTheme }: GlassHeroProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const typedRole = useTypingCycle(content.hero.headlineRoles);

  useEffect(() => {
    setPortraitFailed(false);
  }, [content.hero.portraitUrl]);

  const handleDownloadCv = () => {
    if (content.branding.cvUrl) {
      const link = document.createElement('a');
      link.href = content.branding.cvUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = 'Dhiraj_Singh_CV';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // Generate clean downloadable profile summary when no custom CV file URL is uploaded yet
    const summaryText = [
      `${content.hero.name} — ${content.branding.brandTagline}`,
      `Roles: ${content.hero.headlineRoles.join(' | ')}`,
      '',
      'Summary:',
      content.hero.description,
      '',
      'Core Skills:',
      ...content.skills.items.map((s) => `- ${s.name} (${s.category})`),
      '',
      'Services:',
      ...content.services.items.map((srv) => `- ${srv.title}: ${srv.description}`),
      '',
      `Email: ${content.contact.emailAddress}`,
      `WhatsApp: ${content.contact.whatsappNumber}`,
    ].join('\n');

    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = 'Dhiraj_Singh_Profile_CV.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-sky-100 via-cyan-50 to-blue-100 px-3 py-6 transition-colors duration-300 dark:from-[#030917] dark:via-[#071834] dark:to-[#041d38] sm:px-6 sm:py-10"
    >
      {/* Abstract Blue & Cyan Ambient Layers */}
      {content.theme.heroBackgroundImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${content.theme.heroBackgroundImage})` }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full opacity-35 blur-3xl dark:opacity-45"
        style={{ background: 'radial-gradient(circle, var(--site-accent), transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-32 h-[28rem] w-[28rem] rounded-full opacity-30 blur-3xl dark:opacity-40"
        style={{ background: 'radial-gradient(circle, var(--site-blue), transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.1]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <ParticleField />

      {/* Centered Dark Navy Glassmorphism Container */}
      <div
        className="relative z-10 w-full max-w-6xl overflow-hidden rounded-3xl border border-cyan-500/35 bg-white/85 shadow-[0_20px_70px_-20px_rgba(6,182,212,0.28)] backdrop-blur-2xl transition-colors duration-300 dark:border-cyan-400/35 dark:bg-[color:var(--site-navy)]/90 dark:shadow-[0_0_70px_-18px_rgba(6,182,212,0.35)]"
      >
        {/* Top Navigation Inside Container (Strict 3-Zone Contract) */}
        <header className="flex items-center justify-between gap-6 border-b border-slate-200/80 px-5 py-4 dark:border-cyan-400/15 sm:px-8">
          {/* Zone 1: Brand Wordmark / Logo */}
          <a
            href="#home"
            className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            {content.branding.logoImageUrl ? (
              <img
                src={content.branding.logoImageUrl}
                alt={content.branding.logoText}
                referrerPolicy="no-referrer"
                className="h-8 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <span>{content.branding.logoText}</span>
            )}
          </a>

          {/* Zone 2: Single-line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {content.navigation.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-cyan-600 dark:hover:text-cyan-300"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Theme Toggle + Download CV */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-800 transition-colors hover:border-cyan-500/50 hover:text-cyan-600 dark:border-cyan-400/25 dark:bg-slate-900/60 dark:text-cyan-300 dark:hover:bg-slate-800"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleDownloadCv}
              className="hidden sm:inline-flex h-10 items-center gap-2 rounded-xl bg-cyan-600 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_0_20px_-4px_rgba(6,182,212,0.6)] transition-all duration-150 hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{content.branding.cvButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-800 lg:hidden dark:border-cyan-400/25 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-slate-200/80 bg-white/95 px-5 py-4 lg:hidden dark:border-cyan-400/15 dark:bg-[#051022]/95">
            <nav className="grid grid-cols-2 gap-2">
              {content.navigation.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[42px] items-center rounded-xl px-3 text-sm font-medium text-slate-800 hover:bg-cyan-500/10 dark:text-slate-200"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleDownloadCv();
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 text-sm font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{content.branding.cvButtonLabel}</span>
            </button>
          </div>
        )}

        {/* Main Split Hero Content */}
        <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Side: Animated Circular Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center lg:col-span-5"
          >
            <div className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
              {/* Cyan Glow Backdrop */}
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full opacity-45 blur-2xl dark:opacity-65"
                style={{ backgroundColor: 'var(--site-accent)' }}
              />

              {/* Outer Rotating Dashed Ring */}
              <div
                aria-hidden="true"
                className="animate-ring-slow absolute inset-0 rounded-full border-2 border-dashed border-cyan-500/55 dark:border-cyan-400/60"
              />

              {/* Inner Counter-Rotating Arc Ring */}
              <div
                aria-hidden="true"
                className="animate-ring-reverse absolute inset-3 rounded-full border-2 border-transparent border-t-cyan-500 border-r-blue-500 dark:border-t-cyan-300 dark:border-r-blue-400"
              />

              {/* Portrait Circle */}
              <div className="relative h-52 w-52 overflow-hidden rounded-full border-4 border-white shadow-[0_0_35px_rgba(6,182,212,0.35)] dark:border-[#0b2242] sm:h-64 sm:w-64">
                {content.hero.portraitUrl && !portraitFailed ? (
                  <img
                    src={content.hero.portraitUrl}
                    alt={content.hero.name}
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-white">
                    <User className="h-14 w-14 text-cyan-400" aria-hidden="true" />
                    <span className="mt-2 text-xs font-semibold tracking-wider text-slate-300">
                      {content.hero.name}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right Side: Greeting, Name, Typing Headline, Bio, Socials & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="font-display text-sm font-semibold tracking-wide text-cyan-700 dark:text-cyan-300 sm:text-base">
              {content.hero.greeting}
            </p>

            <h1
              className="mt-1.5 font-display font-extrabold tracking-tight text-slate-900 dark:text-white"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)', textWrap: 'balance' }}
            >
              {content.hero.name}
            </h1>

            {/* Animated Typing Headline */}
            <div className="mt-3 min-h-[2rem] font-display text-lg font-bold text-slate-800 dark:text-slate-100 sm:text-xl">
              <span className="text-slate-600 dark:text-slate-300">
                {content.hero.headlinePrefix}{' '}
              </span>
              <span className="text-cyan-600 dark:text-cyan-400">{typedRole}</span>
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-cyan-500 align-middle"
              />
            </div>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {content.hero.description}
            </p>

            {/* Social Links Row */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {content.contact.socials.map((soc) => {
                const isWhatsapp = soc.platform === 'whatsapp';
                const targetHref = isWhatsapp
                  ? buildWhatsappUrl(content.settings.whatsapp)
                  : soc.url || '#contact';
                const displayHandle = isWhatsapp
                  ? formatFullWhatsappNumber(content.settings.whatsapp)
                  : soc.handle;
                return (
                  <a
                    key={soc.id}
                    href={targetHref}
                    target={targetHref.startsWith('#') ? undefined : '_blank'}
                    rel={targetHref.startsWith('#') ? undefined : 'noopener noreferrer'}
                    aria-label={soc.label}
                    title={`${soc.label}: ${displayHandle}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-700 transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-500 hover:text-cyan-600 hover:shadow-[0_0_16px_rgba(6,182,212,0.3)] dark:border-cyan-400/25 dark:bg-slate-900/60 dark:text-cyan-300 dark:hover:border-cyan-300 dark:hover:text-white"
                  >
                    {renderSocialIcon(soc.platform)}
                  </a>
                );
              })}
            </div>

            {/* Dual CTA Buttons + Direct WhatsApp CTA */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href={content.hero.primaryCtaHref}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-slate-950 whitespace-nowrap shadow-[0_0_25px_-5px_rgba(6,182,212,0.7)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110"
                style={{ backgroundColor: 'var(--site-accent)' }}
              >
                <span>{content.hero.primaryCtaText}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={content.hero.secondaryCtaHref}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-900 whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-500 hover:text-cyan-700 dark:border-cyan-400/35 dark:bg-slate-900/50 dark:text-white dark:hover:border-cyan-300 dark:hover:bg-slate-800/80"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{content.hero.secondaryCtaText}</span>
              </a>

              <a
                href={buildWhatsappUrl(content.settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shadow-[0_6px_22px_-4px_rgba(37,211,102,0.55)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1EBE5D]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>WhatsApp Chat</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom 4 Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 border-t border-slate-200/80 bg-slate-50/70 px-6 py-6 dark:border-cyan-400/15 dark:bg-[#051022]/65 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
          {content.stats.map((stat) => (
            <div
              key={stat.id}
              className="rounded-2xl border border-slate-200/80 bg-white/85 px-5 py-4 transition-all duration-150 hover:border-cyan-400/50 dark:border-cyan-400/20 dark:bg-[#091c3a]/75 dark:hover:border-cyan-400/45"
            >
              <AnimatedCounter stat={stat} />
              <p className="mt-1 font-display text-sm font-semibold text-slate-800 dark:text-slate-100">
                {stat.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{stat.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
