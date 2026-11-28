export type ProjectCategory =
  | "android"
  | "ai-cv"
  | "systems"
  | "typography"
  | "web"
  | "networking"
  | "impact";

export type ShowcaseFilterCategory =
  | "ai-campus"
  | "web-portals"
  | "mobile-offline"
  | "social-impact";

export type ProjectTier = "flagship" | "supporting" | "impact";

export interface SystemFlowStep {
  node: string;
  detail: string;
  layer: "input" | "process" | "security" | "output";
}

export interface ProjectItem {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: ProjectCategory;
  categoryLabel: string;
  portfolioCategories: ShowcaseFilterCategory[];
  tier: ProjectTier;
  year: string;
  status: string;
  role: string;
  featured: boolean;
  repoUrl?: string;
  liveUrl?: string;
  comingSoonNote?: string;
  releaseTag?: string;
  previewImage?: string;
  secondaryImage?: string;
  interactivePreview?: "khabar" | "secure-walkie" | "urdu-typography";
  techStack: string[];
  techIcons: string[];
  summary: string;
  problem: string;
  architectureSummary: string;
  aiWorkflowNote: string;
  securityAndHonestyNotes: string[];
  plannedRoadmap?: string[];
  systemAnatomy: SystemFlowStep[];
  verifiedHighlights: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "techforall",
    title: "TechForAll — Tuition-Free Tech Access & Operations",
    shortTitle: "TechForAll",
    subtitle: "Co-founded social impact initiative expanding compute & technical learning in Pakistan",
    category: "impact",
    categoryLabel: "Social Impact & Operations",
    portfolioCategories: ["social-impact", "web-portals"],
    tier: "impact",
    year: "2026",
    status: "Active · Co-Founder & Operations Partner",
    role: "Co-Founder & Operations Partner / Youth Programs & Student Logistics Lead",
    featured: true,
    liveUrl: "https://tech-for-all-mauve.vercel.app/",
    comingSoonNote:
      "TechForAll internal source repository is maintained privately by the team — live prototype is open above.",
    previewImage: "/images/projects/techforall-live.png",
    secondaryImage: "/images/techforall/logo.svg",
    techStack: [
      "Program Operations",
      "Student Logistics",
      "Community Compute",
      "Vercel Prototype",
    ],
    techIcons: ["/icons/tech/react-light.svg"],
    summary:
      "Growing up walking 3 to 4 km just to touch a computer in rural Sindh made digital access personal. TechForAll is the social impact initiative I co-founded alongside Lead Software Architect Anas Mujahid to organize tuition-free foundational tech learning and practical compute access for underserved students.",
    problem:
      "Talented students across Pakistan's smaller towns like Mehrabpur often possess grit and analytical ability but lack structured mentorship, shared hardware access, and clear learning pathways.",
    architectureSummary:
      "While Anas Mujahid leads the software platform architecture, I focus on organizational operations, student onboarding logistics, beginner curriculum alignment, and bridging academic communities with hands-on workshops.",
    aiWorkflowNote:
      "Applies structured operational playbooks and community feedback loops to keep student onboarding friction-free and accessible.",
    securityAndHonestyNotes: [
      "Verified live deployment at tech-for-all-mauve.vercel.app credits Muhammad Ibraheem as Founder & Operations Partner / Youth Programs & Student Logistics Lead alongside Anas Mujahid.",
      "Unpublished internal repository links are intentionally omitted; visual capture comes directly from the live Vercel prototype.",
    ],
    systemAnatomy: [
      { node: "Underserved Student Outreach", detail: "Identifying motivated learners across local communities", layer: "input" },
      { node: "Curriculum & Lab Logistics", detail: "Structuring tuition-free foundations & shared compute hours", layer: "process" },
      { node: "Mentorship & Accountability", detail: "Peer cohorts modeled on Akhuwat & scholarship networks", layer: "security" },
      { node: "Student Technical Autonomy", detail: "Learners building real projects & applying to merit programs", layer: "output" },
    ],
    verifiedHighlights: [
      "Direct extension of lived experience from Mehrabpur to Akhuwat College Kasur and IBA Karachi.",
      "Co-founded collaboration splitting Operations & Youth Programs (Ibraheem) and Software Architecture (Anas Mujahid).",
      "Live web prototype deployed and publicly inspectable on Vercel.",
    ],
  },
  {
    slug: "mindpulse-ai",
    title: "MindPulse AI (Blinkr) — Dual-Runtime Attention & Ergonomics",
    shortTitle: "MindPulse AI",
    subtitle: "Local Python 6DoF computer vision + Three.js & WebRTC browser studio",
    category: "ai-cv",
    categoryLabel: "Computer Vision & WebGL",
    portfolioCategories: ["ai-campus", "web-portals"],
    tier: "flagship",
    year: "2026",
    status: "Released v1.0.0 · Desktop & Web Studio",
    role: "Creator & Systems Builder",
    featured: true,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh/MindPulse-AI",
    liveUrl: "https://muhammad-ibraheem-kamboh.github.io/MindPulse-AI/",
    releaseTag: "v1.0.0",
    previewImage: "/images/projects/mindpulse-preview.png",
    techStack: [
      "Python",
      "OpenCV",
      "MediaPipe Face Mesh",
      "Three.js r128",
      "PeerJS WebRTC",
      "SHA-256",
    ],
    techIcons: ["/icons/tech/python.svg", "/icons/tech/threejs-light.svg", "/icons/tech/javascript.svg"],
    summary:
      "A privacy-preserving attention, fatigue, and ergonomics suite running completely client-side. Pairs a Python desktop vision pipeline (OpenCV + MediaPipe with SHA-256 model integrity checks and HTML audit exports) with a zero-backend Three.js + WebRTC browser studio.",
    problem:
      "Conventional proctoring or focus trackers ship raw webcam feeds to third-party servers, creating privacy exposure and latency while ignoring user eye strain and posture ergonomics.",
    architectureSummary:
      "Computes 6DoF head pose (`solvePnP`), PERCLOS eye-closure fatigue ratios, Mouth Aspect Ratio (MAR) yawn tracking, and iris gaze offsets locally on-device alongside a real-time Three.js r128 HUD.",
    aiWorkflowNote:
      "Combined mathematical geometry intuition (Euler angles from 3D facial landmarks via `solvePnP`) with AI-assisted Three.js/WebRTC implementation and explicit SHA-256 verification on MediaPipe `.task` assets.",
    securityAndHonestyNotes: [
      "100% client-side biometric inference — webcam frames never touch an application server.",
      "Desktop runner verifies downloaded MediaPipe model checksums via SHA-256 before loading.",
      "Exports self-contained HTML session audit reports locally.",
    ],
    systemAnatomy: [
      { node: "Webcam Frame Capture", detail: "Local MediaPipe Face Mesh 468-landmark extraction", layer: "input" },
      { node: "6DoF solvePnP + PERCLOS/MAR", detail: "Computes Pitch/Yaw/Roll, blink rate, EAR, and posture drift", layer: "process" },
      { node: "SHA-256 Asset Integrity Gate", detail: "Validates model file hash locally; zero frame upload", layer: "security" },
      { node: "Three.js HUD & WebRTC P2P", detail: "Live 3D head wireframe, Pomodoro sprint, and HTML audit export", layer: "output" },
    ],
    verifiedHighlights: [
      "Dual deployment: Python desktop CV utility + live GitHub Pages Web Studio.",
      "100% client-side 6DoF facial landmark inference with zero frame uploads.",
      "SHA-256 verified MediaPipe assets and packaged v1.0.0 release.",
    ],
  },
  {
    slug: "khabar",
    title: "Khabar — Campus Mail Triage & Multilingual Summarizer",
    shortTitle: "Khabar",
    subtitle: "Local-first Android intelligence for academic announcements with AES-GCM security",
    category: "android",
    categoryLabel: "Android & Privacy",
    portfolioCategories: ["ai-campus", "mobile-offline"],
    tier: "flagship",
    year: "2026",
    status: "Shipped Architecture · Android (Kotlin 2.0.21)",
    role: "Creator & AI-Assisted Systems Architect",
    featured: true,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh/khabar",
    interactivePreview: "khabar",
    techStack: [
      "Kotlin 2.0.21",
      "Jetpack Compose",
      "Room + KSP",
      "ML Kit OCR",
      "Keystore AES-GCM",
      "ToneSynth PCM",
    ],
    techIcons: ["/icons/tech/kotlin.svg", "/icons/tech/android.svg"],
    summary:
      "Designed for university students buried under noisy campus announcements. Khabar separates urgent academic deadlines from general noise using a deterministic rules engine, ML Kit OCR for image circulars, Keystore-encrypted optional AI keys, and synthesized 44.1 kHz PCM alert tones — with offline template summaries in English, Roman Urdu, and Urdu.",
    problem:
      "University inboxes mix high-stakes exam room shifts and fee deadlines with dozens of society posters (often embedded inside screenshots or flyers). Missing a single schedule change hurts academic standing.",
    architectureSummary:
      "Built cleanly across UI (`TodayScreen`, `MailsScreen`, `MailDetailScreen`), domain rules (`RulesEngine`, `CategoryDetector`, `EntityExtractor`), encrypted secret management (`KeystoreSecretManager`), Room persistence, and `ToneSynth.kt` generating category-distinct 44.1 kHz 16-bit PCM acoustic alerts.",
    aiWorkflowNote:
      "Decomposed the Android architecture into clean layers (`sources -> rules -> ai/offline fallback -> Room -> Compose UI`), using AI-assisted coding to write idiomatic Jetpack Compose and Room DAOs while auditing Keystore AES-GCM storage.",
    securityAndHonestyNotes: [
      "API credentials are sealed using Android Keystore AES-GCM (`KeystoreSecretManager.kt`) rather than plain SharedPreferences.",
      "Includes `OfflineSummarizer.kt` deterministic fallback when no OpenAI-compatible API key is configured.",
      "Repository contains source code without screenshots; the interactive device preview is anchored to `Color.kt` (`#F2F2F7`, `#007AFF`, `#1C1C1E`), `MailCategory.kt`, and Compose screen architecture.",
    ],
    systemAnatomy: [
      { node: "Gmail / Outlook / Notification Listener", detail: "Ingests raw campus notices & flyer OCR text via ML Kit", layer: "input" },
      { node: "RulesEngine & CategoryDetector", detail: "Classifies 10 academic categories (`CLASS_CHANGE`, `EXAM`, `DEADLINE`, etc.)", layer: "process" },
      { node: "Keystore AES-GCM + Summarizer", detail: "English / Roman Urdu / Urdu summary with offline template fallback", layer: "security" },
      { node: "Room DB + ToneSynth PCM", detail: "Persists reminders & synthesizes 44.1 kHz category audio alerts", layer: "output" },
    ],
    verifiedHighlights: [
      "10 distinct `MailCategory` channels with synthesized 44.1 kHz PCM audio tones (`ToneSynth.kt`).",
      "Zero cloud lock-in: Room local storage, Keystore AES-GCM, and deterministic `OfflineSummarizer.kt` fallback.",
      "Multi-language summary preference across English, Roman Urdu, and Urdu.",
    ],
  },
  {
    slug: "apex-windows-optimizer",
    title: "Apex Windows Optimizer Pro — Loopback Diagnostics",
    shortTitle: "Apex Optimizer",
    subtitle: "Zero-dependency Node.js local bridge + PowerShell WMI/CIM system console",
    category: "systems",
    categoryLabel: "Windows & Systems",
    portfolioCategories: ["mobile-offline"],
    tier: "flagship",
    year: "2026",
    status: "Released v1.0.0 · Windows Diagnostics",
    role: "Creator & Security-Minded Systems Builder",
    featured: true,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh/Apex-Windows-Optimizer",
    releaseTag: "v1.0.0",
    previewImage: "/images/projects/apex-preview.png",
    secondaryImage: "/images/projects/apex-secondary.png",
    techStack: [
      "Node.js (Zero deps)",
      "127.0.0.1:48888",
      "PowerShell",
      "WMI / CIM",
      "EN / Urdu UI",
    ],
    techIcons: ["/icons/tech/nodejs.svg", "/icons/tech/windows.svg", "/icons/tech/javascript.svg"],
    summary:
      "A clean, transparent Windows telemetry and maintenance console built with zero external npm dependencies. A tiny Node.js server bound strictly to `127.0.0.1:48888` invokes inspectable PowerShell WMI/CIM scripts (`engine.ps1`) and presents CPU, memory, storage, and power diagnostics inside a crisp bilingual UI.",
    problem:
      "Many free Windows 'optimizers' ship opaque binaries, bundle adware, bind local servers to `0.0.0.0`, or execute risky registry hacks without showing the user what runs.",
    architectureSummary:
      "Strictly separates presentation from native Windows telemetry: a browser client talks only to `127.0.0.1:48888` over Node's built-in `http` module, spawning controlled `engine.ps1` WMI/CIM commands.",
    aiWorkflowNote:
      "Designed clean PowerShell CIM queries and a zero-dependency Node HTTP bridge, manually verifying strict `127.0.0.1` loopback binding so diagnostics never expose over local Wi-Fi.",
    securityAndHonestyNotes: [
      "Bound explicitly to `127.0.0.1:48888` (loopback only, never wildcard `0.0.0.0`).",
      "Zero third-party npm supply-chain surface — relies exclusively on Node built-ins (`http`, `fs`, `child_process`).",
      "Transparent PowerShell scripts (`engine.ps1`) inspectable before execution.",
    ],
    systemAnatomy: [
      { node: "Local Light Dashboard (EN/UR)", detail: "Polls telemetry & triggers maintenance controls in browser", layer: "input" },
      { node: "Node.js HTTP Server", detail: "Zero npm deps; built-in `http`, `fs`, `child_process`", layer: "process" },
      { node: "127.0.0.1:48888 Binding", detail: "Loopback-only interface prevents remote network exposure", layer: "security" },
      { node: "PowerShell WMI/CIM (engine.ps1)", detail: "Reads CPU clock/cache, physical RAM, NTFS volume & power status", layer: "output" },
    ],
    verifiedHighlights: [
      "Zero external npm dependencies for minimal attack surface and instant portability.",
      "Strictly bound to 127.0.0.1:48888 loopback with inspectable PowerShell scripts.",
      "Built-in Urdu / English UI switcher and packaged v1.0.0 GitHub release.",
    ],
  },
  {
    slug: "clean-urdu-nastaleeq",
    title: "Clean Urdu & English Typography — Chrome MV3",
    shortTitle: "Urdu Typography",
    subtitle: "Manifest V3 extension isolating Nastaleeq script via unicode-range without breaking icons",
    category: "typography",
    categoryLabel: "Browser Extension & Typography",
    portfolioCategories: ["web-portals"],
    tier: "flagship",
    year: "2026",
    status: "Released v1.0.0 · Chrome MV3 Extension",
    role: "Creator & Browser Typography Builder",
    featured: true,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh/clean-urdu-nastaleeq-extension",
    releaseTag: "v1.0.0",
    previewImage: "/images/projects/urdu-typography-preview.png",
    interactivePreview: "urdu-typography",
    techStack: [
      "Chrome Manifest V3",
      "CSS @font-face",
      "unicode-range",
      "Nastaleeq Script",
      "JavaScript",
    ],
    techIcons: ["/icons/tech/chrome.svg", "/icons/tech/html5.svg", "/icons/tech/javascript.svg"],
    summary:
      "Solves an everyday visual bug for South Asian web readers: messy fallback Naskh Urdu fonts on news sites and social feeds, without hijacking English text, syntax blocks, or Material/FontAwesome icon glyphs.",
    problem:
      "Naive font extensions apply `font-family: Nastaleeq !important` globally (`*`), corrupting Latin UI copy, `<pre>/<code>` snippets, and icon fonts into broken squares.",
    architectureSummary:
      "Injects scoped `@font-face` rules restricted strictly to Arabic/Urdu Unicode ranges (`U+0600-06FF`, `U+0750-077F`, `U+FB50-FDFF`, `U+FE70-FEFF`) while preserving code blocks and icon families.",
    aiWorkflowNote:
      "Formulated exact Unicode codepoint constraints and CSS specificity exclusions, then iterated across bilingual news sites and developer docs to ensure zero layout shift.",
    securityAndHonestyNotes: [
      "Runs purely via Manifest V3 CSS/storage rules with zero external network tracking or telemetry.",
      "Preserves `<code>`, `<pre>`, and icon glyph families automatically.",
      "Includes a live interactive Nastaleeq toggle specimen on its case study page.",
    ],
    systemAnatomy: [
      { node: "Active Browser Tabs", detail: "Mixed Urdu, English, code & icon DOM nodes", layer: "input" },
      { node: "unicode-range @font-face", detail: "Targets U+0600–06FF & Urdu presentation forms exclusively", layer: "process" },
      { node: "Code & Icon Isolation", detail: "Skips `<code>`, `<pre>`, `<kbd>`, and icon font selectors", layer: "security" },
      { node: "Crisp Bilingual Rendering", detail: "Nastaleeq Urdu paired with Lexend / Merriweather / Inter", layer: "output" },
    ],
    verifiedHighlights: [
      "Zero broken icon fonts or mangled syntax blocks on developer sites.",
      "Instant popup preset switching across active browser tabs.",
      "Published v1.0.0 Chrome Manifest V3 (v2.2) release with zero telemetry.",
    ],
  },
  {
    slug: "academic-management-system",
    title: "Academic Management System — Akhuwat College Kasur",
    shortTitle: "Akhuwat AMS",
    subtitle: "Exhibited at Lahore Science Mela 2025 · Single-file HTML, Tailwind CDN & Vanilla JS",
    category: "web",
    categoryLabel: "Web Portal & Exhibition",
    portfolioCategories: ["web-portals"],
    tier: "supporting",
    year: "2025",
    status: "Live Demo · Exhibited at LSM 2025",
    role: "Creator & Technical Exhibitor",
    featured: false,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh/academic-management-system",
    liveUrl: "https://muhammad-ibraheem-kamboh.github.io/academic-management-system/",
    previewImage: "/images/projects/ams-live.png",
    techStack: ["HTML5", "Tailwind CSS (CDN)", "Vanilla JavaScript", "Single-File Architecture"],
    techIcons: ["/icons/tech/html5.svg", "/icons/tech/javascript.svg"],
    summary:
      "Built for Akhuwat College Kasur and demonstrated publicly at Lahore Science Mela 2025. Engineered intentionally as a zero-build, single-file HTML/Tailwind/vanilla JavaScript portal so any teacher or lab computer could open and demonstrate it reliably offline or on GitHub Pages.",
    problem:
      "College coordinators and students needed an approachable academic overview prototype that worked instantly in school computer labs without heavy Node toolchains or cloud infrastructure.",
    architectureSummary:
      "Self-contained HTML + Tailwind CDN + vanilla JavaScript application organizing student/faculty dashboards, schedule lookups, and academic workflows inside one portable file.",
    aiWorkflowNote:
      "Rapidly prototyped and iterated before the Lahore Science Mela 2025 exhibition, prioritizing immediate browser portability and live walkthrough clarity.",
    securityAndHonestyNotes: [
      "Honest Stack Disclosure: Built as a single-file HTML + Tailwind CDN + vanilla JS application, linking strictly to the verified repository and live GitHub Pages deployment.",
      "Screenshot captured directly from the live GitHub Pages deployment.",
    ],
    systemAnatomy: [
      { node: "Single `index.html` Entry", detail: "Zero build step; opens directly on school lab machines or GitHub Pages", layer: "input" },
      { node: "Vanilla JS State Controller", detail: "Handles view switching, academic records & interactive tables", layer: "process" },
      { node: "Zero-Backend Prototype Scope", detail: "Client-side demonstration dataset safe for public exhibition", layer: "security" },
      { node: "Lahore Science Mela 2025 Demo", detail: "Interactive showcase visited by students and educators", layer: "output" },
    ],
    verifiedHighlights: [
      "Exhibited live to educators and visitors at Lahore Science Mela 2025.",
      "Zero-build single-file HTML/Tailwind/Vanilla JS architecture for offline lab reliability.",
      "Deployed publicly on GitHub Pages alongside verified open-source code.",
    ],
  },
  {
    slug: "secure-walkie",
    title: "Secure Walkie (MVP) — Offline LAN P2P Text & File Sharing",
    shortTitle: "Secure Walkie MVP",
    subtitle: "Flutter/Dart local-network messaging & file transfer via UDP 45456 + TCP 45455 (v1.0.0)",
    category: "networking",
    categoryLabel: "LAN Networking (MVP)",
    portfolioCategories: ["mobile-offline"],
    tier: "supporting",
    year: "2026",
    status: "Shipped v1.0.0 MVP · Android & Windows",
    role: "Creator & Networking Explorer",
    featured: false,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh/secure_walkie",
    releaseTag: "v1.0.0",
    interactivePreview: "secure-walkie",
    techStack: [
      "Flutter",
      "Dart",
      "UDP Broadcast (45456)",
      "TCP Sockets (45455)",
      "Provider",
    ],
    techIcons: ["/icons/tech/flutter.svg", "/icons/tech/dart.svg", "/icons/tech/android.svg"],
    summary:
      "An offline-first LAN peer-to-peer communication MVP enabling Android and Windows devices on the same Wi-Fi/hotspot to discover each other and exchange text messages and files without internet access.",
    problem:
      "Dormitories, rural study groups, and campus labs frequently lose internet connectivity while sharing the same local router or mobile hotspot.",
    architectureSummary:
      "`network_service.dart` broadcasts peer presence over UDP port `45456` and establishes direct TCP socket connections on port `45455` transmitting structured plain-JSON payloads for chat messages and Base64-encoded file transfers.",
    aiWorkflowNote:
      "Used Flutter cross-platform scaffolding (`provider`, `shared_preferences`, `file_picker`) to validate raw UDP/TCP socket behavior between Android and Windows before layering audio or cryptographic protocols.",
    securityAndHonestyNotes: [
      "STRICT HONESTY DISCLOSURE: Verified `v1.0.0` source code implements UDP `45456` discovery + plain-JSON TCP `45455` text & Base64 file transfer ONLY. It contains NO live audio/voice streaming and NO end-to-end encryption yet.",
      "Do not deploy on untrusted public networks until transport encryption is implemented; currently intended strictly as a trusted-LAN P2P MVP.",
    ],
    plannedRoadmap: [
      "Add X25519 key exchange + ChaCha20-Poly1305 / AES-GCM payload encryption over TCP",
      "Stream chunked binary file transfers instead of Base64 JSON encoding",
      "Implement push-to-talk Opus/PCM UDP audio frames",
    ],
    systemAnatomy: [
      { node: "Local Wi-Fi / Hotspot LAN", detail: "Zero internet or central relay server required", layer: "input" },
      { node: "UDP Broadcast Discovery (Port 45456)", detail: "Peers announce device name & local IPv4 address", layer: "process" },
      { node: "Plain-JSON TCP Sockets (Port 45455)", detail: "Transfers UTF-8 text & Base64 files (E2EE is Planned Roadmap)", layer: "security" },
      { node: "Android APK & Windows Client", detail: "Cross-platform local chat list & file opening", layer: "output" },
    ],
    verifiedHighlights: [
      "Cross-platform v1.0.0 builds shipped for both Android APK and Windows desktop.",
      "Automatic LAN peer discovery over UDP port 45456 with zero manual IP typing.",
      "Planned Roadmap transparently separates live voice & E2EE from current MVP scope.",
    ],
  },
  {
    slug: "abdaal-os",
    title: "Abdaal OS — Personal AI Agent Workflow",
    shortTitle: "Abdaal OS",
    subtitle: "Modular, low-RAM personal multi-agent workflow exploring research & human-approved builds",
    category: "ai-cv",
    categoryLabel: "AI & Automation (In Dev)",
    portfolioCategories: ["ai-campus"],
    tier: "supporting",
    year: "2026",
    status: "In Development · AI & Automation",
    role: "Creator & Workflow Designer",
    featured: false,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh",
    techStack: ["AI Agents", "Automation", "Google AI Studio", "System Design"],
    techIcons: ["/icons/tech/python.svg"],
    summary:
      "Ongoing exploration into lightweight, modular AI agent workflows tailored for low-RAM student laptops—turning coursework, system debugging, and project management into structured, human-approved pipelines.",
    problem:
      "Managing research, coursework, and multiple software projects manually creates friction across resource-constrained hardware.",
    architectureSummary:
      "Structures tasks into spec-first planning, implementation isolation, and verification gates driven by cloud LLM APIs with explicit user sign-off.",
    aiWorkflowNote:
      "Combines multi-step task decomposition with strict verification-before-completion rules to prevent silent hallucinations.",
    securityAndHonestyNotes: [
      "Active in-development workflow environment rather than a standalone packaged public release.",
      "Links to main GitHub profile where shipped modular utilities live.",
    ],
    systemAnatomy: [
      { node: "Task & Research Goal", detail: "Captures engineering or academic specs cleanly", layer: "input" },
      { node: "Modular Agent Pipeline", detail: "Separates investigation, editing, and verification roles", layer: "process" },
      { node: "Human-in-the-Loop Gate", detail: "Requires explicit verification & approval on high-impact steps", layer: "security" },
      { node: "Verified Output & Docs", detail: "Produces tested code and readable engineering logs", layer: "output" },
    ],
    verifiedHighlights: [
      "Modular multi-agent architecture designed for low-RAM personal machines.",
      "Explores Google AI Studio, structured specs, and human-in-the-loop approvals.",
      "Built around practical academic and software-building tasks rather than toy demos.",
    ],
  },
  {
    slug: "daily-expense-tracker",
    title: "Daily Expense Tracker — Hostel Mess & Personal Ledger",
    shortTitle: "Expense Tracker",
    subtitle: "Single-file, offline-first dark-mode mobile web app for hostel shared mess & personal budgets",
    category: "web",
    categoryLabel: "Offline Web Utility",
    portfolioCategories: ["mobile-offline"],
    tier: "supporting",
    year: "2026",
    status: "Shipped · Offline-First Utility",
    role: "Creator & Builder",
    featured: false,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh",
    techStack: ["HTML5", "JavaScript", "LocalStorage", "CSV Export"],
    techIcons: ["/icons/tech/html5.svg", "/icons/tech/javascript.svg"],
    summary:
      "A single-file, offline-first mobile web utility helping hostel students separate Shared Mess Pool balances from personal daily spending—complete with day calculations, category breakdowns, CSV export, and optional PIN lock.",
    problem:
      "Hostel students sharing a mess pool struggle to track shared deposits separately from personal daily spending without reliable internet.",
    architectureSummary:
      "Zero-dependency HTML5 and JavaScript storage engine running strictly inside LocalStorage with instant client-side CSV export and optional local PIN gating.",
    aiWorkflowNote:
      "Optimized for zero-latency mobile browser bookmarking without external servers or tracking scripts.",
    securityAndHonestyNotes: [
      "Runs 100% locally in browser LocalStorage with zero backend telemetry.",
      "Standalone utility built for personal & hostel workflows.",
    ],
    systemAnatomy: [
      { node: "Daily Expense Entry", detail: "Captures shared mess pool vs personal spending", layer: "input" },
      { node: "LocalStorage Engine", detail: "Tracks daily totals and editable category balances", layer: "process" },
      { node: "Optional Local PIN Gate", detail: "Lightweight privacy lock on shared student devices", layer: "security" },
      { node: "Analytics & CSV Backup", detail: "Instant daily breakdowns and portable CSV export", layer: "output" },
    ],
    verifiedHighlights: [
      "Zero external backend required — runs instantaneously as a standalone HTML/JS utility.",
      "Supports full edit/delete history, category breakdowns, and one-tap CSV export.",
      "Separates Shared Mess Pool deposits from personal spending automatically.",
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectItem;
  next: ProjectItem;
} {
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const safeIndex = index === -1 ? 0 : index;
  const prev = PROJECTS[(safeIndex - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(safeIndex + 1) % PROJECTS.length];
  return { prev, next };
}
