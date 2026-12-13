export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: number;
  suffix: string;
  note: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: number;
  description: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface StudentVideoItem {
  id: string;
  title: string;
  studentName: string;
  cohort: string;
  videoUrl: string;
  summary: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  category: 'success' | 'income';
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
  imageUrl: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
}

export interface TestimonialItem {
  id: string;
  studentName: string;
  role: string;
  quote: string;
  isPlaceholder?: boolean;
}

export interface TrainingPackage {
  id: string;
  name: string;
  duration: string;
  fee: string;
  description: string;
  features: string[];
  featured?: boolean;
}

export interface SocialLinkItem {
  id: string;
  platform: 'whatsapp' | 'facebook' | 'youtube' | 'tiktok' | 'instagram' | 'linkedin' | 'email';
  label: string;
  handle: string;
  url: string;
}

export interface SectionVisibility {
  about: boolean;
  skills: boolean;
  services: boolean;
  videos: boolean;
  gallery: boolean;
  awards: boolean;
  team: boolean;
  testimonials: boolean;
  packages: boolean;
  contact: boolean;
}

export interface ThemeConfig {
  defaultMode: 'dark' | 'light';
  accentColor: string;
  secondaryBlue: string;
  navyBackground: string;
  heroBackgroundImage: string;
}

export interface WhatsappSettings {
  countryCode: string;
  phoneNumber: string;
  defaultMessage: string;
  enabled: boolean;
  visible: boolean;
}

export interface SiteContent {
  branding: {
    logoText: string;
    logoImageUrl: string;
    cvUrl: string;
    cvButtonLabel: string;
    brandTagline: string;
  };
  settings: {
    whatsapp: WhatsappSettings;
  };
  theme: ThemeConfig;
  navigation: NavLinkItem[];
  hero: {
    greeting: string;
    name: string;
    headlinePrefix: string;
    headlineRoles: string[];
    description: string;
    primaryCtaText: string;
    primaryCtaHref: string;
    secondaryCtaText: string;
    secondaryCtaHref: string;
    portraitUrl: string;
  };
  stats: StatItem[];
  about: {
    kicker: string;
    title: string;
    paragraphs: string[];
    missionLabel: string;
    missionText: string;
    values: { id: string; title: string; description: string }[];
  };
  skills: {
    kicker: string;
    title: string;
    subtitle: string;
    items: SkillItem[];
  };
  services: {
    kicker: string;
    title: string;
    subtitle: string;
    items: ServiceItem[];
  };
  videos: {
    kicker: string;
    title: string;
    subtitle: string;
    items: StudentVideoItem[];
  };
  gallery: {
    kicker: string;
    title: string;
    subtitle: string;
    items: GalleryItem[];
  };
  awards: {
    kicker: string;
    title: string;
    subtitle: string;
    items: AwardItem[];
  };
  team: {
    kicker: string;
    title: string;
    subtitle: string;
    items: TeamMember[];
  };
  testimonials: {
    kicker: string;
    title: string;
    subtitle: string;
    items: TestimonialItem[];
  };
  packages: {
    kicker: string;
    title: string;
    subtitle: string;
    items: TrainingPackage[];
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    whatsappNumber: string;
    whatsappPrefill: string;
    emailAddress: string;
    location: string;
    socials: SocialLinkItem[];
  };
  footer: {
    copyright: string;
    disclaimerTitle: string;
    disclaimerText: string;
  };
  sections: SectionVisibility;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'unread' | 'read';
}
