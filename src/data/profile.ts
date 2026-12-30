export interface EducationEntry {
  id: string;
  institution: string;
  location: string;
  program: string;
  period: string;
  distinctions: string[];
  coursework?: string[];
  story: string;
}

export interface CapabilityTier {
  id: string;
  tierNumber: string;
  title: string;
  subtitle: string;
  honestNote: string;
  items: Array<{
    name: string;
    context: string;
    icon?: string;
  }>;
}

export interface ExperienceLeadershipEntry {
  id: string;
  title: string;
  organization: string;
  period: string;
  category: "Leadership" | "Programs & Certs" | "Exhibition & Hackathon" | "Community";
  summary: string;
}

export const PROFILE = {
  name: "Muhammad Ibraheem",
  alias: "Abdaal",
  monogram: "MI / ABDAAL",
  title: "Student · Builder · Curious by Nature",
  origin: "Mehrabpur, Naushahro Feroze, Sindh",
  base: "Karachi, Pakistan",
  email: "contact@abdaal.me",
  adminEmail: "alikamboh3543784@gmail.com",
  ibaEmail: "m.ibraheem.36930@khi.iba.edu.pk",
  whatsappNumber: "+92 324 3543784",
  whatsappDigits: "923243543784",
  githubUrl: "https://github.com/Muhammad-Ibraheem-kamboh",
  githubHandle: "Muhammad-Ibraheem-kamboh",
  linkedinUrl: "https://www.linkedin.com/in/muhammad-ibraheem-cs/",
  googleProfileUrl: "https://www.google.com/search?q=Ibraheem+Abdaal",
  techForAllUrl: "https://tech-for-all-mauve.vercel.app/",
  heroTaglines: {
    systems: {
      label: "iba karachi",
      headline: "Structured logic, clean boundaries, and practical execution.",
      detail:
        "Undergraduate student at IBA Karachi grounding software architecture in explicit state models, reliability, and clear problem decomposition.",
    },
    builder: {
      label: "<builder>",
      headline: "Web, mobile & offline-first apps built with precision.",
      detail:
        "Architecting mobile, desktop, and web applications through structured problem decomposition, security auditing, and AI-native engineering.",
    },
  },
  originNarrative: [
    "From rural Mehrabpur, Sindh to Akhuwat College Kasur on a full merit scholarship, and now an undergraduate student at IBA Karachi.",
    "Driven by the belief that knowledge must create opportunity, I founded TechForAll to expand free tech education and shared hardware access for youth across Sindh.",
    "As a builder, I combine structured analytical thinking with modern AI engineering to ship practical software—from offline peer-to-peer utilities to campus apps and client websites.",
  ],
  education: [
    {
      id: "iba-karachi",
      institution: "Institute of Business Administration (IBA), Karachi",
      location: "Karachi, Pakistan",
      program: "Undergraduate Program (BS)",
      period: "1st Semester · Enrolled Aug 2026",
      distinctions: [
        "Active member, IBA Cybersecurity Society (home-lab networking & packet inspection)",
        "Genesis Hackathon participant (IBA Computer Science Society)",
      ],
      coursework: [
        "Analytical Reasoning",
        "Discrete Logic",
        "Proofs & Modeling",
        "C++ Programming",
      ],
      story:
        "Studying at IBA Karachi while building software systems, local-first privacy tools, and participating in defensive security labs.",
    },
    {
      id: "akhuwat-kasur",
      institution: "Akhuwat College Kasur",
      location: "Kasur, Pakistan",
      program: "ICS — Computer Science",
      period: "Completed · Full Merit Scholarship",
      distinctions: [
        "Full Merit Scholarship",
        "Head Boy",
        "President of Sindh Community",
        "Computer & Physics Clubs",
      ],
      story:
        "Built and exhibited the Akhuwat Academic Management System at Lahore Science Mela 2025 while leading residential student governance and technical clubs.",
    },
    {
      id: "aq-khan-islamabad",
      institution: "Dr. A.Q. Khan School System",
      location: "Islamabad, Pakistan",
      program: "Matriculation in Computer Science",
      period: "Completed · Scholarship Recipient",
      distinctions: ["Academic Scholarship Recipient"],
      story:
        "Established core foundations in logic, analytical reasoning, and introductory programming that opened the door to national merit scholarships.",
    },
  ] satisfies EducationEntry[],
  capabilityTiers: [
    {
      id: "core-foundations",
      tierNumber: "01",
      title: "Core Foundations",
      subtitle: "Hand-written fundamentals & structured logic",
      honestNote:
        "Practical fluency across core syntax, control flow, memory concepts, and structured problem solving.",
      items: [
        { name: "Python (Basics)", context: "Scripting, OpenCV/MediaPipe prototypes", icon: "/icons/tech/python.svg" },
        { name: "C & C++ (Basics)", context: "University coursework, pointers & memory basics", icon: "/icons/tech/cplusplus.svg" },
        { name: "HTML5 & CSS3", context: "Semantic layouts, unicode-range typography rules", icon: "/icons/tech/html5.svg" },
        { name: "Analytical Logic", context: "State transitions, proof reasoning & structured models" },
        { name: "Defensive Networking", context: "Home-lab packet inspection, UDP/TCP sockets", icon: "/icons/tech/linux.svg" },
      ],
    },
    {
      id: "ai-assisted-shipping",
      tierNumber: "02",
      title: "AI-Assisted Shipping Stack",
      subtitle: "Problem decomposition, specs, auditing & full-system delivery",
      honestNote:
        "Built by translating domain problems into structured architectural specifications, guiding AI coding workflows, and verifying every module.",
      items: [
        { name: "Kotlin & Jetpack Compose", context: "Khabar Android (Material 3, Room, WorkManager)", icon: "/icons/tech/kotlin.svg" },
        { name: "Flutter & Dart", context: "Secure Walkie LAN P2P MVP (Android & Windows)", icon: "/icons/tech/flutter.svg" },
        { name: "Node.js & PowerShell/WMI", context: "Apex Windows Optimizer loopback bridge", icon: "/icons/tech/nodejs.svg" },
        { name: "MediaPipe, OpenCV & WebRTC", context: "MindPulse AI 6DoF tracking & Three.js HUD", icon: "/icons/tech/threejs-light.svg" },
        { name: "Chrome Manifest V3", context: "Zero-reflow Urdu Nastaleeq typography injector", icon: "/icons/tech/chrome.svg" },
        { name: "Next.js, React & Tailwind", context: "App Router SSR, REST APIs, interactive UI", icon: "/icons/tech/react-light.svg" },
      ],
    },
    {
      id: "quality-security",
      tierNumber: "03",
      title: "Quality & Security Practices",
      subtitle: "Defensive invariants baked into every shipped build",
      honestNote:
        "Inspired by cybersecurity study: isolate trust boundaries, bind locally, verify weights, and keep scope explicit.",
      items: [
        { name: "Loopback Binding (127.0.0.1)", context: "Local utility servers inaccessible from external LAN" },
        { name: "Android Keystore AES-GCM", context: "Hardware-backed API secret protection in Khabar" },
        { name: "SHA-256 Model Integrity", context: "Verifying downloaded ML assets before execution" },
        { name: "Clear MVP Scoping", context: "Distinguishing shipped behavior from planned roadmap" },
        { name: "Verification Before Claims", context: "Automated tests, typechecks, and live captures" },
      ],
    },
  ] satisfies CapabilityTier[],
  leadershipAndPrograms: [
    {
      id: "techforall-role",
      title: "Founder / Youth Programs & Student Logistics Lead",
      organization: "TechForAll",
      period: "Ongoing",
      category: "Leadership",
      summary:
        "Founded a social impact initiative expanding fee-free technical education and shared community compute access across Pakistan alongside Lead Software Architect Anas Mujahid.",
    },
    {
      id: "lahore-science-mela",
      title: "Technical Exhibitor — Akhuwat Academic Management System",
      organization: "Lahore Science Mela 2025",
      period: "2025",
      category: "Exhibition & Hackathon",
      summary:
        "Demonstrated an interactive campus academic portal to visitors, students, and educators at Pakistan's largest public science festival.",
    },
    {
      id: "genesis-hackathon",
      title: "Participant — Genesis Hackathon",
      organization: "IBA Computer Science Society (CSS)",
      period: "2026",
      category: "Exhibition & Hackathon",
      summary:
        "Collaborated under hackathon constraints on rapid problem framing, technical architecture, and live prototype demonstration.",
    },
    {
      id: "iba-cybersecurity",
      title: "Member — Defensive Security & Networking Track",
      organization: "IBA Cybersecurity Society",
      period: "2026 — Present",
      category: "Community",
      summary:
        "Hands-on home-lab Linux networking, packet inspection, threat surface analysis, and local-first software hardening.",
    },
    {
      id: "cisco-digiskills-lums",
      title: "Structured Technical & Leadership Programs",
      organization: "Cisco Networking Academy · DigiSkills · LUMS NOP · MilKar",
      period: "2024 — 2026",
      category: "Programs & Certs",
      summary:
        "Completed foundational Python and C++ tracks (Cisco), Prompt Engineering (DigiSkills), LUMS National Outreach Programme exposure, and logistics volunteering at the MilKar New Year Marathon.",
    },
  ] satisfies ExperienceLeadershipEntry[],
  offTheClock: {
    books: [
      {
        title: "Klara and the Sun",
        author: "Kazuo Ishiguro",
        note: "A quiet lens on artificial observation, devotion, and what makes human care irreplaceable.",
      },
      {
        title: "The Nine Lives of Pakistan",
        author: "Declan Walsh",
        note: "Portraits of resilience, complexity, and lived history across Pakistan.",
      },
      {
        title: "True Love",
        author: "Isaac Asimov",
        note: "Short speculative fiction on algorithmic matching and human agency.",
      },
    ],
    sports: ["Cricket", "Badminton", "Table Tennis", "Snooker"],
  },
} as const;
