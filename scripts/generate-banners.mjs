import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const TMP_DIR = path.join(ROOT, ".tmp-banners");
const OUT_DIR = path.join(ROOT, "public", "banners");

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

function toDataUri(relPath, mime = "image/png") {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

const builderUri = toDataUri("public/images/portraits/hero-builder.png");
const mathDarkUri = toDataUri("public/images/portraits/hero-math-dark.png");
const mathLightUri = toDataUri("public/images/portraits/hero-math-light.png");

function renderBanner(name, width, height, html) {
  const htmlPath = path.join(TMP_DIR, `${name}.html`);
  const outPath = path.join(OUT_DIR, `${name}.png`);
  fs.writeFileSync(htmlPath, html, "utf8");
  const profileDir = path.join(process.env.TEMP || TMP_DIR, `chrome-banner-${name}`);
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      `--user-data-dir=${profileDir}`,
      `--window-size=${width},${height}`,
      "--force-device-scale-factor=1",
      "--hide-scrollbars",
      `--screenshot=${outPath}`,
      `file:///${htmlPath.replace(/\\/g, "/")}`,
    ],
    { stdio: "inherit" }
  );
  console.log(`Generated ${outPath}`);
}

const sharedFonts = `
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      overflow: hidden;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .mono { font-family: 'Cascadia Code', 'Consolas', monospace; }
    .serif { font-family: 'Georgia', 'Times New Roman', serif; font-style: italic; }
  </style>
`;

// 1. OG Image 1200x630 — Editorial Light + Sapphire Split
renderBanner(
  "og-1200x630",
  1200,
  630,
  `<!doctype html><html><head><meta charset="utf-8">${sharedFonts}</head>
  <body style="width:1200px;height:630px;background:#FAFAFA;color:#18181B;position:relative;display:flex;align-items:stretch;">
    <!-- Subtle architectural grid -->
    <svg width="1200" height="630" style="position:absolute;inset:0;opacity:0.45;" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#E4E4E7" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      <circle cx="910" cy="315" r="245" fill="none" stroke="#0052FF" stroke-opacity="0.16" stroke-width="1.5"/>
      <circle cx="910" cy="315" r="185" fill="none" stroke="#18181B" stroke-opacity="0.09" stroke-width="1"/>
      <line x1="910" y1="0" x2="910" y2="630" stroke="#0052FF" stroke-opacity="0.22" stroke-dasharray="6 6"/>
    </svg>

    <!-- Left editorial column (safe zone) -->
    <div style="position:relative;z-index:2;width:710px;padding:64px 56px 64px 72px;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:12px;">
        <span style="display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:#FFFFFF;border:1px solid #E4E4E7;font-size:13px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#18181B;">
          <span style="width:8px;height:8px;border-radius:999px;background:#0052FF;display:inline-block;"></span>
          MI / Abdaal · Karachi
        </span>
        <span class="mono" style="font-size:13px;color:#52525B;">IBA BS Mathematics · TechForAll</span>
      </div>

      <div>
        <div class="mono" style="font-size:15px;color:#0052FF;font-weight:600;margin-bottom:14px;letter-spacing:0.04em;">
          mathematician  ↔  &lt;builder&gt;
        </div>
        <h1 style="font-size:64px;line-height:1.02;letter-spacing:-0.03em;font-weight:700;color:#18181B;">
          Muhammad<br/>Ibrahim
        </h1>
        <p style="margin-top:20px;font-size:22px;line-height:1.45;color:#3F3F46;max-width:560px;">
          First-principles math student building <span class="serif" style="color:#0052FF;font-weight:600;">verifiable</span> Android, CV, Windows, and browser systems via AI-native engineering.
        </p>
      </div>

      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        <span class="mono" style="font-size:13px;padding:7px 12px;border-radius:8px;background:#FFFFFF;border:1px solid #E4E4E7;color:#18181B;">Khabar (Kotlin)</span>
        <span class="mono" style="font-size:13px;padding:7px 12px;border-radius:8px;background:#FFFFFF;border:1px solid #E4E4E7;color:#18181B;">MindPulse AI</span>
        <span class="mono" style="font-size:13px;padding:7px 12px;border-radius:8px;background:#FFFFFF;border:1px solid #E4E4E7;color:#18181B;">Apex Optimizer</span>
        <span class="mono" style="font-size:13px;padding:7px 12px;border-radius:8px;background:#0052FF;color:#FFFFFF;font-weight:600;">m.ibraheem.36930@khi.iba.edu.pk</span>
      </div>
    </div>

    <!-- Right Split Dual-Identity Portrait Stage -->
    <div style="position:relative;z-index:2;flex:1;display:flex;align-items:flex-end;justify-content:center;padding-right:36px;">
      <div style="position:relative;width:440px;height:520px;">
        <img src="${mathLightUri}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom;clip-path:inset(0 50% 0 0);" />
        <img src="${builderUri}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom;clip-path:inset(0 0 0 50%);" />
        <div style="position:absolute;left:50%;top:36px;bottom:28px;width:2px;background:#0052FF;opacity:0.75;"></div>
      </div>
    </div>
  </body></html>`
);

