# Ibrahim Abdaal (Muhammad Ibraheem) — Portfolio

Official engineering & builder portfolio of **Muhammad Ibraheem (Ibrahim Abdaal)** — BS Mathematics student at **IBA Karachi**, AI-native systems builder, and Founder & Operations LEAD of **TechForAll**.

## Highlights

- **Bespoke Dual Theme System**: Precision Dark Mode (`#11120f` charcoal + `#c8f169` electric lime) paired with a Daylight Architectural Light Mode (`#f5f4ee` alabaster + `#3f6212` botanical lime) with zero-FOUC persistence.
- **Interactive 3D Hero Sphere**: Custom Canvas 3D Fibonacci Lattice Particle Sphere reacting smoothly to mouse tilt and theme switches.
- **SEO & Structured Data**: Canonical route metadata, dynamic `sitemap.xml` / `robots.txt`, OpenGraph cards, and Schema.org `Person` & `WebSite` JSON-LD markup.
- **Hardened API Layer**:
  - `POST /api/v1/contact`: Streaming 16 KB body limit before buffering, strict Zod v4 schema validation + CRLF control-char defense, per-IP bounded sliding-window rate limiter, client-scoped TTL `Idempotency-Key` cache, off-screen honeypot trap, and RFC 9457 `application/problem+json` error responses.
  - `GET /api/v1/projects`: Filterable, searchable, paginated case study catalog.
  - `GET /api/v1/health`: Non-sensitive service status endpoint.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4 (`@theme inline`) + custom motion & CSS variables
- **Validation & Security**: Zod v4, CSP, HSTS, `X-Frame-Options: DENY`, `Permissions-Policy`, `Referrer-Policy`

## Featured Builds

1. **TechForAll** — Tuition-free digital skills, mentorship, and shared community compute across Sindh.
2. **PureVoice Studio Pro** — Python/Flask & Colab AI vocal stem isolation, YouTube extractor & FFmpeg silence trimmer.
3. **MindPulse AI (Blinkr)** — Privacy-first on-device 6DoF head pose & eye-strain telemetry studio.
4. **Khabar** — Android (Kotlin / Jetpack Compose) campus announcement triage with ML Kit OCR & AES-GCM keystore security.
5. **StudyBuddy** — Floating Android math & AI study tutor using ML Kit OCR, Firebase AI Logic + App Check, and Cloud Functions (`v1.0.1` APK + private source repo).
6. **Apex Windows Optimizer Pro** — Loopback Node.js + PowerShell WMI/CIM Windows diagnostics & RAM tuner.
7. **Clean Urdu & English Typography** — Chrome MV3 zero-reflow Nastaleeq web typography extension.
8. **Akhuwat College Kasur CMS** — Full-stack TypeScript, React 19, Express & Drizzle/PostgreSQL campus ERP (live deployment + private source repo).
9. **Secure Walkie MVP** — Flutter offline LAN peer-to-peer chat & file sharing (UDP 45456 + TCP 45455).
10. **Akhuwat Academic Management System** — Zero-backend institutional portal exhibited at Lahore Science Mela 2025.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Verification Scripts

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Deploy on Vercel (`https://abdaal.me`)

1. Import this repository in [Vercel](https://vercel.com) and connect your custom domain (`https://abdaal.me`).
2. Configure environment variables:
   - `NEXT_PUBLIC_SITE_URL=https://abdaal.me`
   - `RESEND_API_KEY=<your-resend-secret>`
   - `CONTACT_TO_EMAIL=alikamboh3543784@gmail.com`
   - `CONTACT_FROM_EMAIL=Portfolio <contact@abdaal.me>`
   - `APPWRITE_API_KEY` (server-only; saves client leads and powers private `/admin`. Without it, email delivery still works and Appwrite saving reports `not_configured`.)
3. Verify your sending domain in Resend (`SPF` + `DKIM` TXT records in DNS) so submissions deliver directly to Gmail without fake local fallback.

## License

MIT — see [LICENSE](./LICENSE).
