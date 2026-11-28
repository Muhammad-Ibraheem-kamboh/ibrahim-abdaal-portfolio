import fs from "node:fs";
import path from "node:path";
import { execSync, spawn } from "node:child_process";

const ROOT = process.cwd();
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 3099;
const CDP_PORT = 9223;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const QA_DIR = path.join(ROOT, ".tmp-qa");

fs.mkdirSync(QA_DIR, { recursive: true });

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHttp(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await sleep(300);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.pending = new Map();
    this.events = [];
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    this.ws.close();
  }
}

async function main() {
  let server = null;
  let alreadyRunning = false;
  try {
    const res = await fetch(`${BASE_URL}/api/v1/health`);
    if (res.ok) {
      alreadyRunning = true;
      console.log("Server already running on", BASE_URL);
    }
  } catch {}

  if (!alreadyRunning) {
    server = spawn("npx", ["next", "start", "-p", String(PORT)], {
      cwd: ROOT,
      stdio: ["ignore", "pipe", "pipe"],
      shell: true,
    });
    await waitForHttp(`${BASE_URL}/api/v1/health`);
  }
  console.log("Server ready on", BASE_URL);

  let chrome;
  try {
    // 1. Live HTTP API verification
    const healthRes = await fetch(`${BASE_URL}/api/v1/health`);
    const healthJson = await healthRes.json();
    console.log("LIVE HEALTH:", healthRes.status, healthJson);
    if (healthRes.status !== 200 || healthJson.projectsIndexed !== 7) {
      throw new Error("Live health check failed");
    }

    const projRes = await fetch(`${BASE_URL}/api/v1/projects?q=45456`);
    const projJson = await projRes.json();
    if (projRes.status !== 200 || projJson.total !== 1 || projJson.items[0].slug !== "secure-walkie") {
      throw new Error("Live projects query failed");
    }

    const badContact = await fetch(`${BASE_URL}/api/v1/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A", email: "bad", message: "short" }),
    });
    if (badContact.status !== 422 || !badContact.headers.get("content-type")?.includes("application/problem+json")) {
      throw new Error(`Expected 422 RFC 9457 problem, got ${badContact.status}`);
    }

    const idemKey = `live-qa-${Date.now()}`;
    const validContactBody = JSON.stringify({
      name: "QA Tester",
      email: "qa@example.edu.pk",
      topic: "collaboration",
      message: "Live Next.js route verification test message from browser QA script.",
    });
    const okContact = await fetch(`${BASE_URL}/api/v1/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": idemKey },
      body: validContactBody,
    });
    if (okContact.status !== 201) {
      throw new Error(`Expected 201 on live contact POST, got ${okContact.status}`);
    }

    const replayContact = await fetch(`${BASE_URL}/api/v1/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": idemKey },
      body: validContactBody,
    });
    if (replayContact.status !== 201 || replayContact.headers.get("x-idempotent-replayed") !== "true") {
      throw new Error("Expected idempotent replay header on live POST");
    }

    // 2. Launch headless Chrome CDP
    const profileDir = path.join(process.env.TEMP || QA_DIR, `chrome-qa-${Date.now()}`);
    chrome = spawn(
      CHROME,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        `--user-data-dir=${profileDir}`,
        `--remote-debugging-port=${CDP_PORT}`,
        "--window-size=1440,900",
        "about:blank",
      ],
      { stdio: "ignore" }
    );

    await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/version`, 15000);
    const targetsRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");

    const routes = [
      { path: "/", name: "home-desktop", width: 1440, height: 900, dark: false },
      { path: "/", name: "home-desktop-dark", width: 1440, height: 900, dark: true },
      { path: "/", name: "home-mobile", width: 375, height: 812, dark: false },
      { path: "/work", name: "work-desktop", width: 1440, height: 900, dark: false },
      { path: "/work/khabar", name: "work-khabar", width: 1440, height: 900, dark: false },
      { path: "/work/secure-walkie", name: "work-walkie", width: 1440, height: 900, dark: false },
      { path: "/work/clean-urdu-nastaleeq", name: "work-urdu", width: 1440, height: 900, dark: false },
      { path: "/about", name: "about-desktop", width: 1440, height: 900, dark: false },
      { path: "/contact", name: "contact-desktop", width: 1440, height: 900, dark: false },
    ];

    const consoleErrors = [];
    const failedRequests = [];

    for (const r of routes) {
      cdp.events = [];
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: r.width,
        height: r.height,
        deviceScaleFactor: 1,
        mobile: r.width < 600,
      });

      await cdp.send("Page.navigate", { url: `${BASE_URL}${r.path}` });
      await sleep(1100);

      if (r.dark) {
        await cdp.send("Runtime.evaluate", {
          expression: `(() => {
            const btn = document.querySelector('button[aria-label*="dark"], button[aria-label*="light"]');
            if (document.documentElement.getAttribute('data-theme') !== 'dark') btn?.click();
          })()`,
        });
        await sleep(300);
      } else {
        await cdp.send("Runtime.evaluate", {
          expression: `(() => {
            const btn = document.querySelector('button[aria-label*="dark"], button[aria-label*="light"]');
            if (document.documentElement.getAttribute('data-theme') !== 'light') btn?.click();
          })()`,
        });
        await sleep(250);
      }

      // Step-scroll through document and await every <img> while it is in viewport
      const checkRes = await cdp.send("Runtime.evaluate", {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => {
          const totalH = document.body.scrollHeight;
          for (let y = 0; y <= totalH; y += 500) {
            window.scrollTo({ top: y, behavior: 'instant' });
            await new Promise(res => setTimeout(res, 180));
          }
          const imgs = Array.from(document.querySelectorAll('img'));
          for (const img of imgs) {
            if (!img.complete || img.naturalWidth === 0) {
              img.scrollIntoView({ behavior: 'instant', block: 'center' });
              await new Promise(res => {
                if (img.complete && img.naturalWidth > 0) return res();
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', res, { once: true });
                setTimeout(res, 4000);
              });
            }
          }
          window.scrollTo({ top: 0, behavior: 'instant' });
          await new Promise(res => setTimeout(res, 350));
          const brokenImgs = imgs
            .map(img => ({ src: img.getAttribute('src'), complete: img.complete, naturalWidth: img.naturalWidth }))
            .filter(i => !i.complete || i.naturalWidth === 0);
          return {
            title: document.title,
            overflowX: document.documentElement.scrollWidth > window.innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            totalImgs: imgs.length,
            brokenImgs
          };
        })()`,
      });

      const metrics = checkRes.result.value;
      console.log(`CHECK ${r.name}:`, JSON.stringify(metrics));
      if (metrics.overflowX) {
        throw new Error(`Horizontal overflow on ${r.name}: ${metrics.scrollWidth} > ${metrics.innerWidth}`);
      }
      if (metrics.brokenImgs.length > 0) {
        throw new Error(`Broken images on ${r.name}: ${JSON.stringify(metrics.brokenImgs)}`);
      }

      for (const ev of cdp.events) {
        if (ev.method === "Runtime.exceptionThrown") {
          consoleErrors.push({ route: r.name, detail: ev.params.exceptionDetails?.text });
        }
        if (ev.method === "Network.responseReceived") {
          const status = ev.params.response?.status;
          const url = ev.params.response?.url;
          if (status >= 400 && url?.startsWith(BASE_URL)) {
            failedRequests.push({ route: r.name, status, url });
          }
        }
      }

      if (["home-desktop", "home-desktop-dark", "home-mobile", "work-khabar", "about-desktop"].includes(r.name)) {
        const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
        fs.writeFileSync(path.join(QA_DIR, `${r.name}.png`), Buffer.from(shot.data, "base64"));
      }
    }

    if (consoleErrors.length > 0) {
      throw new Error(`Runtime exceptions found: ${JSON.stringify(consoleErrors)}`);
    }
    if (failedRequests.length > 0) {
      throw new Error(`HTTP >= 400 internal asset errors: ${JSON.stringify(failedRequests)}`);
    }

    // 3. Test interactive split hero slider on home
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send("Page.navigate", { url: `${BASE_URL}/` });
    await sleep(900);
    const sliderCheck = await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const slider = document.querySelector('[role="slider"]');
        const before = slider?.getAttribute('aria-valuenow');
        const mathBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.trim() === 'Mathematician');
        mathBtn?.click();
        await new Promise(res => setTimeout(res, 150));
        const after = slider?.getAttribute('aria-valuenow');
        return { hasSlider: !!slider, before, after };
      })()`,
    });
    console.log("SPLIT HERO INTERACTION:", JSON.stringify(sliderCheck.result.value));
    if (!sliderCheck.result.value.hasSlider || sliderCheck.result.value.after === sliderCheck.result.value.before) {
      throw new Error("Split hero preset interaction did not update aria-valuenow");
    }

    // 4. Test /work interactive filter & empty state recovery via real user interactions
    await cdp.send("Page.navigate", { url: `${BASE_URL}/work` });
    await sleep(900);
    await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const flagshipBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Flagship (4)'));
        flagshipBtn?.click();
      })()`,
    });
    const tierFiltered = await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        for (let i = 0; i < 30; i++) {
          if (document.body.innerText.includes('Showing 4 of 7')) return true;
          await new Promise(r => setTimeout(r, 120));
        }
        return false;
      })()`,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `document.querySelector('input[type="search"]')?.focus()`,
    });
    await cdp.send("Input.insertText", { text: "zzznonexistent" });
    const emptyStateCheck = await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        for (let i = 0; i < 30; i++) {
          if (document.body.innerText.includes('No projects match that exact combination')) return true;
          await new Promise(r => setTimeout(r, 120));
        }
        return false;
      })()`,
    });
    await cdp.send("Runtime.evaluate", {
      expression: `(() => {
        const resetBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Reset all filters'));
        resetBtn?.click();
      })()`,
    });
    const restoredCheck = await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        for (let i = 0; i < 30; i++) {
          if (document.body.innerText.includes('Showing 7 of 7')) return true;
          await new Promise(r => setTimeout(r, 120));
        }
        return false;
      })()`,
    });
    const filterResult = {
      tierFiltered: tierFiltered.result.value,
      emptyText: emptyStateCheck.result.value,
      restored: restoredCheck.result.value,
    };
    console.log("WORK FILTER INTERACTION:", JSON.stringify(filterResult));
    if (!filterResult.tierFiltered || !filterResult.emptyText || !filterResult.restored) {
      throw new Error("Work filter empty/reset flow failed");
    }

    // 4b. Test Command Palette open & Escape close
    const cmdkCheck = await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const trigger = document.querySelector('button[aria-label*="Command"], button[aria-label*="command"]');
        trigger?.click();
        await new Promise(r => setTimeout(r, 200));
        const opened = document.body.innerText.includes('Jump to a page') || !!document.querySelector('input[placeholder*="Jump to a page"]');
        const closeBtn = document.querySelector('button[aria-label="Close command palette"]');
        closeBtn?.click();
        await new Promise(r => setTimeout(r, 150));
        const closed = !document.querySelector('input[placeholder*="Jump to a page"]');
        return { opened, closed };
      })()`,
    });
    console.log("COMMAND PALETTE CHECK:", JSON.stringify(cmdkCheck.result.value));
    if (!cmdkCheck.result.value.opened || !cmdkCheck.result.value.closed) {
      throw new Error("Command palette open/close check failed");
    }

    // 5. Test /contact client validation summary
    await cdp.send("Page.navigate", { url: `${BASE_URL}/contact` });
    await sleep(700);
    const contactCheck = await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const submit = document.querySelector('button[type="submit"]');
        submit?.click();
        await new Promise(r => setTimeout(r, 200));
        return document.body.innerText.includes('Please review the highlighted fields below');
      })()`,
    });
    console.log("CONTACT VALIDATION UI:", contactCheck.result.value);
    if (!contactCheck.result.value) {
      throw new Error("Contact validation error summary did not appear");
    }

    cdp.close();
    console.log("ALL LIVE BROWSER & API QA CHECKS PASSED!");
  } finally {
    if (chrome?.pid) {
      try { execSync(`taskkill /PID ${chrome.pid} /T /F`, { stdio: "ignore" }); } catch {}
    }
    if (server?.pid) {
      try { execSync(`taskkill /PID ${server.pid} /T /F`, { stdio: "ignore" }); } catch {}
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("QA FAILED:", err);
    process.exit(1);
  });
