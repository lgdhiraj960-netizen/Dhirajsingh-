import type { WhatsappSettings } from '../types/site';

export const DEFAULT_WHATSAPP_SETTINGS: WhatsappSettings = {
  countryCode: '+977',
  phoneNumber: '9825106255',
  defaultMessage:
    'Hello Dhiraj Singh! I visited your website and I am interested in learning more about your digital skills training and affiliate marketing programs. Please share more details.',
  enabled: true,
  visible: true,
};

export function sanitizeCountryCode(raw: string): string {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  return digits ? `+${digits}` : '';
}

export function sanitizePhoneNumber(raw: string): string {
  return String(raw || '').replace(/[^\d]/g, '');
}

export function formatFullWhatsappNumber(settings?: Partial<WhatsappSettings>): string {
  const cc = sanitizeCountryCode(settings?.countryCode || DEFAULT_WHATSAPP_SETTINGS.countryCode);
  const num = sanitizePhoneNumber(settings?.phoneNumber || DEFAULT_WHATSAPP_SETTINGS.phoneNumber);
  return `${cc}${num}`;
}

export function validateWhatsappInput(
  countryCode: string,
  phoneNumber: string
): { valid: boolean; error?: string; cleanCountryCode: string; cleanPhoneNumber: string } {
  const cleanCc = sanitizeCountryCode(countryCode);
  const cleanNum = sanitizePhoneNumber(phoneNumber);

  if (!/^\+\d{1,4}$/.test(cleanCc)) {
    return {
      valid: false,
      error: 'Country code must contain 1 to 4 digits (e.g., +977).',
      cleanCountryCode: cleanCc,
      cleanPhoneNumber: cleanNum,
    };
  }

  if (!/^\d{6,15}$/.test(cleanNum)) {
    return {
      valid: false,
      error: 'Phone number must contain 6 to 15 digits without spaces or letters.',
      cleanCountryCode: cleanCc,
      cleanPhoneNumber: cleanNum,
    };
  }

  return {
    valid: true,
    cleanCountryCode: cleanCc,
    cleanPhoneNumber: cleanNum,
  };
}

export function buildWhatsappUrl(
  settings?: Partial<WhatsappSettings>,
  overrideMessage?: string
): string {
  const ccDigits = sanitizeCountryCode(
    settings?.countryCode || DEFAULT_WHATSAPP_SETTINGS.countryCode
  ).replace(/[^\d]/g, '');
  const phoneDigits = sanitizePhoneNumber(
    settings?.phoneNumber || DEFAULT_WHATSAPP_SETTINGS.phoneNumber
  );
  const fullDigits = `${ccDigits}${phoneDigits}`;
  const message = (
    overrideMessage ??
    settings?.defaultMessage ??
    DEFAULT_WHATSAPP_SETTINGS.defaultMessage
  ).trim();

  if (!fullDigits) {
    return '#contact';
  }
  if (!message) {
    return `https://wa.me/${fullDigits}`;
  }
  return `https://wa.me/${fullDigits}?text=${encodeURIComponent(message)}`;
}
