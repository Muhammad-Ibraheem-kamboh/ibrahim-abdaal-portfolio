import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SITE_URL } from "@/lib/site-url";
import { PROFILE } from "@/data/profile";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-noto-nastaleeq",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#11120f" },
    { media: "(prefers-color-scheme: light)", color: "#f5f4ee" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ibrahim Abdaal (Muhammad Ibraheem) — Builder, Mathematician & Software Developer",
    template: "%s | Ibrahim Abdaal (Muhammad Ibraheem)",
  },
  description:
    "Official portfolio of Ibrahim Abdaal (Muhammad Ibraheem) — BS Mathematics student at IBA Karachi, AI & software builder, defensive cybersecurity learner, and Founder of TechForAll.",
  keywords: [
    "Ibrahim Abdaal",
    "Muhammad Ibraheem",
    "Muhammad Ibrahim",
    "Abdaal",
    "Ibraheem Kamboh",
    "Muhammad Ibraheem Abdaal",
    "IBA Karachi",
    "BS Mathematics IBA Karachi",
    "TechForAll",
    "Khabar Android",
    "MindPulse AI",
    "PureVoice Studio",
    "Apex Windows Optimizer",
    "Secure Walkie",
    "Akhuwat College Kasur CMS",
    "Akhuwat College Kasur",
    "AI Software Builder Pakistan",
    "Website Development Pakistan",
    "AI Automation Services Pakistan",
    "Online Tuition Pakistan",
  ],
  authors: [{ name: "Muhammad Ibraheem (Ibrahim Abdaal)", url: PROFILE.githubUrl }],
  creator: "Muhammad Ibraheem (Ibrahim Abdaal)",
  publisher: "Muhammad Ibraheem (Ibrahim Abdaal)",
  verification: {
    google: "82fHyiQt2c9_sBG2VZrLP_y8L8MzyoX8c0WfVArhzE8",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Ibrahim Abdaal (Muhammad Ibraheem) — Builder & Software Developer",
    description:
      "BS Mathematics student at IBA Karachi turning real campus and community bottlenecks into working AI, Android, and systems software. Founder of TechForAll.",
    url: "/",
    siteName: "Ibrahim Abdaal Portfolio",
    locale: "en_PK",
    type: "profile",
    images: [
      {
        url: "/banners/og-1200x630.png",
        width: 1200,
        height: 630,
        alt: "Ibrahim Abdaal (Muhammad Ibraheem) — Builder & Software Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ibrahim Abdaal (Muhammad Ibraheem) — Builder & Developer",
    description:
      "BS Mathematics @ IBA Karachi · TechForAll Founder · AI, Android & Systems Builder",
    images: ["/banners/og-1200x630.png"],
  },
};

const PERSON_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Muhammad Ibraheem",
      alternateName: [
        "Ibrahim Abdaal",
        "Muhammad Ibrahim",
        "Abdaal",
        "Muhammad Ibraheem Kamboh",
        "Ibraheem Abdaal",
      ],
      url: SITE_URL,
      image: `${SITE_URL}/images/portraits/ibraheem-real.jpeg`,
      jobTitle: "BS Mathematics Student & Full-Stack / AI Systems Builder",
      description:
        "BS Mathematics student at IBA Karachi exploring AI, software development, defensive cybersecurity, and mathematics, and Founder of TechForAll.",
      email: `mailto:${PROFILE.email}`,
      homeLocation: {
        "@type": "Place",
        name: "Karachi, Pakistan",
      },
      affiliation: [
        {
          "@type": "EducationalOrganization",
          name: "Institute of Business Administration (IBA), Karachi",
        },
        {
          "@type": "Organization",
          name: "TechForAll",
          url: PROFILE.techForAllUrl,
        },
      ],
      alumniOf: [
        {
          "@type": "EducationalOrganization",
          name: "Akhuwat College Kasur",
        },
        {
          "@type": "EducationalOrganization",
          name: "Dr. A. Q. Khan School System, Islamabad",
        },
      ],
      knowsAbout: [
        "Artificial Intelligence",
        "Software Development",
        "Defensive Cybersecurity",
        "Mathematics",
        "Next.js",
        "TypeScript",
        "Python",
        "Kotlin",
        "Flutter",
      ],
      sameAs: [
        PROFILE.githubUrl,
        PROFILE.linkedinUrl,
        PROFILE.techForAllUrl,
        PROFILE.googleProfileUrl,
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Ibrahim Abdaal (Muhammad Ibraheem) Portfolio",
      alternateName: "Abdaal Portfolio",
      author: { "@id": `${SITE_URL}/#person` },
      inLanguage: "en",
    },
  ],
}).replace(/</g, "\\u003c");

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("abdaal-theme");document.documentElement.setAttribute("data-theme",t==="light"?"light":"dark");}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`scroll-smooth ${inter.variable} ${jetbrainsMono.variable} ${notoNastaliqUrdu.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: PERSON_JSON_LD }}
        />
      </head>
      <body className="bg-bg text-ink min-h-screen selection:bg-accent/25 selection:text-accent antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-cta focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-ctaInk"
        >
          Skip to main content
        </a>
        <div className="relative flex min-h-screen flex-col">
          <Navbar />
          <main id="main-content" className="flex-1 pt-[74px] sm:pt-[82px]">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