// 2. GitHub Banner 1280x320 — Obsidian Lab Aesthetic
renderBanner(
  "github-1280x320",
  1280,
  320,
  `<!doctype html><html><head><meta charset="utf-8">${sharedFonts}</head>
  <body style="width:1280px;height:320px;background:#080C14;color:#F8FAFC;position:relative;display:flex;align-items:center;justify-content:space-between;padding:0 64px;">
    <svg width="1280" height="320" style="position:absolute;inset:0;" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="gd" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E293B" stroke-width="1"/>
        </pattern>
        <radialGradient id="glow" cx="78%" cy="45%" r="48%">
          <stop offset="0%" stop-color="#0052FF" stop-opacity="0.28"/>
          <stop offset="60%" stop-color="#38BDF8" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="#080C14" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="320" fill="url(#gd)"/>
      <rect width="1280" height="320" fill="url(#glow)"/>
    </svg>

    <div style="position:relative;z-index:2;max-width:740px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
        <span class="mono" style="font-size:13px;padding:5px 12px;border-radius:999px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);color:#38BDF8;">
          mathematician ↔ &lt;builder&gt;
        </span>
        <span class="mono" style="font-size:13px;color:#94A3B8;">Karachi · IBA BS Mathematics · TechForAll</span>
      </div>
      <h1 style="font-size:48px;font-weight:700;letter-spacing:-0.03em;line-height:1.08;">
        Muhammad Ibrahim <span class="serif" style="color:#38BDF8;font-weight:400;">(Abdaal)</span>
      </h1>
      <p style="margin-top:12px;font-size:18px;color:#CBD5E1;line-height:1.45;">
        Shipping local-first Android, 6DoF Computer Vision, Windows loopback tools &amp; offline LAN software via AI-assisted engineering.
      </p>
      <div style="margin-top:18px;display:flex;gap:10px;align-items:center;">
        <span class="mono" style="font-size:12px;padding:5px 10px;border-radius:6px;background:#111622;border:1px solid #1E293B;color:#E2E8F0;">Khabar</span>
        <span class="mono" style="font-size:12px;padding:5px 10px;border-radius:6px;background:#111622;border:1px solid #1E293B;color:#E2E8F0;">MindPulse AI</span>
        <span class="mono" style="font-size:12px;padding:5px 10px;border-radius:6px;background:#111622;border:1px solid #1E293B;color:#E2E8F0;">Apex Optimizer</span>
        <span class="mono" style="font-size:12px;padding:5px 10px;border-radius:6px;background:#111622;border:1px solid #1E293B;color:#E2E8F0;">Urdu Nastaleeq MV3</span>
        <span class="mono" style="font-size:12px;padding:5px 10px;border-radius:6px;background:#111622;border:1px solid #1E293B;color:#E2E8F0;">Secure Walkie MVP</span>
      </div>
    </div>

    <div style="position:relative;z-index:2;width:280px;height:300px;align-self:flex-end;">
      <img src="${mathDarkUri}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom;clip-path:inset(0 50% 0 0);" />
      <img src="${builderUri}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom;clip-path:inset(0 0 0 50%);" />
      <div style="position:absolute;left:50%;top:18px;bottom:14px;width:1.5px;background:#38BDF8;opacity:0.8;"></div>
    </div>
  </body></html>`
);

// 3. LinkedIn Banner 1584x396 — Safe Zone Centered-Right Editorial Layout
renderBanner(
  "linkedin-1584x396",
  1584,
  396,
  `<!doctype html><html><head><meta charset="utf-8">${sharedFonts}</head>
  <body style="width:1584px;height:396px;background:#FFFFFF;color:#18181B;position:relative;display:flex;align-items:center;justify-content:flex-end;padding:0 96px;">
    <svg width="1584" height="396" style="position:absolute;inset:0;" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="gl" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#F1F5F9" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="1584" height="396" fill="url(#gl)"/>
      <circle cx="320" cy="210" r="240" fill="none" stroke="#0052FF" stroke-opacity="0.12" stroke-width="1.5"/>
      <circle cx="320" cy="210" r="160" fill="none" stroke="#18181B" stroke-opacity="0.08" stroke-width="1"/>
    </svg>

    <!-- Left area kept clear of LinkedIn avatar overlap while showing subtle math blueprint -->
    <div style="position:absolute;left:420px;bottom:0;width:300px;height:350px;opacity:0.9;">
      <img src="${mathLightUri}" style="width:100%;height:100%;object-fit:contain;object-position:bottom;" />
    </div>

    <div style="position:relative;z-index:2;max-width:740px;text-align:right;">
      <div class="mono" style="font-size:14px;color:#0052FF;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">
        Mathematician &amp; AI-Native Systems Builder
      </div>
      <h1 style="font-size:54px;font-weight:700;letter-spacing:-0.03em;line-height:1.05;color:#18181B;">
        Muhammad Ibrahim <span class="serif" style="font-weight:400;color:#52525B;">/ Abdaal</span>
      </h1>
      <p style="margin-top:14px;font-size:20px;color:#3F3F46;line-height:1.45;">
        BS Mathematics @ IBA Karachi · Akhuwat College Scholar · Co-Founder, TechForAll
      </p>
      <div style="margin-top:20px;display:inline-flex;gap:12px;align-items:center;">
        <span class="mono" style="font-size:13px;padding:7px 14px;border-radius:999px;background:#F4F4F5;border:1px solid #E4E4E7;color:#18181B;">github.com/Muhammad-Ibraheem-kamboh</span>
        <span class="mono" style="font-size:13px;padding:7px 14px;border-radius:999px;background:#0052FF;color:#FFFFFF;font-weight:600;">m.ibraheem.36930@khi.iba.edu.pk</span>
      </div>
    </div>
  </body></html>`
);

fs.rmSync(TMP_DIR, { recursive: true, force: true });
