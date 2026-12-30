export interface FaqItem {
  id: string;
  category: "Ordering & Payment" | "Services & Delivery" | "Tuition & Support";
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
      "Send your requirements through the Contact page or message directly on WhatsApp (+92 324 3543784). Before any work starts, we confirm exact scope, price, and delivery time in writing.",
    featuredOnHome: true,
  },
  {
    id: "payment-terms",
    category: "Ordering & Payment",
    question: "How do payments work for new clients?",
    answer:
      "After scope and price are agreed in writing, new clients pay a 50% advance via JazzCash or EasyPaisa, and pay the remaining 50% once the completed work is delivered and checked.",
    featuredOnHome: true,
  },
  {
    id: "outside-karachi",
    category: "Ordering & Payment",
    question: "Do you work with clients outside Karachi?",
    answer:
      "Yes. Everything runs online, so individuals, students, shops, and businesses anywhere in Pakistan (or abroad) can order and communicate smoothly over WhatsApp and email.",
    featuredOnHome: true,
  },
  {
    id: "who-builds",
    category: "Services & Delivery",
    question: "Who actually builds and reviews the work?",
    answer:
      "Muhammad Ibraheem (Abdaal) handles every project directly—a BS Mathematics student at IBA Karachi with real shipped projects across web, Android, Python, and Windows. AI tools assist speed, while every output is reviewed, tested, and finished by hand.",
    featuredOnHome: true,
  },
  {
    id: "tuition-details",
    category: "Tuition & Support",
    question: "How does Online Tuition (Class 1–12) work and what does it cost?",
    answer:
      "Online tuition covers Class 1 to 12 across all core subjects with a focus on clear concepts and regular practice. Your first demo class is free; regular tuition after the demo is PKR 3,000 per month.",
    featuredOnHome: false,
  },
  {
    id: "delivery-timeline",
    category: "Services & Delivery",
    question: "How long does it take to complete a project?",
    answer:
      "Timelines depend on actual features and complexity. Rather than promising fixed generic days upfront, an honest delivery date is shared and agreed with you in writing before starting.",
    featuredOnHome: false,
  },
  {
    id: "website-seo-mobile",
    category: "Services & Delivery",
    question: "Will my website work cleanly on mobile phones and Google search?",
    answer:
      "Yes. Websites are built mobile-first with clean layout, readable typography, WhatsApp lead buttons, and proper technical SEO (titles, descriptions, canonical tags, sitemap, and structured data).",
    featuredOnHome: false,
  },
  {
    id: "ai-honesty",
    category: "Tuition & Support",
    question: "Do you add fake reviews or exaggerated numbers on client websites or CVs?",
    answer:
      "No. Every CV, business site, and portfolio is built strictly on truthful skills, real work, and honest information—no invented statistics, fake testimonials, or misleading claims.",
    featuredOnHome: false,
  },
];

export const FEATURED_HOME_FAQS = FAQS_CATALOG.filter((f) => f.featuredOnHome);
