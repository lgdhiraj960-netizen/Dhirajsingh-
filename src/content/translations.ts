export type Language = 'en' | 'ne';

export interface ServiceItem {
  number: string;
  title: string;
  summary: string;
  outcomes: string[];
  featured?: boolean;
}

export interface TeachStep {
  step: string;
  label: string;
  headline: string;
  description: string;
  takeaway: string;
}

export interface TrainingProgram {
  id: string;
  trackLabel: string;
  courseName: string;
  duration: string;
  fee: string;
  focus: string;
  topics: string[];
}

export interface WorkSample {
  id: string;
  category: string;
  title: string;
  format: string;
  description: string;
  placeholderNote: string;
  image?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TranslationContent {
  brandName: string;
  nav: {
    about: string;
    services: string;
    programs: string;
    samples: string;
    faq: string;
    cta: string;
    menuOpen: string;
    menuClose: string;
  };
  languageToggle: {
    label: string;
    en: string;
    ne: string;
  };
  hero: {
    kicker: string;
    name: string;
    role: string;
    tagline: string;
    intro: string;
    primaryCta: string;
    secondaryCta: string;
    imageAlt: string;
    pillars: {
      label: string;
      value: string;
    }[];
  };
  about: {
    kicker: string;
    title: string;
    paragraphs: string[];
    missionLabel: string;
    missionText: string;
    valuesLabel: string;
    values: {
      title: string;
      description: string;
    }[];
  };
  services: {
    kicker: string;
    title: string;
    subtitle: string;
    items: ServiceItem[];
  };
  howITeach: {
    kicker: string;
    title: string;
    subtitle: string;
    steps: TeachStep[];
  };
  programs: {
    kicker: string;
    title: string;
    subtitle: string;
    courseNameLabel: string;
    durationLabel: string;
    feeLabel: string;
    ctaButton: string;
    placeholderBanner: string;
    items: TrainingProgram[];
  };
  samples: {
    kicker: string;
    title: string;
    subtitle: string;
    viewSample: string;
    closeModal: string;
    modalNoticeLabel: string;
    items: WorkSample[];
  };
  faq: {
    kicker: string;
    title: string;
    subtitle: string;
    items: FaqItem[];
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      contactLabel: string;
      contactPlaceholder: string;
      programLabel: string;
      programOptions: string[];
      messageLabel: string;
      messagePlaceholder: string;
      sendWhatsapp: string;
      sendEmail: string;
      copyMessage: string;
      copiedLabel: string;
      validationError: string;
      openedWhatsappNote: string;
      openedEmailNote: string;
    };
    channelsTitle: string;
    channelsSubtitle: string;
    channels: {
      id: 'whatsapp' | 'email' | 'facebook' | 'youtube' | 'tiktok';
      name: string;
      handle: string;
      href: string;
    }[];
  };
  floatingWhatsapp: {
    label: string;
    prefill: string;
  };
  footer: {
    copyright: string;
    tagline: string;
    disclaimerTitle: string;
    disclaimerText: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationContent> = {
  en: {
    brandName: 'Info Insight',
    nav: {
      about: 'About',
      services: 'Services',
      programs: 'Programs',
      samples: 'Samples',
      faq: 'FAQ',
      cta: 'Join Training',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    languageToggle: {
      label: 'Language',
      en: 'English',
      ne: 'नेपाली',
    },
    hero: {
      kicker: 'Dhiraj · Founder of Info Insight',
      name: 'Dhiraj',
      role: 'Digital Marketing Enthusiast, Affiliate Marketing Coach, Content Editor & Digital Skills Trainer',
      tagline: 'Learn Practical Digital Skills. Grow with Confidence.',
      intro:
        'Helping aspiring learners understand digital marketing, build foundational content skills, and take their first informed step into the digital economy through structured guidance.',
      primaryCta: 'Join Training',
      secondaryCta: 'Contact Me',
      imageAlt: 'Dhiraj working at his studio desk with a laptop and content editing timeline',
      pillars: [
        { label: 'Focus', value: 'Digital & Affiliate Fundamentals' },
        { label: 'Format', value: 'Guided Practical Sessions' },
        { label: 'Languages', value: 'English & Nepali' },
        { label: 'Approach', value: 'Learn · Practice · Apply · Grow' },
      ],
    },
    about: {
      kicker: 'About Me',
      title: 'Making digital skills approachable for everyday learners.',
      paragraphs: [
        'I am Dhiraj, the founder and face behind Info Insight. My work brings together digital marketing, affiliate marketing coaching, content editing, and hands-on digital skills training.',
        'Many beginners want to explore online opportunities but get overwhelmed by hype or scattered tutorials. Through Info Insight, I focus on clear fundamentals, honest expectations, and guided practice so students can build real capability step by step.',
      ],
      missionLabel: 'Mission',
      missionText:
        'Make digital skills accessible and help aspiring learners take their first step into the digital economy.',
      valuesLabel: 'Core Values',
      values: [
        {
          title: 'Continuous Learning',
          description:
            'Digital tools evolve quickly. I keep testing, studying, and updating training materials with current workflows.',
        },
        {
          title: 'Practical Education',
          description:
            'Every concept is paired with real exercises rather than abstract theory, so learners know what to do next.',
        },
        {
          title: 'Personal Growth',
          description:
            'Building confidence, communication clarity, and consistent daily habits alongside technical know-how.',
        },
        {
          title: 'Helping Others',
          description:
            'Accessible guidance and patient mentorship tailored for beginners starting from scratch.',
        },
      ],
    },
    services: {
      kicker: 'Services',
      title: 'How I support learners and creators',
      subtitle:
        'Focused training and editing services built around clear communication and practical workflows.',
      items: [
        {
          number: '01',
          title: 'Digital Marketing Training',
          summary:
            'Understand how audiences discover brands online, how content drives attention, and how campaigns are structured from scratch.',
          outcomes: [
            'Social media positioning and audience clarity',
            'Content planning and organic reach basics',
            'Reading simple performance metrics without jargon',
          ],
          featured: true,
        },
        {
          number: '02',
          title: 'Affiliate Marketing Coaching',
          summary:
            'Beginner-friendly coaching on how affiliate partnerships actually work, ethical promotion, and avoiding misleading shortcuts.',
          outcomes: [
            'Selecting relevant products and audiences honestly',
            'Creating helpful review and educational content',
            'Setting realistic expectations and consistent habits',
          ],
        },
        {
          number: '03',
          title: 'Content Editing',
          summary:
            'Clean, engaging video and written content editing designed to improve clarity, pacing, and viewer retention for creators and educators.',
          outcomes: [
            'Short-form and educational video pacing',
            'Clear captions, structure, and visual flow',
            'Refining raw drafts into publish-ready assets',
          ],
        },
        {
          number: '04',
          title: 'Digital Skills Training',
          summary:
            'Essential everyday digital literacy and creator tools so beginners feel comfortable navigating modern online workspaces.',
          outcomes: [
            'Core productivity and communication tools',
            'Beginner design and content creation utilities',
            'Safe, responsible online practices',
          ],
          featured: true,
        },
      ],
    },
    howITeach: {
      kicker: 'How I Teach',
      title: 'A simple four-stage cycle built for steady progress',
      subtitle:
        'Information alone rarely builds confidence. Every topic in Info Insight follows four connected steps.',
      steps: [
        {
          step: '01',
          label: 'Learn',
          headline: 'Grasp the core idea without overwhelm',
          description:
            'Concepts are broken down in plain language—available in both English and Nepali—focusing on why something matters before touching tools.',
          takeaway: 'Clear mental model of the topic',
        },
        {
          step: '02',
          label: 'Practice',
          headline: 'Work through guided exercises together',
          description:
            'Instead of only watching slides, learners complete short practical tasks during and after sessions to build muscle memory.',
          takeaway: 'Hands-on familiarity with real workflows',
        },
        {
          step: '03',
          label: 'Apply',
          headline: 'Publish and test in real contexts',
          description:
            'Put skills to work on a sample project, content piece, or structured digital marketing plan with feedback along the way.',
          takeaway: 'Tangible work sample you created',
        },
        {
          step: '04',
          label: 'Grow',
          headline: 'Review, refine, and build consistency',
          description:
            'Evaluate what worked, fix common beginner mistakes, and establish sustainable routines for ongoing personal growth.',
          takeaway: 'Confidence to keep learning independently',
        },
      ],
    },
    programs: {
      kicker: 'Training Programs',
      title: 'Structured tracks for beginners',
      subtitle:
        'Course titles, schedules, and fees below use placeholders and will be finalized ahead of each upcoming cohort.',
      courseNameLabel: 'Course Name',
      durationLabel: 'Duration',
      feeLabel: 'Fee',
      ctaButton: 'Inquire About Program',
      placeholderBanner:
        'Note: Exact batch dates, durations, and tuition fees are placeholders and shared directly upon inquiry.',
      items: [
        {
          id: 'track-dm',
          trackLabel: 'Track 01 · Marketing',
          courseName: '[Course Name — Digital Marketing Foundations]',
          duration: '[Duration — e.g., 4 Weeks]',
          fee: '[Fee — To Be Announced]',
          focus:
            'Designed for beginners wanting a structured introduction to social media strategy, audience research, and content planning.',
          topics: [
            'Core digital marketing channels explained',
            'Planning a weekly content calendar',
            'Understanding engagement and feedback loops',
          ],
        },
        {
          id: 'track-am',
          trackLabel: 'Track 02 · Affiliate Coaching',
          courseName: '[Course Name — Affiliate Marketing Starter]',
          duration: '[Duration — e.g., 3 Weeks]',
          fee: '[Fee — To Be Announced]',
          focus:
            'Step-by-step guidance on ethical affiliate marketing principles, content-led recommendations, and beginner workflows.',
          topics: [
            'How affiliate programs and tracking work',
            'Choosing a focused niche responsibly',
            'Building trust-first educational content',
          ],
        },
        {
          id: 'track-ce',
          trackLabel: 'Track 03 · Content & Tools',
          courseName: '[Course Name — Content Editing & Digital Skills]',
          duration: '[Duration — e.g., 4 Weeks]',
          fee: '[Fee — To Be Announced]',
          focus:
            'Hands-on practice in editing short-form videos, organizing digital workspaces, and using modern creator tools effectively.',
          topics: [
            'Story pacing, cuts, and clean captions',
            'Essential cloud, design, and workflow tools',
            'Preparing a portfolio-ready sample piece',
          ],
        },
      ],
    },
    samples: {
      kicker: 'Work & Content Samples',
      title: 'Sample placeholders and project formats',
      subtitle:
        'These placeholders show the types of content editing, educational breakdowns, and campaign frameworks covered through Info Insight.',
      viewSample: 'Inspect Sample Details',
      closeModal: 'Close preview',
      modalNoticeLabel: 'Placeholder Notice',
      items: [
        {
          id: 'sample-editing',
          category: 'Content Editing',
          title: '[Sample Placeholder — Short-Form Educational Video Edit]',
          format: 'Reels / Shorts · Pacing & Subtitles',
          description:
            'Demonstration structure showing hook pacing, clean bilingual captions, audio balancing, and visual cuts for educational creator videos.',
          placeholderNote:
            'Placeholder slot: Replace with a link or embed of Dhiraj’s published video edit reel when ready.',
          image: '/src/assets/images/sample_content_editing_1797182010523.jpg',
        },
        {
          id: 'sample-strategy',
          category: 'Digital Marketing',
          title: '[Sample Placeholder — Beginner Campaign & Content Plan]',
          format: 'Strategy Blueprint · Content Calendar',
          description:
            'A structured 14-day content and audience-education outline designed for small creators or beginners starting a fresh page.',
          placeholderNote:
            'Placeholder slot: Replace with a downloadable PDF outline or campaign walkthrough link.',
          image: '/src/assets/images/sample_marketing_roadmap_1797182010308.jpg',
        },
        {
          id: 'sample-affiliate',
          category: 'Affiliate Coaching',
          title: '[Sample Placeholder — Product Comparison & Guide Script]',
          format: 'Educational Script · Trust-First Review',
          description:
            'An example script framework teaching beginners how to explain product pros, cons, and genuine use cases without exaggerated claims.',
          placeholderNote:
            'Placeholder slot: Replace with an annotated script sample or YouTube walkthrough link.',
        },
      ],
    },
    faq: {
      kicker: 'Beginner FAQ',
      title: 'Common questions before you start',
      subtitle: 'Honest answers so you know exactly what to expect from training with Info Insight.',
      items: [
        {
          question: 'Do I need prior experience in digital marketing or editing?',
          answer:
            'No prior experience is required. Sessions are structured specifically for beginners, starting from basic concepts and guiding you through practical steps.',
        },
        {
          question: 'What devices or software do I need to join?',
          answer:
            'A smartphone with a reliable internet connection is enough to begin learning core concepts and mobile editing. A laptop is helpful if you already have one, especially for longer editing workflows.',
        },
        {
          question: 'Does affiliate marketing coaching guarantee income?',
          answer:
            'No. Affiliate marketing is a skill-based activity that takes consistent learning, content creation, and time. Training teaches practical methods and ethical practices, not overnight results.',
        },
        {
          question: 'What language are the training sessions taught in?',
          answer:
            'Guidance and explanations can be followed in clear Nepali or English, making complex digital terms easy to understand.',
        },
        {
          question: 'How do I check upcoming batch dates and exact fees?',
          answer:
            'Use the contact form below to open a direct WhatsApp message or email with your preferred track, and you will receive current schedule and fee details.',
        },
      ],
    },
    contact: {
      kicker: 'Contact',
      title: 'Start a conversation or inquire about training',
      subtitle:
        'Fill in your details below and choose WhatsApp or Email. Your message will open directly in your chosen app—no automated guesswork.',
      form: {
        nameLabel: 'Your Name',
        namePlaceholder: 'Enter your full name',
        contactLabel: 'Email or Phone Number',
        contactPlaceholder: 'e.g. name@example.com or +977-98XXXXXXXX',
        programLabel: 'Area of Interest',
        programOptions: [
          'General Training Inquiry',
          '[Course Name — Digital Marketing Foundations]',
          '[Course Name — Affiliate Marketing Starter]',
          '[Course Name — Content Editing & Digital Skills]',
          'Content Editing Collaboration',
        ],
        messageLabel: 'Your Message',
        messagePlaceholder: 'Share your current skill level or what you would like to learn...',
        sendWhatsapp: 'Open in WhatsApp',
        sendEmail: 'Open in Email',
        copyMessage: 'Copy Message',
        copiedLabel: 'Message copied to clipboard',
        validationError: 'Please enter your name, a valid email or phone number, and a brief message.',
        openedWhatsappNote:
          'WhatsApp was opened in a new tab with your message pre-filled. Review and tap Send inside WhatsApp.',
        openedEmailNote:
          'Your email app was opened with your message pre-filled. Review the recipient placeholder and click Send.',
      },
      channelsTitle: 'Direct Channels & Social Profiles',
      channelsSubtitle:
        'Connect directly via WhatsApp, Email, or follow Info Insight on social platforms (update placeholder handles with final links).',
      channels: [
        {
          id: 'whatsapp',
          name: 'WhatsApp',
          handle: '[+977-98XXXXXXXX — Placeholder]',
          href: 'https://wa.me/?text=Hello%20Dhiraj%2C%20I%20would%20like%20to%20inquire%20about%20Info%20Insight%20training.',
        },
        {
          id: 'email',
          name: 'Email',
          handle: '[contact@infoinsight.example — Placeholder]',
          href: 'mailto:contact@infoinsight.example?subject=Info%20Insight%20Training%20Inquiry',
        },
        {
          id: 'facebook',
          name: 'Facebook',
          handle: '[fb.com/infoinsight — Placeholder]',
          href: 'https://www.facebook.com/',
        },
        {
          id: 'youtube',
          name: 'YouTube',
          handle: '[@infoinsight — Placeholder]',
          href: 'https://www.youtube.com/',
        },
        {
          id: 'tiktok',
          name: 'TikTok',
          handle: '[@infoinsight — Placeholder]',
          href: 'https://www.tiktok.com/',
        },
      ],
    },
    floatingWhatsapp: {
      label: 'Chat on WhatsApp',
      prefill: 'Hello Dhiraj, I visited your Info Insight portfolio and would like to learn more about your training.',
    },
    footer: {
      copyright: '© 2026 Info Insight · Dhiraj. All rights reserved.',
      tagline: 'Learn Practical Digital Skills. Grow with Confidence.',
      disclaimerTitle: 'Important Earnings Disclosure',
      disclaimerText:
        'Earnings from affiliate marketing are not guaranteed. Results depend entirely on individual effort, consistent practice, skill development, audience trust, and external market conditions. Training and coaching provide educational guidance only.',
    },
  },
  ne: {
    brandName: 'Info Insight',
    nav: {
      about: 'परिचय',
      services: 'सेवाहरू',
      programs: 'तालिम',
      samples: 'नमूना कार्य',
      faq: 'प्रश्नोत्तर',
      cta: 'तालिममा जोडिनुहोस्',
      menuOpen: 'मेनु खोल्नुहोस्',
      menuClose: 'मेनु बन्द गर्नुहोस्',
    },
    languageToggle: {
      label: 'भाषा',
      en: 'English',
      ne: 'नेपाली',
    },
    hero: {
      kicker: 'धीरज · Info Insight का संस्थापक',
      name: 'धीरज',
      role: 'डिजिटल मार्केटिङ उत्साही, एफिलिएट मार्केटिङ प्रशिक्षक, कन्टेन्ट एडिटर तथा डिजिटल सीप प्रशिक्षक',
      tagline: 'व्यावहारिक डिजिटल सीप सिक्नुहोस्। आत्मविश्वासका साथ अघि बढ्नुहोस्।',
      intro:
        'तालिम सत्र र विद्यार्थी मार्गदर्शनमार्फत इच्छुक सिकारुहरूलाई व्यावहारिक डिजिटल सीप निर्माण गर्न, एफिलिएट मार्केटिङ बुझ्न र डिजिटल अर्थतन्त्रमा अवसरहरू खोज्न सहयोग गर्दै।',
      primaryCta: 'तालिममा जोडिनुहोस्',
      secondaryCta: 'सम्पर्क गर्नुहोस्',
      imageAlt: 'धीरज आफ्नो स्टुडियो डेस्कमा ल्यापटप र कन्टेन्ट एडिटिङ टाइमलाइनमा काम गर्दै',
      pillars: [
        { label: 'मुख्य क्षेत्र', value: 'डिजिटल र एफिलिएट आधारभूत सीप' },
        { label: 'तालिम शैली', value: 'प्रयोगात्मक मार्गदर्शन सत्र' },
        { label: 'भाषा', value: 'नेपाली र अंग्रेजी' },
        { label: 'पद्धति', value: 'सिक्नुहोस् · अभ्यास · प्रयोग · प्रगति' },
      ],
    },
    about: {
      kicker: 'मेरो परिचय',
      title: 'हरेक सिकारुका लागि डिजिटल सीपलाई सरल र पहुँचयोग्य बनाउँदै।',
      paragraphs: [
        'म धीरज हुँ — व्यावसायिक ब्रान्ड "Info Insight" को संस्थापक र मुख्य अनुहार। मेरो काम डिजिटल मार्केटिङ, एफिलिएट मार्केटिङ कोचिङ, कन्टेन्ट एडिटिङ र व्यावहारिक डिजिटल सीप प्रशिक्षणमा केन्द्रित छ।',
        'धेरै सुरुवाती सिकारुहरू अनलाइन अवसर खोज्न चाहन्छन् तर छरिएका जानकारी र अतिरञ्जित प्रचारका कारण अलमलिन्छन्। Info Insight मार्फत म स्पष्ट आधारभूत ज्ञान, यथार्थपरक अपेक्षा र चरणबद्ध अभ्यासमा जोड दिन्छु।',
      ],
      missionLabel: 'लक्ष्य (Mission)',
      missionText:
        'डिजिटल सीपलाई सबैको पहुँचमा पुर्‍याउनु र इच्छुक सिकारुहरूलाई डिजिटल अर्थतन्त्रमा पहिलो पाइला चाल्न मद्दत गर्नु।',
      valuesLabel: 'मूल्यमान्यताहरू',
      values: [
        {
          title: 'निरन्तर सिकाइ',
          description:
            'डिजिटल प्रविधि छिटो बदलिन्छ। म सधैं नयाँ उपकरण र अभ्यासहरू सिकेर तालिम सामग्री अद्यावधिक राख्छु।',
        },
        {
          title: 'व्यावहारिक शिक्षा',
          description:
            'केवल सिद्धान्त मात्र होइन, हरेक विषयलाई वास्तविक अभ्याससँग जोडेर सिकाइन्छ ताकि सिकारुले तुरुन्त प्रयोग गर्न सकून्।',
        },
        {
          title: 'व्यक्तिगत विकास',
          description:
            'प्राविधिक सीपसँगै आत्मविश्वास, स्पष्ट संवाद र नियमित कार्यशैली विकास गर्न सहयोग गरिन्छ।',
        },
        {
          title: 'अरूलाई मद्दत गर्ने भावना',
          description:
            'शून्य स्तरबाट सुरु गर्नेहरूका लागि धैर्यपूर्ण, सरल र सहयोगी मार्गदर्शन।',
        },
      ],
    },
    services: {
      kicker: 'सेवाहरू',
      title: 'म सिकारु र क्रिएटरहरूलाई कसरी सहयोग गर्छु',
      subtitle: 'स्पष्ट संवाद र व्यावहारिक कार्यप्रणालीमा आधारित तालिम तथा सम्पादन सेवाहरू।',
      items: [
        {
          number: '01',
          title: 'डिजिटल मार्केटिङ तालिम',
          summary:
            'अनलाइन दर्शकले ब्रान्ड कसरी फेला पार्छन्, कन्टेन्टले कसरी ध्यान खिच्छ र सुरुबाटै अभियान कसरी बनाइन्छ भन्ने व्यावहारिक ज्ञान।',
          outcomes: [
            'सामाजिक सञ्जाल पोजिसनिङ र लक्षित दर्शक पहिचान',
            'कन्टेन्ट योजना र अर्गानिक पहुँचका आधारभूत नियम',
            'सरल भाषामा प्रदर्शन तथ्याङ्क बुझ्ने तरिका',
          ],
          featured: true,
        },
        {
          number: '02',
          title: 'एफिलिएट मार्केटिङ कोचिङ',
          summary:
            'एफिलिएट साझेदारी वास्तवमा कसरी काम गर्छ, इमानदार प्रचार कसरी गर्ने र भ्रामक सर्टकटबाट कसरी जोगिने भन्ने मार्गदर्शन।',
          outcomes: [
            'उपयुक्त उत्पादन र लक्षित समूहको सही छनोट',
            'उपयोगी समीक्षा र शैक्षिक सामग्री निर्माण',
            'यथार्थपरक अपेक्षा र नियमित कार्यअभ्यास',
          ],
        },
        {
          number: '03',
          title: 'कन्टेन्ट एडिटिङ',
          summary:
            'क्रिएटर र प्रशिक्षकहरूका लागि स्पष्टता, गति र दर्शक संलग्नता बढाउने सफा र प्रभावकारी भिडियो तथा लिखित कन्टेन्ट सम्पादन।',
          outcomes: [
            'सर्ट-फर्म र शैक्षिक भिडियोको लय र कटिङ',
            'स्पष्ट क्याप्सन, संरचना र दृश्य प्रवाह',
            'कच्चा सामग्रीलाई प्रकाशनयोग्य स्वरूपमा रूपान्तरण',
          ],
        },
        {
          number: '04',
          title: 'डिजिटल सीप तालिम',
          summary:
            'आधुनिक अनलाइन कार्यक्षेत्रमा सहजै काम गर्न सकिने आवश्यक दैनिक डिजिटल साक्षरता र क्रिएटर उपकरणहरूको तालिम।',
          outcomes: [
            'दैनिक उत्पादकता र संवाद उपकरणहरू',
            'सुरुवाती डिजाइन र कन्टेन्ट निर्माण साधन',
            'सुरक्षित र जिम्मेवार अनलाइन अभ्यास',
          ],
          featured: true,
        },
      ],
    },
    howITeach: {
      kicker: 'मेरो शिक्षण पद्धति',
      title: 'निरन्तर प्रगतिका लागि चार चरणको सरल चक्र',
      subtitle:
        'जानकारी मात्र सुनेर आत्मविश्वास बन्दैन। Info Insight को हरेक विषय यी चार जोडिएका चरणमा अगाडि बढ्छ।',
      steps: [
        {
          step: '01',
          label: 'सिक्नुहोस् (Learn)',
          headline: 'अलमल बिना मुख्य अवधारणा बुझ्नुहोस्',
          description:
            'अंग्रेजी र नेपाली दुवैमा सरल भाषामा विषयको आधारभूत कारण र उद्देश्य स्पष्ट पारिन्छ।',
          takeaway: 'विषयको स्पष्ट आधारभूत बुझाइ',
        },
        {
          step: '02',
          label: 'अभ्यास गर्नुहोस् (Practice)',
          headline: 'निर्देशित अभ्यास सँगै गर्नुहोस्',
          description:
            'केवल स्लाइड हेर्ने मात्र होइन, सत्रकै क्रममा र पछि छोटा व्यावहारिक अभ्यास पूरा गरिन्छ।',
          takeaway: 'वास्तविक कार्यप्रणालीमा हात बस्नु',
        },
        {
          step: '03',
          label: 'प्रयोग गर्नुहोस् (Apply)',
          headline: 'वास्तविक सन्दर्भमा परीक्षण र प्रकाशन गर्नुहोस्',
          description:
            'सल्लाह र प्रतिक्रियासहित सानो प्रोजेक्ट, कन्टेन्ट वा डिजिटल मार्केटिङ योजनामा सिकेको सीप लागू गर्नुहोस्।',
          takeaway: 'तपाईंले आफैं बनाएको ठोस नमूना कार्य',
        },
        {
          step: '04',
          label: 'प्रगति गर्नुहोस् (Grow)',
          headline: 'समीक्षा, सुधार र निरन्तरता निर्माण गर्नुहोस्',
          description:
            'के राम्रो भयो र कहाँ सुधार चाहिन्छ भनेर समीक्षा गर्दै स्वतन्त्र रूपमा अघि बढ्ने आत्मविश्वास विकास गर्नुहोस्।',
          takeaway: 'निरन्तर सिक्दै अघि बढ्ने आत्मविश्वास',
        },
      ],
    },
    programs: {
      kicker: 'तालिम कार्यक्रमहरू',
      title: 'सुरुवातीहरूका लागि व्यवस्थित पाठ्यक्रम',
      subtitle:
        'तलका पाठ्यक्रम नाम, अवधि र शुल्क हाल नमूना प्लेसहोल्डर हुन्; आगामी समूहअनुसार निश्चित विवरण दिइनेछ।',
      courseNameLabel: 'कोर्स नाम',
      durationLabel: 'अवधि',
      feeLabel: 'शुल्क',
      ctaButton: 'यो तालिमबारे सोधपुछ गर्नुहोस्',
      placeholderBanner:
        'नोट: निश्चित मिति, अवधि र शुल्क प्लेसहोल्डर हुन् — सोधपुछ गरेपछि अद्यावधिक विवरण पठाइनेछ।',
      items: [
        {
          id: 'track-dm',
          trackLabel: 'ट्र्याक ०१ · मार्केटिङ',
          courseName: '[कोर्स नाम — डिजिटल मार्केटिङ आधारभूत]',
          duration: '[अवधि — जस्तै: ४ हप्ता]',
          fee: '[शुल्क — पछि निश्चित गरिने]',
          focus:
            'सामाजिक सञ्जाल रणनीति, दर्शक अध्ययन र कन्टेन्ट योजनाको व्यवस्थित सुरुवात गर्न चाहनेहरूका लागि।',
          topics: [
            'प्रमुख डिजिटल मार्केटिङ माध्यमहरूको परिचय',
            'साप्ताहिक कन्टेन्ट क्यालेन्डर निर्माण',
            'दर्शक प्रतिक्रिया र संलग्नता बुझ्ने तरिका',
          ],
        },
        {
          id: 'track-am',
          trackLabel: 'ट्र्याक ०२ · एफिलिएट कोचिङ',
          courseName: '[कोर्स नाम — एफिलिएट मार्केटिङ सुरुवाती]',
          duration: '[अवधि — जस्तै: ३ हप्ता]',
          fee: '[शुल्क — पछि निश्चित गरिने]',
          focus:
            'इमानदार एफिलिएट मार्केटिङ सिद्धान्त, कन्टेन्ट-आधारित सिफारिस र सुरुवाती कार्यप्रणालीको चरणबद्ध मार्गदर्शन।',
          topics: [
            'एफिलिएट कार्यक्रम र ट्र्याकिङको कार्यप्रणाली',
            'जिम्मेवारीपूर्वक उपयुक्त क्षेत्र छनोट',
            'विश्वासमा आधारित शैक्षिक कन्टेन्ट निर्माण',
          ],
        },
        {
          id: 'track-ce',
          trackLabel: 'ट्र्याक ०३ · कन्टेन्ट र सीप',
          courseName: '[कोर्स नाम — कन्टेन्ट एडिटिङ र डिजिटल सीप]',
          duration: '[अवधि — जस्तै: ४ हप्ता]',
          fee: '[शुल्क — पछि निश्चित गरिने]',
          focus:
            'सर्ट-फर्म भिडियो एडिटिङ, डिजिटल कार्यक्षेत्र व्यवस्थापन र आधुनिक क्रिएटर उपकरणहरूको प्रयोगात्मक अभ्यास।',
          topics: [
            'कथाको गति, कटिङ र सफा क्याप्सन',
            'आवश्यक क्लाउड, डिजाइन र कार्यप्रणाली उपकरण',
            'पोर्टफोलियोका लागि नमूना कार्य तयार पार्ने अभ्यास',
          ],
        },
      ],
    },
    samples: {
      kicker: 'कार्य तथा कन्टेन्ट नमूना',
      title: 'नमूना प्लेसहोल्डर र प्रोजेक्ट ढाँचाहरू',
      subtitle:
        'यी प्लेसहोल्डरहरूले Info Insight मार्फत सिकाइने कन्टेन्ट एडिटिङ, शैक्षिक विश्लेषण र अभियान ढाँचाहरू देखाउँछन्।',
      viewSample: 'नमूना विवरण हेर्नुहोस्',
      closeModal: 'बन्द गर्नुहोस्',
      modalNoticeLabel: 'प्लेसहोल्डर सूचना',
      items: [
        {
          id: 'sample-editing',
          category: 'कन्टेन्ट एडिटिङ',
          title: '[नमूना प्लेसहोल्डर — सर्ट-फर्म शैक्षिक भिडियो एडिट]',
          format: 'Reels / Shorts · गति र सबटाइटल',
          description:
            'शैक्षिक क्रिएटर भिडियोका लागि हुक पेसिङ, द्विभाषी क्याप्सन, अडियो सन्तुलन र दृश्य कटिङ देखाउने नमूना संरचना।',
          placeholderNote:
            'प्लेसहोल्डर स्लट: तयार भएपछि यहाँ धीरजको प्रकाशित भिडियो एडिट लिंक वा रिल राख्न सकिन्छ।',
          image: '/src/assets/images/sample_content_editing_1797182010523.jpg',
        },
        {
          id: 'sample-strategy',
          category: 'डिजिटल मार्केटिङ',
          title: '[नमूना प्लेसहोल्डर — सुरुवाती अभियान र कन्टेन्ट योजना]',
          format: 'रणनीति खाका · कन्टेन्ट क्यालेन्डर',
          description:
            'नयाँ पेज वा सानो क्रिएटरका लागि तयार पारिएको १४-दिने कन्टेन्ट र दर्शक-शिक्षा रूपरेखा।',
          placeholderNote:
            'प्लेसहोल्डर स्लट: यहाँ डाउनलोड गर्न मिल्ने PDF वा अभियान उदाहरण लिंक राख्न सकिन्छ।',
          image: '/src/assets/images/sample_marketing_roadmap_1797182010308.jpg',
        },
        {
          id: 'sample-affiliate',
          category: 'एफिलिएट कोचिङ',
          title: '[नमूना प्लेसहोल्डर — उत्पादन तुलना र गाइड स्क्रिप्ट]',
          format: 'शैक्षिक स्क्रिप्ट · विश्वास-आधारित समीक्षा',
          description:
            'अतिरञ्जित दाबी बिना उत्पादनका फाइदा, सीमितता र वास्तविक प्रयोग स्पष्ट पार्न सिकाउने नमूना स्क्रिप्ट ढाँचा।',
          placeholderNote:
            'प्लेसहोल्डर स्लट: यहाँ टिप्पणीसहितको स्क्रिप्ट वा युट्युब व्याख्या लिंक राख्न सकिन्छ।',
        },
      ],
    },
    faq: {
      kicker: 'सुरुवाती प्रश्नोत्तर',
      title: 'तालिम सुरु गर्नुअघिका सामान्य जिज्ञासाहरू',
      subtitle: 'Info Insight सँगको सिकाइबारे स्पष्ट र इमानदार उत्तरहरू।',
      items: [
        {
          question: 'के मलाई पहिले नै डिजिटल मार्केटिङ वा एडिटिङको अनुभव चाहिन्छ?',
          answer:
            'आवश्यक पर्दैन। सत्रहरू विशेष गरी सुरुवाती सिकारुहरूका लागि आधारभूत तहबाट चरणबद्ध रूपमा तयार पारिएका छन्।',
        },
        {
          question: 'सत्रमा सहभागी हुन कस्तो उपकरण वा सफ्टवेयर चाहिन्छ?',
          answer:
            'सुरुवाती अवधारणा र मोबाइल एडिटिङ सिक्न इन्टरनेटसहितको स्मार्टफोन पर्याप्त हुन्छ। यदि ल्यापटप छ भने विस्तृत एडिटिङ अभ्यासमा थप सहज हुन्छ।',
        },
        {
          question: 'के एफिलिएट मार्केटिङ कोचिङले आम्दानीको ग्यारेन्टी दिन्छ?',
          answer:
            'दिँदैन। एफिलिएट मार्केटिङ सीपमा आधारित कार्य हो जसका लागि निरन्तर सिकाइ, सामग्री निर्माण र समय लाग्छ। तालिमले रातारात नतिजा होइन, व्यावहारिक र इमानदार तरिका सिकाउँछ।',
        },
        {
          question: 'तालिम कुन भाषामा सञ्चालन हुन्छ?',
          answer:
            'स्पष्ट नेपाली र अंग्रेजी दुवै भाषामा बुझ्न सकिने गरी मार्गदर्शन गरिन्छ, ताकि प्राविधिक शब्दहरू पनि सजिलै बुझियोस्।',
        },
        {
          question: 'आगामी तालिम मिति र शुल्क कसरी थाहा पाउने?',
          answer:
            'तलको सम्पर्क फारम भरेर सिधै WhatsApp वा Email खोल्नुहोस् — तपाईंको सन्देश तयार भएर खुल्नेछ र अद्यावधिक विवरण पठाइनेछ।',
        },
      ],
    },
    contact: {
      kicker: 'सम्पर्क',
      title: 'तालिम वा सहकार्यका लागि संवाद सुरु गर्नुहोस्',
      subtitle:
        'तलको फारम भरेर WhatsApp वा Email छान्नुहोस्। तपाईंको सन्देश सीधै सम्बन्धित एपमा तयार भएर खुल्नेछ।',
      form: {
        nameLabel: 'तपाईंको नाम',
        namePlaceholder: 'पूरा नाम लेख्नुहोस्',
        contactLabel: 'इमेल वा फोन नम्बर',
        contactPlaceholder: 'जस्तै: name@example.com वा +977-98XXXXXXXX',
        programLabel: 'चासोको विषय',
        programOptions: [
          'सामान्य तालिम सोधपुछ',
          '[कोर्स नाम — डिजिटल मार्केटिङ आधारभूत]',
          '[कोर्स नाम — एफिलिएट मार्केटिङ सुरुवाती]',
          '[कोर्स नाम — कन्टेन्ट एडिटिङ र डिजिटल सीप]',
          'कन्टेन्ट एडिटिङ सहकार्य',
        ],
        messageLabel: 'तपाईंको सन्देश',
        messagePlaceholder: 'आफ्नो हालको सीप स्तर वा के सिक्न चाहनुहुन्छ लेख्नुहोस्...',
        sendWhatsapp: 'WhatsApp मा खोल्नुहोस्',
        sendEmail: 'Email मा खोल्नुहोस्',
        copyMessage: 'सन्देश कपी गर्नुहोस्',
        copiedLabel: 'सन्देश क्लिपबोर्डमा कपी भयो',
        validationError: 'कृपया नाम, मान्य इमेल वा फोन नम्बर, र छोटो सन्देश लेख्नुहोस्।',
        openedWhatsappNote:
          'तपाईंको सन्देश तयार पारेर WhatsApp नयाँ ट्याबमा खोलिएको छ। कृपया विवरण हेरेर Send थिच्नुहोस्।',
        openedEmailNote:
          'तपाईंको सन्देश तयार पारेर Email एप खोलिएको छ। कृपया प्राप्तकर्ता प्लेसहोल्डर जाँचेर पठाउनुहोस्।',
      },
      channelsTitle: 'प्रत्यक्ष माध्यम र सामाजिक सञ्जाल',
      channelsSubtitle:
        'WhatsApp, Email वा सामाजिक सञ्जालमार्फत जोडिनुहोस् (अन्तिम लिंक र ह्यान्डलले प्लेसहोल्डर बदल्नुहोस्)।',
      channels: [
        {
          id: 'whatsapp',
          name: 'WhatsApp',
          handle: '[+977-98XXXXXXXX — प्लेसहोल्डर]',
          href: 'https://wa.me/?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20%E0%A4%A7%E0%A5%80%E0%A4%B0%E0%A4%9C%2C%20%E0%A4%AE%20Info%20Insight%20%E0%A4%A4%E0%A4%BE%E0%A4%B2%E0%A4%BF%E0%A4%AE%E0%A4%AC%E0%A4%BE%E0%A4%B0%E0%A5%87%20%E0%A4%AC%E0%A5%81%E0%A4%9D%E0%A5%8D%E0%A4%A8%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%A8%E0%A5%8D%E0%A4%9B%E0%A5%81%E0%A5%A4',
        },
        {
          id: 'email',
          name: 'Email',
          handle: '[contact@infoinsight.example — प्लेसहोल्डर]',
          href: 'mailto:contact@infoinsight.example?subject=Info%20Insight%20Training%20Inquiry',
        },
        {
          id: 'facebook',
          name: 'Facebook',
          handle: '[fb.com/infoinsight — प्लेसहोल्डर]',
          href: 'https://www.facebook.com/',
        },
        {
          id: 'youtube',
          name: 'YouTube',
          handle: '[@infoinsight — प्लेसहोल्डर]',
          href: 'https://www.youtube.com/',
        },
        {
          id: 'tiktok',
          name: 'TikTok',
          handle: '[@infoinsight — प्लेसहोल्डर]',
          href: 'https://www.tiktok.com/',
        },
      ],
    },
    floatingWhatsapp: {
      label: 'WhatsApp मा कुरा गर्नुहोस्',
      prefill: 'नमस्ते धीरज, मैले तपाईंको Info Insight पोर्टफोलियो हेरें र तालिमबारे बुझ्न चाहन्छु।',
    },
    footer: {
      copyright: '© २०२६ Info Insight · धीरज। सर्वाधिकार सुरक्षित।',
      tagline: 'व्यावहारिक डिजिटल सीप सिक्नुहोस्। आत्मविश्वासका साथ अघि बढ्नुहोस्।',
      disclaimerTitle: 'महत्त्वपूर्ण आम्दानी स्पष्टीकरण',
      disclaimerText:
        'एफिलिएट मार्केटिङबाट हुने आम्दानीको कुनै ग्यारेन्टी हुँदैन। नतिजा पूर्ण रूपमा व्यक्तिको मेहनत, निरन्तर अभ्यास, सीप विकास, दर्शकको विश्वास र बजार अवस्थाअनुसार फरक पर्छ। तालिम र कोचिङ शैक्षिक मार्गदर्शनका लागि मात्र हुन्।',
    },
  },
};
