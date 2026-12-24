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
  isPrivateRepo?: boolean;
  privateRepoNote?: string;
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
    subtitle: "Founder-led social impact initiative expanding compute & technical learning in Pakistan",
    category: "impact",
    categoryLabel: "Social Impact & Operations",
    portfolioCategories: ["social-impact", "web-portals"],
    tier: "impact",
    year: "2026",
    status: "Active · Founder",
    role: "Founder / Youth Programs & Student Logistics Lead",
    featured: true,
    liveUrl: "https://tech-for-all-mauve.vercel.app/",
    isPrivateRepo: true,
    privateRepoNote:
      "Private repository on GitHub — TechForAll source code is kept private by the team, while the live prototype is open to explore.",
    comingSoonNote:
      "Private repository on GitHub — TechForAll source code is kept private by the team, while the live prototype is open above.",
    previewImage: "/images/projects/techforall-live.png",
    secondaryImage: "/images/techforall/logo-light.png",
    techStack: [
      "Program Operations",
      "Student Logistics",
      "Community Compute",
      "Vercel Prototype",
    ],
    techIcons: ["/icons/tech/react-light.svg"],
    summary:
      "Growing up walking 3 to 4 km just to touch a computer in rural Sindh made digital access personal. TechForAll is the social impact initiative I founded, collaborating with Lead Software Architect Anas Mujahid, to organize tuition-free foundational tech learning and practical compute access for underserved students.",
    problem:
      "Talented students across Pakistan's smaller towns like Mehrabpur often possess grit and analytical ability but lack structured mentorship, shared hardware access, and clear learning pathways.",
    architectureSummary:
      "While Anas Mujahid leads the software platform architecture, I founded TechForAll and lead organizational operations, student onboarding logistics, beginner curriculum alignment, and bridging academic communities with hands-on workshops.",
    aiWorkflowNote:
      "Applies structured operational playbooks and community feedback loops to keep student onboarding friction-free and accessible.",
    securityAndHonestyNotes: [
      "Verified live deployment at tech-for-all-mauve.vercel.app showcases Muhammad Ibraheem as Founder (Youth Programs & Student Logistics Lead) alongside Lead Software Architect Anas Mujahid.",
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
      "Founder-led initiative splitting Organizational Leadership & Youth Programs (Ibraheem) and Software Architecture (Anas Mujahid).",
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
    slug: "studybuddy",
    title: "StudyBuddy — Floating Math & AI Screen Tutor",
    shortTitle: "StudyBuddy",
    subtitle: "Floating Android overlay using ML Kit OCR, Firebase AI Logic + App Check, and Cloud Functions",
    category: "android",
    categoryLabel: "Android & AI Overlay",
    portfolioCategories: ["ai-campus", "mobile-offline"],
    tier: "flagship",
    year: "2026",
    status: "Released v1.0.1 APK · Private Repo",
    role: "Creator & Android Security Architect",
    featured: true,
    liveUrl: "https://github.com/Muhammad-Ibraheem-kamboh/studybuddy-download/releases/latest",
    isPrivateRepo: true,
    privateRepoNote:
      "Private repository on GitHub (studybuddy-private) — Android source and Cloud Functions backend are kept private for key & abuse protection; the signed v1.0.1 APK is available to download.",
    comingSoonNote:
      "Private repository on GitHub (studybuddy-private) — use Download APK to get the signed v1.0.1 Android release.",
    releaseTag: "v1.0.1",
    techStack: [
      "Kotlin",
      "Jetpack Compose",
      "ML Kit OCR",
      "Firebase AI Logic",
      "Firebase App Check",
      "Cloud Functions",
    ],
    techIcons: ["/icons/tech/kotlin.svg", "/icons/tech/android.svg"],
    summary:
      "A lightweight 2.8 MB floating Discrete Math and university Math study companion for Android. Uses on-device ML Kit text recognition over a floating overlay window to extract on-screen problems and solve them through Firebase AI Logic secured with Firebase App Check and a hardened Cloud Functions backup proxy.",
    problem:
      "University students working through Discrete Math and calculus exercises constantly break focus copying equations across tabs, while naive AI mobile apps hardcode raw API keys directly inside downloadable APKs.",
    architectureSummary:
      "`StudyBuddyOverlayService` and `ScreenTextExtractor` capture and OCR screen text locally with Google ML Kit, then dispatch verified requests via `GeminiMathAi` (Firebase AI Logic + App Check) with a server-side Cloud Functions `groqProxy` fallback storing secrets in Firebase Secret Manager.",
    aiWorkflowNote:
      "Engineered explicit security gates alongside Jetpack Compose UI: moved Groq backup calls off-device into Cloud Functions (`functions/src/groqProxy.ts`), excluded `.env` keys via `secrets.ignoreList`, and verified release builds with DEX secret scanning.",
    securityAndHonestyNotes: [
      "Private Repository (`studybuddy-private`): Android source code and Cloud Functions backend are maintained in a private GitHub repository; signed release APK (`StudyBuddy-v1.0.1.apk`, SHA-256 verified) is distributed publicly via `studybuddy-download`.",
      "Zero API secrets compiled into APK `BuildConfig` (`GEMINI_API_KEY` and `GROQ_API_KEY` excluded via `secrets.ignoreList`, verified with R8 DEX secret scans).",
      "Cloud Functions proxy enforces Firebase Auth ID token verification (`checkRevoked = true`), App Check validation, strict payload size limits, and per-UID rate limiting (15 req/min, 200 req/day).",
    ],
    systemAnatomy: [
      { node: "Floating Android Overlay + ML Kit OCR", detail: "`ScreenCaptureEngine` & `ScreenTextExtractor` read problems on-device", layer: "input" },
      { node: "Firebase AI Logic + App Check", detail: "Authenticated Gemini reasoning via reCAPTCHA Release App Check", layer: "process" },
      { node: "Cloud Functions Backup Proxy", detail: "Secret Manager key isolation, token checks & 15/min rate limit", layer: "security" },
      { node: "Signed Release APK (v1.0.1 · 2.8 MB)", detail: "R8 minified release verified with clean DEX secret scan", layer: "output" },
    ],
    verifiedHighlights: [
      "Public signed v1.0.1 APK (2.8 MB, SHA-256 verified) hosted cleanly via `studybuddy-download` releases.",
      "Android unit/Robolectric tests, Lint checks, R8 minification, and DEX zero-secret scans documented clean.",
      "Zero client-exposed API keys — Firebase App Check and Secret Manager isolate backend credentials.",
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
    status: "Exhibited at LSM 2025 · Evolved to Live CMS",
    role: "Creator & Technical Exhibitor",
    featured: false,
    liveUrl: "https://cms-akhuwat-college-kasur.vercel.app",
    isPrivateRepo: true,
    privateRepoNote:
      "Private / archived source repository — the 2025 single-file HTML exhibition evolved into the private Akhuwat College Kasur CMS repository, with the live portal open to explore.",
    comingSoonNote:
      "Original 2025 single-file HTML exhibition repository was archived when evolved into the live Akhuwat College Kasur CMS above.",
    previewImage: "/images/projects/ams-live.png",
    techStack: ["HTML5", "Tailwind CSS (CDN)", "Vanilla JavaScript", "Single-File Architecture"],
    techIcons: ["/icons/tech/html5.svg", "/icons/tech/javascript.svg"],
    summary:
      "Built for Akhuwat College Kasur and demonstrated publicly at Lahore Science Mela 2025. Engineered intentionally as a zero-build, single-file HTML/Tailwind/vanilla JavaScript portal so any teacher or lab computer could open and demonstrate it reliably offline—and later evolved into the full-stack Akhuwat College Kasur CMS.",
    problem:
      "College coordinators and students needed an approachable academic overview prototype that worked instantly in school computer labs without heavy Node toolchains or cloud infrastructure.",
    architectureSummary:
      "Self-contained HTML + Tailwind CDN + vanilla JavaScript application organizing student/faculty dashboards, schedule lookups, and academic workflows inside one portable file.",
    aiWorkflowNote:
      "Rapidly prototyped and iterated before the Lahore Science Mela 2025 exhibition, prioritizing immediate browser portability and live walkthrough clarity.",
    securityAndHonestyNotes: [
      "Honest Stack Disclosure: Built as a single-file HTML + Tailwind CDN + vanilla JS application; its earlier standalone GitHub Pages repo was archived after evolving into the live Akhuwat College Kasur CMS.",
      "Screenshot captured directly from the original exhibition prototype.",
    ],
    systemAnatomy: [
      { node: "Single `index.html` Entry", detail: "Zero build step; opens directly on school lab machines", layer: "input" },
      { node: "Vanilla JS State Controller", detail: "Handles view switching, academic records & interactive tables", layer: "process" },
      { node: "Zero-Backend Prototype Scope", detail: "Client-side demonstration dataset safe for public exhibition", layer: "security" },
      { node: "Lahore Science Mela 2025 Demo", detail: "Interactive showcase visited by students and educators", layer: "output" },
    ],
    verifiedHighlights: [
      "Exhibited live to educators and visitors at Lahore Science Mela 2025.",
      "Zero-build single-file HTML/Tailwind/Vanilla JS architecture for offline lab reliability.",
      "Superseded by the live full-stack Akhuwat College Kasur CMS deployment on Vercel.",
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
    slug: "purevoice-studio",
    title: "PureVoice Studio Pro — AI Vocal Isolation & Stem Extractor",
    shortTitle: "PureVoice Studio",
    subtitle: "Python AI vocal stem extraction, YouTube downloader & FFmpeg silence trimmer (Desktop + Colab)",
    category: "ai-cv",
    categoryLabel: "AI Audio & Desktop Utility",
    portfolioCategories: ["ai-campus"],
    tier: "supporting",
    year: "2026",
    status: "Shipped · Desktop & Colab Studio",
    role: "Creator & Systems Builder",
    featured: true,
    repoUrl: "https://github.com/Muhammad-Ibraheem-kamboh/PureVoice-Studio",
    techStack: [
      "Python",
      "Flask",
      "PyTorch / ONNX Runtime",
      "FFmpeg",
      "Gradio / Colab",
    ],
    techIcons: ["/icons/tech/python.svg"],
    summary:
      "High-fidelity AI vocal isolation, YouTube media stem extraction, and smart silence trimming suite built with both a throttled local Python/Flask desktop studio (`desktop_app.py`, `app.py`, `separator_engine.py`) and a free-GPU Google Colab runner saving outputs to Google Drive.",
    problem:
      "Extracting clean acapella vocals from long tracks or lectures on student laptops typically pins all CPU cores, lags the UI, and leaves gigabytes of temporary uncompressed WAV buffers behind.",
    architectureSummary:
      "`separator_engine.py` enforces strict compute throttling (`torch.set_num_threads(2)`, ONNX intra-op limits, `psutil.BELOW_NORMAL_PRIORITY_CLASS`, FFmpeg `-threads 2`), supports `320kbps MP3` or lossless MP4 vocal remuxing, and purges intermediate WAV buffers cleanly upon completion.",
    aiWorkflowNote:
      "Pairs an isolated neural audio-separation engine with strict thread/priority/memory invariants so Windows UI responsiveness stays unaffected during extraction.",
    securityAndHonestyNotes: [
      "Local Flask backend validates upload sizes (`MAX_CONTENT_LENGTH: 500 MB`) and filenames via Werkzeug `secure_filename` while cleaning `temp/` buffers when idle.",
      "Heavy GPU runs use the companion `PureVoice_Cloud.ipynb` Colab notebook while CPU-constrained local runs use hardened `separator_engine.py` thread caps.",
    ],
    systemAnatomy: [
      { node: "YouTube URL or Local Track", detail: "Extracts media metadata via ffprobe / yt-dlp", layer: "input" },
      { node: "Throttled Separation Engine", detail: "PyTorch / ONNX Runtime capped at 2 threads + Below Normal priority", layer: "process" },
      { node: "Zero-Cache Buffer Hygiene", detail: "Purges uncompressed WAV intermediates & runs gc.collect()", layer: "security" },
      { node: "Clean Vocals (MP3 / MP4)", detail: "320kbps vocal MP3 or lossless vocal-remuxed MP4", layer: "output" },
    ],
    verifiedHighlights: [
      "Dual runtime: local Python Flask/Tkinter desktop studio plus Google Colab Gradio notebook.",
      "Strict CPU & RAM safety: thread caps across PyTorch, OpenBLAS, MKL, ONNX Runtime, and FFmpeg.",
      "Zero leftover cache inside `temp/` after extraction plus optional auto-cleanup of source files.",
    ],
  },
  {
    slug: "akhuwat-college-kasur-cms",
    title: "Akhuwat College Kasur CMS — Full-Stack Residential College ERP",
    shortTitle: "Akhuwat College CMS",
    subtitle: "TypeScript, React 19, Vite, Express & Drizzle/PostgreSQL campus operations platform",
    category: "web",
    categoryLabel: "Full-Stack College CMS",
    portfolioCategories: ["web-portals", "ai-campus"],
    tier: "supporting",
    year: "2026",
    status: "Live Production · Vercel",
    role: "Creator & Systems Architect",
    featured: true,
    liveUrl: "https://cms-akhuwat-college-kasur.vercel.app",
    isPrivateRepo: true,
    privateRepoNote:
      "Private repository on GitHub (akhuwat-college-kasur-cms) — source code is kept private to protect institutional workflows, while the live deployment is open to explore.",
    comingSoonNote:
      "Private repository on GitHub (akhuwat-college-kasur-cms) — live production deployment is open above.",
    techStack: [
      "TypeScript",
      "React 19",
      "Tailwind CSS",
      "Express",
      "Drizzle ORM / PostgreSQL",
    ],
    techIcons: ["/icons/tech/typescript.svg", "/icons/tech/react-light.svg", "/icons/tech/tailwindcss.svg"],
    summary:
      "Full-stack evolution of the college management concept engineered for residential administration — uniting student dossiers, examination analytics, faculty workloads, boarding house records, and institutional workflows into one typed React + Express platform.",
    problem:
      "Residential campuses juggle admissions dossiers, exam analytics, faculty scheduling, and hostel house assignments across disconnected spreadsheets.",
    architectureSummary:
      "Built on React 19 + Tailwind CSS v4 frontend with Express, PostgreSQL + Drizzle ORM persistence, Firebase integration, Recharts analytics, Excel export (`xlsx`), and Gemini AI workflows (`@google/genai`).",
    aiWorkflowNote:
      "Iterated from the single-file LSM 2025 HTML prototype into a typed full-stack application verified by `tsc --noEmit` and deployed publicly on Vercel.",
    securityAndHonestyNotes: [
      "Verified live deployment at `cms-akhuwat-college-kasur.vercel.app`; source repository is maintained privately for institutional security.",
      "Distinct from the earlier `academic-management-system` single-file HTML prototype exhibited at Lahore Science Mela 2025.",
    ],
    systemAnatomy: [
      { node: "Student & House Enrollment", detail: "Captures residential dossiers, sections & house assignments", layer: "input" },
      { node: "Express + Drizzle Core", detail: "Typed schema management backed by PostgreSQL & Firebase", layer: "process" },
      { node: "Role & Validation Layer", detail: "Server-side TypeScript routes & structured state checks", layer: "security" },
      { node: "Live Campus Dashboard", detail: "Recharts analytics, XLSX reporting & live Vercel deployment", layer: "output" },
    ],
    verifiedHighlights: [
      "Live web deployment active at `cms-akhuwat-college-kasur.vercel.app`.",
      "Includes Student Information System, exam analytics (Recharts), XLSX exports, and Tailwind CSS v4 UI.",
      "Follows through cleanly from the 2025 Lahore Science Mela HTML prototype to full-stack PostgreSQL architecture.",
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
