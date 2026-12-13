import type { WhatsappSettings } from '../types/site';
import { buildWhatsappUrl, formatFullWhatsappNumber } from '../utils/whatsapp';

interface FloatingWhatsAppProps {
  settings: WhatsappSettings;
  previewMode?: boolean;
}

export function WhatsAppIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.04 3C8.86 3 3.04 8.82 3.04 16c0 2.3.6 4.55 1.75 6.53L3 29l6.63-1.74A12.94 12.94 0 0 0 16.04 29C23.22 29 29.04 23.18 29.04 16S23.22 3 16.04 3zm7.58 18.45c-.32.9-1.88 1.72-2.6 1.83-.66.1-1.5.14-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.67-6.4-5.58-6.6-5.84-.19-.26-1.57-2.1-1.57-4s1-2.84 1.35-3.22c.35-.38.77-.48 1.02-.48.26 0 .51 0 .74.01.24.01.56-.09.87.67.32.78 1.09 2.68 1.19 2.88.1.2.16.43.03.69-.13.26-.19.43-.38.66-.19.23-.4.51-.57.69-.19.19-.39.4-.17.78.22.38.98 1.62 2.11 2.63 1.45 1.29 2.68 1.69 3.06 1.88.38.19.6.16.82-.1.22-.26.96-1.12 1.22-1.5.26-.38.51-.32.86-.19.35.13 2.24 1.06 2.62 1.25.38.19.64.29.73.45.1.16.1.93-.22 1.83z" />
    </svg>
  );
}

export function FloatingWhatsApp({ settings, previewMode = false }: FloatingWhatsAppProps) {
  if (!previewMode && (!settings.enabled || !settings.visible)) {
    return null;
  }

  const href = buildWhatsappUrl(settings);
  const fullNumber = formatFullWhatsappNumber(settings);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp (${fullNumber})`}
      title={`WhatsApp: ${fullNumber}`}
      className={`${
        previewMode ? 'relative inline-flex' : 'fixed right-4 bottom-4 z-40 inline-flex sm:right-6 sm:bottom-6'
      } animate-whatsapp-float group h-13 items-center gap-2.5 rounded-full bg-[#25D366] px-3.5 text-white shadow-[0_10px_30px_rgba(37,211,102,0.5)] transition-all duration-200 hover:scale-105 hover:bg-[#1EBE5D] hover:shadow-[0_12px_36px_rgba(37,211,102,0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:h-14 sm:px-4`}
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0" />
      <span className="hidden text-sm font-semibold whitespace-nowrap sm:inline">
        Chat on WhatsApp
      </span>
    </a>
  );
}
