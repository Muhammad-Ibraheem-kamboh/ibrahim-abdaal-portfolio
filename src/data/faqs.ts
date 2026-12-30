import { PROFILE } from "./profile.ts";

export interface FaqItem {
  id: string;
  category: "Ordering & Payment" | "Services & Delivery" | "Quality & Scope";
  question: string;
  answer: string;
  featuredOnHome: boolean;
}

export const FAQS_CATALOG: readonly FaqItem[] = [
  {
    id: "order-process",
    category: "Ordering & Payment",
    question: "How do I order a website, app, or service?",
    answer:
      `Send your requirements through the Contact page or message directly on WhatsApp (${PROFILE.whatsappNumber}). Before work begins, we agree on exact features, price, and timeline in writing.`,
    featuredOnHome: true,
  },
  {
    id: "payment-terms",
    category: "Ordering & Payment",
    question: "How do payments work for new clients?",
    answer:
      "Once scope and pricing are agreed in writing, new clients pay a 50% advance via JazzCash or EasyPaisa, and the remaining 50% upon delivery and review.",
    featuredOnHome: true,
  },
  {
    id: "outside-karachi",
    category: "Ordering & Payment",
    question: "Do you work with clients outside Karachi?",
    answer:
      "Yes. All work runs online, so individuals, shops, and businesses across Pakistan (or abroad) can order and stay updated over WhatsApp and email.",
    featuredOnHome: true,
  },
  {
    id: "who-builds",
    category: "Services & Delivery",
    question: "Who builds and delivers the work?",
    answer:
      "Muhammad Ibraheem (Abdaal) handles every project directly—an undergraduate student at IBA Karachi with shipped software across web, Android, Python, and desktop tools. Modern AI tools speed up iteration while every output is tested and finalized manually.",
    featuredOnHome: true,
  },
  {
    id: "delivery-timeline",
    category: "Services & Delivery",
    question: "How long does it take to complete a project?",
    answer:
      "Timelines depend on the exact features needed. After reviewing your requirements, a clear delivery date is shared and confirmed in writing before starting.",
    featuredOnHome: false,
  },
  {
    id: "website-seo-mobile",
    category: "Services & Delivery",
    question: "Will my website work properly on mobile phones and search engines?",
    answer:
      "Yes. Websites are built mobile-first with responsive layouts, readable typography, direct WhatsApp buttons, and clean technical SEO (metadata, canonical tags, sitemap, and structured data).",
    featuredOnHome: false,
  },
  {
    id: "revisions-support",
    category: "Quality & Scope",
    question: "What happens if adjustments are needed after delivery?",
    answer:
      "Any adjustments or bug fixes within the agreed scope are handled promptly before project sign-off, and post-delivery updates can be arranged anytime.",
    featuredOnHome: false,
  },
  {
    id: "authentic-work",
    category: "Quality & Scope",
    question: "How are client websites and CVs prepared?",
    answer:
      "Every website and CV is built directly around your actual business offerings, background, and goals—focused on clarity, clean presentation, and measurable utility.",
    featuredOnHome: false,
  },
];

export const FEATURED_HOME_FAQS = FAQS_CATALOG.filter((f) => f.featuredOnHome);
