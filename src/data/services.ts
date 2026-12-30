export interface ServiceCatalogItem {
  id: string;
  name: string;
  shortTitle: string;
  serviceKey: string;
  href: string | null;
  featuredOnHome: boolean;
  audience: string;
  description: string;
  deliverables: string[];
  pricingNote: string;
}

export const SERVICES_CATALOG: readonly ServiceCatalogItem[] = [
  {
    id: "website",
    name: "Business Website Development",
    shortTitle: "Business Websites",
    serviceKey: "Business Website",
    href: "/website-development-karachi",
    featuredOnHome: true,
    audience: "Small businesses, shops, tutors, and freelancers across Karachi & Pakistan",
    description:
      "Fast, mobile-friendly, Google-ready websites built to bring direct WhatsApp inquiries and showcase your real work clearly.",
    deliverables: [
      "Mobile-first responsive layout",
      "SEO metadata, sitemap & clean speed",
      "Direct WhatsApp & contact form lead capture",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before work starts",
  },
  {
    id: "ai-automation",
    name: "AI Automation for Small Business",
    shortTitle: "AI Automation",
    serviceKey: "AI Automation",
    href: "/ai-automation-pakistan",
    featuredOnHome: true,
    audience: "Busy owners losing hours on repetitive writing, data cleanup & reply drafting",
    description:
      "Practical AI workflows using modern tools: customer reply templates, structured summaries, document cleanup, and WhatsApp workflow setup.",
    deliverables: [
      "Custom workflow tailored to daily tasks",
      "Clear human-in-the-loop review before sending",
      "Hands-on walkthrough after setup",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before work starts",
  },
  {
    id: "app",
    name: "Mobile App MVP",
    shortTitle: "Mobile App MVP",
    serviceKey: "Mobile App MVP",
    href: null,
    featuredOnHome: true,
    audience: "Founders & teams wanting a working first Android version to test with real users",
    description:
      "A focused first working version of your Android application idea, built cleanly step by step so you can validate it before larger investment.",
    deliverables: [
      "Working Android APK / core user flows",
      "Clean authentication & data setup where required",
      "Honest scope boundaries with zero bloat",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before work starts",
  },
  {
    id: "tuition",
    name: "Online Tuition Class 1-12",
    shortTitle: "Online Tuition (1-12)",
    serviceKey: "Online Tuition Class 1-12",
    href: "/online-tuition-pakistan",
    featuredOnHome: true,
    audience: "School & college students (Class 1 to 12) seeking strong conceptual clarity",
    description:
      "One-on-one or small-focus online tuition for all subjects across Pakistan, taught by a BS Mathematics student at IBA Karachi.",
    deliverables: [
      "First demo class free before committing",
      "Clear step-by-step concept building",
      "Regular practice & honest progress updates",
    ],
    pricingNote: "First demo free · PKR 3,000 / month",
  },
  {
    id: "cv",
    name: "CV Making Service",
    shortTitle: "Professional CVs",
    serviceKey: "CV Making",
    href: "/cv-making-service-pakistan",
    featuredOnHome: false,
    audience: "Students, graduates & job seekers applying for jobs or scholarships",
    description:
      "Clean, ATS-readable CVs written directly from your authentic education and skills—zero fake claims, formatted and ready to send.",
    deliverables: [
      "Clean single- or two-page layout",
      "Honest wording of your real experience",
      "Print-ready PDF + editable format",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before work starts",
  },
  {
    id: "vocal-isolation",
    name: "Vocal Isolation (PureVoice Studio)",
    shortTitle: "Vocal Isolation",
    serviceKey: "Vocal Isolation",
    href: "/vocal-isolation-service",
    featuredOnHome: false,
    audience: "Creators, teachers & listeners needing clean voice tracks without background music",
    description:
      "AI vocal extraction from songs, lectures, Qawwalis, and Naats with smart silence trimming and clean MP3/MP4 export via PureVoice Studio.",
    deliverables: [
      "Isolated vocal output checked manually",
      "Silence trimming for cleaner listening",
      "MP3 or MP4 delivery",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before work starts",
  },
  {
    id: "video",
    name: "Short Video Editing",
    shortTitle: "Short Video Editing",
    serviceKey: "Short Video Editing",
    href: null,
    featuredOnHome: false,
    audience: "Shops, tutors & creators posting WhatsApp Status, Reels, TikTok, or Shorts",
    description:
      "Tight pacing, clean cuts, readable captions, and purposeful polish for short promotional or educational clips.",
    deliverables: [
      "Vertical 9:16 or requested format",
      "Clean cuts & readable captions",
      "Quick turnaround confirmed upfront",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before work starts",
  },
];

export const FEATURED_HOME_SERVICES = SERVICES_CATALOG.filter((s) => s.featuredOnHome);
