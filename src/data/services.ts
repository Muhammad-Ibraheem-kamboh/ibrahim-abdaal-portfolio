export type ServiceIconId = "globe" | "cpu" | "mobile" | "document" | "waveform" | "video";

export interface ServiceCatalogItem {
  id: string;
  iconId: ServiceIconId;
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
    iconId: "globe",
    name: "Business Website Development",
    shortTitle: "Business Websites",
    serviceKey: "Business Website",
    href: "/website-development-karachi",
    featuredOnHome: true,
    audience: "Small businesses, startups, and professionals across Karachi & Pakistan",
    description:
      "Fast, mobile-friendly, search-ready websites built to bring direct WhatsApp inquiries and present your work clearly.",
    deliverables: [
      "Mobile-first responsive layout",
      "Technical SEO, metadata & clean load speed",
      "Direct WhatsApp & contact form lead capture",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before starting",
  },
  {
    id: "ai-automation",
    iconId: "cpu",
    name: "AI Automation for Small Business",
    shortTitle: "AI Automation",
    serviceKey: "AI Automation",
    href: "/ai-automation-pakistan",
    featuredOnHome: true,
    audience: "Teams & business owners losing hours on repetitive writing, data cleanup & replies",
    description:
      "Practical AI workflows using modern models: customer reply drafts, structured summaries, document cleanup, and WhatsApp workflow setup.",
    deliverables: [
      "Custom workflow tailored to daily tasks",
      "Human review before sending external replies",
      "Walkthrough and handover documentation",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before starting",
  },
  {
    id: "app",
    iconId: "mobile",
    name: "Mobile App MVP",
    shortTitle: "Mobile App MVP",
    serviceKey: "Mobile App MVP",
    href: null,
    featuredOnHome: true,
    audience: "Founders & teams wanting a working first Android version to test with real users",
    description:
      "A focused first working version of your Android application idea, built cleanly step by step so you can launch and validate early.",
    deliverables: [
      "Working Android APK & core user flows",
      "Clean authentication & data setup where required",
      "Clear roadmap distinguishing MVP from future phases",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before starting",
  },
  {
    id: "cv",
    iconId: "document",
    name: "CV Making Service",
    shortTitle: "Professional CVs",
    serviceKey: "CV Making",
    href: "/cv-making-service-pakistan",
    featuredOnHome: true,
    audience: "Students, graduates & job seekers applying for roles or scholarships",
    description:
      "Clean, ATS-readable CVs written directly from your authentic background, education, and projects—formatted and ready to send.",
    deliverables: [
      "Clean single- or two-page layout",
      "Clear wording of your actual experience",
      "Print-ready PDF + editable document",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before starting",
  },
  {
    id: "vocal-isolation",
    iconId: "waveform",
    name: "Vocal Isolation (PureVoice Studio)",
    shortTitle: "Vocal Isolation",
    serviceKey: "Vocal Isolation",
    href: "/vocal-isolation-service",
    featuredOnHome: false,
    audience: "Creators, speakers & listeners needing clean voice tracks without background music",
    description:
      "AI vocal extraction from songs, lectures, Qawwalis, and Naats with smart silence trimming and clean MP3/MP4 export via PureVoice Studio.",
    deliverables: [
      "Isolated vocal track verified manually",
      "Silence trimming for cleaner playback",
      "MP3 or MP4 delivery",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before starting",
  },
  {
    id: "video",
    iconId: "video",
    name: "Short Video Editing",
    shortTitle: "Short Video Editing",
    serviceKey: "Short Video Editing",
    href: null,
    featuredOnHome: false,
    audience: "Brands, shops & creators posting WhatsApp Status, Reels, TikTok, or Shorts",
    description:
      "Tight pacing, clean cuts, readable captions, and purposeful polish for short promotional or informational clips.",
    deliverables: [
      "Vertical 9:16 or requested aspect ratio",
      "Clean cuts & readable captions",
      "Quick turnaround confirmed upfront",
    ],
    pricingNote: "Scope, price & delivery agreed in writing before starting",
  },
];

export const FEATURED_HOME_SERVICES = SERVICES_CATALOG.filter((s) => s.featuredOnHome);
