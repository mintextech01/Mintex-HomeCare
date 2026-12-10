/**
 * Build-time prerendering for the public site (runs after `vite build`).
 *
 * Opens each public route of the built app in headless Chromium, waits for the live
 * content (Firestore data, per-page title/canonical/JSON-LD) and saves the rendered HTML:
 *   /         -> dist/index.html
 *   /about    -> dist/about.html    (Firebase "cleanUrls" serves it at /about)
 *   ...
 * Search engines, AI crawlers and link previews then get real content without running JS;
 * in the browser, src/user/main.tsx takes over the prerendered page.
 *
 * If prerendering fails, the build still succeeds and the site works as a normal SPA.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

// `title`: the page's <title> must start with this (set by src/hooks/usePageTitle.ts) before
// the snapshot is taken, which confirms the route rendered. Keep in sync with usePageTitle.
const ROUTES = [
  { path: "/", file: "index.html", title: "Home Care Agency in New Jersey" },
  { path: "/about", file: "about.html", title: "About MintexCare" },
  { path: "/services", file: "services.html", title: "Home Care Services in New Jersey" },
  { path: "/careers", file: "careers.html", title: "Home Care Jobs in NJ" },
  { path: "/contact", file: "contact.html", title: "Contact MintexCare" },
  { path: "/privacy-policy", file: "privacy-policy.html", title: "Privacy Policy" },
  { path: "/terms", file: "terms.html", title: "Terms of Service" },
  { path: "/hipaa-notice", file: "hipaa-notice.html", title: "HIPAA Notice" },
  { path: "/accessibility", file: "accessibility.html", title: "Accessibility Statement" },
  { path: "/non-discrimination", file: "non-discrimination.html", title: "Non-Discrimination" },
  // Individual service pages (keep in sync with src/data/serviceIndex.ts and firebase.json).
  ...[
    ["personal-care", "Personal Care at Home"],
    ["companion-care", "Companion Care"],
    ["hourly-care", "Hourly Home Care"],
    ["live-in-24-hour-care", "Live-In & 24-Hour"],
    ["respite-care", "Respite Care"],
    ["post-surgery-care", "Post-Surgery"],
    ["skilled-nursing", "Skilled Nursing"],
    ["therapy-support", "Rehab & Therapy"],
    ["medication-management", "Medication Management"],
    ["dementia-care", "Alzheimer's & Dementia Care"],
    // Nursing Care at Home (the homepage "Nursing care at home" cards)
    ["physical-therapy", "Physical Therapy Support"],
    ["occupational-therapy", "Occupational Therapy Support"],
    ["speech-therapy", "Speech Therapy Support"],
    ["iv-therapy", "IV Therapy at Home"],
    ["wound-care", "Wound Care at Home"],
  ].map(([slug, title]) => ({ path: `/services/${slug}`, file: `services/${slug}.html`, title })),
  { path: "/facility-staffing", file: "facility-staffing.html", title: "Healthcare Facility Staffing" },
  { path: "/facility-staffing/roles", file: "facility-staffing/roles.html", title: "HHA, CNA, LPN & RN" },
  { path: "/facility-staffing/request-staff", file: "facility-staffing/request-staff.html", title: "Request Facility Staff" },
  // Areas We Serve hub + county pages (keep in sync with src/data/areas.ts and firebase.json).
  { path: "/areas-we-serve", file: "areas-we-serve.html", title: "Home Care in All 21 NJ Counties" },
  ...["Middlesex", "Monmouth", "Somerset", "Union", "Mercer", "Essex", "Bergen", "Hudson", "Passaic", "Morris", "Ocean", "Burlington",
    "Hunterdon", "Warren", "Sussex", "Camden", "Gloucester", "Atlantic", "Salem", "Cumberland", "Cape May"]
    .map(name => {
      const slug = `${name.toLowerCase().replace(/ /g, "-")}-county`;
      return { path: `/areas-we-serve/${slug}`, file: `areas-we-serve/${slug}.html`, title: `Home Care in ${name} County` };
    }),
  // Town pages (Phase 2; keep in sync with TOWNS in src/data/areas.ts and firebase.json).
  ...[
    ["edison-nj", "Edison"], ["metuchen-nj", "Metuchen"], ["woodbridge-nj", "Woodbridge"], ["new-brunswick-nj", "New Brunswick"],
    ["piscataway-nj", "Piscataway"], ["east-brunswick-nj", "East Brunswick"], ["south-plainfield-nj", "South Plainfield"],
  ].map(([slug, name]) => ({ path: `/areas-we-serve/${slug}`, file: `areas-we-serve/${slug}.html`, title: `Home Care in ${name}, NJ` })),
  { path: "/free-consultation", file: "free-consultation.html", title: "Free Home Care Consultation" },
  { path: "/thank-you", file: "thank-you.html", title: "Thank You", minWords: 30 },
  // Any unknown path renders the 404 page; Firebase Hosting serves dist/404.html for missing URLs.
  { path: "/this-page-does-not-exist", file: "404.html", title: "Page Not Found", minWords: 30 },
  // Careers flow. The open job pages (/careers/jobs/{slug}) are found on /careers/jobs and
  // prerendered after it (see jobRoute); jobs added in Admin after the build use dist/spa.html.
  { path: "/careers/jobs", file: "careers/jobs.html", title: "Open Positions" },
  { path: "/careers/apply", file: "careers/apply.html", title: "Apply Online" },
  { path: "/careers/thank-you", file: "careers/thank-you.html", title: "Application Received", minWords: 30 },
  // Resources
  { path: "/resources", file: "resources.html", title: "Home Care Resources" },
  { path: "/how-it-works", file: "how-it-works.html", title: "How Home Care Works" },
  { path: "/faq", file: "faq.html", title: "Home Care FAQ" },
  { path: "/resources/guides", file: "resources/guides.html", title: "Free Printable Home Care Checklists" },
  // Each checklist on its own page (keep in sync with CHECKLISTS in src/data/guides.ts and firebase.json).
  ...[
    ["home-safety-checklist", "Home Safety Checklist"], ["hospital-discharge-checklist", "Hospital Discharge Checklist"],
    ["questions-to-ask-a-home-care-agency", "Questions to Ask a Home Care Agency"], ["caregiver-burnout-signs", "Signs a Family Caregiver Needs a Break"],
  ].map(([slug, title]) => ({ path: `/resources/guides/${slug}`, file: `resources/guides/${slug}.html`, title })),
  // About: trust & reviews
  { path: "/about/why-mintexcare", file: "about/why-mintexcare.html", title: "Why Choose MintexCare" },
  { path: "/reviews", file: "reviews.html", title: "MintexCare Reviews" },
  // Costs & Payment
  { path: "/paying-for-care", file: "paying-for-care.html", title: "Paying for Home Care" },
  { path: "/paying-for-care/cost", file: "paying-for-care/cost.html", title: "Cost of Home Care" },
  { path: "/paying-for-care/private-pay", file: "paying-for-care/private-pay.html", title: "Private Pay Home Care" },
  // Blog list. The articles (/blog/{slug}) come from Admin → Blog Articles, so like the job pages
  // they are found on /blog and prerendered after it (see articleRoute).
  { path: "/blog", file: "blog.html", title: "Insights" },
];

/**
 * A job page's title comes from Admin data, so it is checked by its canonical instead. Saved as
 * careers/jobs/{slug}/index.html: Firebase Hosting serves a folder's index.html at /careers/jobs/{slug}
 * before the spa.html rewrite applies. `optional`: a job that fails to render keeps using spa.html
 * instead of cancelling the whole prerender.
 */
const jobRoute = (jobPath) => ({
  path: jobPath,
  file: `${jobPath.slice(1)}/index.html`,
  canonical: `https://mintexcare.com${jobPath}`,
  schemaId: "job-schema",
  optional: true,
});

/** Same as jobRoute, for an article from Admin → Blog Articles (saved as blog/{slug}/index.html). */
const articleRoute = (articlePath) => ({
  path: articlePath,
  file: `${articlePath.slice(1)}/index.html`,
  canonical: `https://mintexcare.com${articlePath}`,
  schemaId: "article-schema",
  optional: true,
});

// Same 1x1 placeholder the app uses while an admin-uploaded image loads (see siteImageConfig.ts).
// Uploaded images are base64 data URIs; inlining them would make each HTML file ~1 MB.
const PENDING_IMAGE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const DATA_IMAGE = /data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g;

// Analytics/ads must not run while snapshotting: GTM would add its own <script> tags to the saved
// HTML (so it loaded twice on the live site) and the visits would be counted as real traffic.
const BLOCKED_HOSTS = /googletagmanager\.com|google-analytics\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com|facebook\.net|connect\.facebook/;

const warn = (msg) => console.warn(`\n⚠  prerender: ${msg}\n   The site will still work, but pages are served without prerendered HTML.\n`);

/** FNV-1a hash + length of a data URI. Keep identical to imageFingerprint() in src/config/siteImageConfig.ts. */
const fingerprint = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `${(h >>> 0).toString(36)}-${s.length.toString(36)}`;
};

/**
 * Saves every admin-uploaded site image (base64 in Firestore siteImageData/{key}) as an optimized
 * WebP in dist/site-images/, so pages can show it immediately instead of waiting for the app and a
 * Firestore round trip (the homepage hero photo is the desktop LCP). Returns:
 *   manifest: { key: { src, fp } } -> injected as window.__SITE_IMAGES__ (see bakedSiteImages)
 *   byDataUri: Map(dataUri -> src)  -> used to swap the data URIs in the snapshots for the files
 * Failures are non-fatal: the site then loads those images from Firestore as before.
 */
const bakeSiteImages = async () => {
  const manifest = {};
  const byDataUri = new Map();
  const files = new Map(); // `${width}:${dataUri}` -> src
  try {
    const { loadEnv } = await import("vite");
    const sharp = (await import("sharp")).default;
    const env = loadEnv("production", ROOT, "VITE_");
    const base = `https://firestore.googleapis.com/v1/projects/${env.VITE_FIREBASE_PROJECT_ID}/databases/(default)/documents/siteImageData`;
    const docs = [];
    let pageToken = "";
    do {
      const res = await fetch(`${base}?pageSize=50&key=${env.VITE_FIREBASE_API_KEY}${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`);
      if (!res.ok) throw new Error(`Firestore ${res.status}`);
      const body = await res.json();
      docs.push(...(body.documents ?? []));
      pageToken = body.nextPageToken ?? "";
    } while (pageToken);

    await mkdir(path.join(DIST, "site-images"), { recursive: true });
    for (const d of docs) {
      const key = d.name.split("/").pop();
      const url = d.fields?.url?.stringValue ?? "";
      const m = /^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/.exec(url);
      if (!m) continue;
      // Avatars are shown tiny; everything else is at most ~550px wide (x2 for retina screens).
      const width = /avatar/i.test(key) ? 160 : 1100;
      // The same photo uploaded under several keys shares one file (one download on pages showing both).
      const existing = files.get(`${width}:${url}`);
      if (existing) {
        manifest[key] = { src: existing, fp: fingerprint(url) };
        continue;
      }
      const webp = await sharp(Buffer.from(m[2], "base64"))
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toBuffer();
      const hash = createHash("sha1").update(webp).digest("hex").slice(0, 10);
      const src = `/site-images/${key}-${hash}.webp`;
      await writeFile(path.join(DIST, src), webp);
      manifest[key] = { src, fp: fingerprint(url) };
      files.set(`${width}:${url}`, src);
      if (!byDataUri.has(url) || width > 160) byDataUri.set(url, src);
      console.log(`✓ site image ${key.padEnd(22)} ${(url.length / 1024).toFixed(0).padStart(5)} KB base64 -> ${(webp.length / 1024).toFixed(0).padStart(4)} KB webp`);
    }
  } catch (err) {
    console.warn(`\n⚠  prerender: could not save site images as files (${err.message}); they load from Firestore instead.\n`);
  }
  return { manifest, byDataUri };
};

/** Adds window.__SITE_IMAGES__ (static copies of the uploaded images) before the app's scripts. */
const withSiteImages = (html, manifest) =>
  Object.keys(manifest).length === 0
    ? html
    : html.replace("</head>", `<script>window.__SITE_IMAGES__=${JSON.stringify(manifest)}</script></head>`);

/**
 * Adds window.__SITE_DATA__: the Firestore content (contact info, testimonials, jobs, ...) the page
 * was rendered with. The app starts from it, so its first render matches this HTML and React can
 * take the page over without rebuilding it (see AdminContext and src/user/main.tsx).
 */
const withSiteData = (html, json) =>
  !json ? html : html.replace("</head>", `<script>window.__SITE_DATA__=${json.replace(/</g, "\\u003c")}</script></head>`);

/**
 * Makes the first paint independent of the JavaScript:
 *  - the site's stylesheet is inlined (one request less before anything can be drawn). A disabled
 *    <link> to it stays: browsers don't download a disabled stylesheet, and Vite's loader sees
 *    it is "already on the page" when a lazily loaded page lists it, instead of downloading it, and
 *  - the app's entry script starts only after the page has been parsed and painted once. Its
 *    files still download right away (modulepreload), they just run after the first paint.
 */
const withFastStart = async (html) => {
  const css = /<link rel="stylesheet"[^>]*href="(\/assets\/index-[\w-]+\.css)"[^>]*>/.exec(html);
  if (css) {
    const text = await readFile(path.join(DIST, css[1]), "utf8");
    html = html.replace(css[0], () => `<style>${text}</style><link rel="stylesheet" href="${css[1]}" disabled>`);
  }
  const entry = /<script type="module" crossorigin(?:="")? src="(\/assets\/user-[\w-]+\.js)"><\/script>/.exec(html);
  if (entry) {
    const src = entry[1];
    html = html.replace(entry[0], () =>
      `<link rel="modulepreload" crossorigin href="${src}">` +
      `<script>(function(){function run(){var s=document.createElement("script");s.type="module";s.crossOrigin="";s.src="${src}";document.head.appendChild(s)}` +
      `function go(){document.visibilityState==="visible"?requestAnimationFrame(function(){setTimeout(run,0)}):run()}` +
      `document.readyState==="loading"?document.addEventListener("DOMContentLoaded",go):go()})()</script>`);
  }
  return html;
};

/**
 * dist/spa.html: the plain app shell (no prerendered content) for job and article pages
 * (/careers/jobs/{slug}, /blog/{slug}) that have no prerendered file — added in Admin after the
 * build (see firebase.json). Written first, from Vite's untouched index.html, so it exists even if
 * prerendering below fails. The homepage's canonical/og:url are removed; the page sets its own.
 */
const writeSpaShell = async (manifest) => {
  const shell = (await readFile(path.join(DIST, "index.html"), "utf8"))
    .replace(/\s*<link rel="canonical"[^>]*>/, "")
    .replace(/\s*<meta property="og:url"[^>]*>/, "")
    .replace(/<title>[^<]*<\/title>/, "<title>MintexCare</title>");
  await writeFile(path.join(DIST, "spa.html"), withSiteImages(shell, manifest), "utf8");
};

/** Adds pages that come from Admin data (open jobs, published articles) to dist/sitemap.xml. */
const addToSitemap = async (paths, what) => {
  if (paths.length === 0) return;
  const file = path.join(DIST, "sitemap.xml");
  const xml = await readFile(file, "utf8");
  const today = new Date().toISOString().slice(0, 10);
  const entries = paths.map((p) => `  <url><loc>https://mintexcare.com${p}</loc><lastmod>${today}</lastmod></url>`).join("\n");
  await writeFile(file, xml.replace("</urlset>", `${entries}\n</urlset>`), "utf8");
  console.log(`✓ sitemap.xml: added ${paths.length} ${what}`);
};

const main = async () => {
  const { manifest, byDataUri } = await bakeSiteImages();
  await writeSpaShell(manifest);
  let chromium, preview;
  try {
    ({ chromium } = await import("playwright"));
    ({ preview } = await import("vite"));
  } catch (err) {
    warn(`could not load playwright/vite (${err.message}).`);
    return;
  }

  const server = await preview({ root: ROOT, logLevel: "error", preview: { port: 4325, strictPort: false, open: false } });
  const baseUrl = (server.resolvedUrls?.local?.[0] ?? "http://localhost:4325/").replace(/\/$/, "");
  let browser;
  const pages = [];
  let jobPaths = [];
  let articlePaths = [];
  try {
    browser = await chromium.launch();
    // Job and article pages are appended once /careers/jobs and /blog have rendered and listed them.
    const queue = [...ROUTES];
    for (const route of queue) {
      const page = await browser.newPage({ viewport: { width: 1350, height: 900 } });
      try {
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        await page.route(BLOCKED_HOSTS, (r) => r.abort());
        await page.goto(baseUrl + route.path, { waitUntil: "load", timeout: 60000 });
        if (route.canonical) {
          // Indexable with its own canonical = the job/article was found and its tags are set
          // (CareersFlow.tsx / Blog.tsx).
          await page.waitForFunction(([c, id]) =>
            document.querySelector('link[rel="canonical"]')?.getAttribute("href") === c &&
            !document.querySelector('meta[name="robots"]')?.getAttribute("content")?.includes("noindex") &&
            document.getElementById(id), [route.canonical, route.schemaId], { timeout: 30000 });
        } else {
          await page.waitForFunction((t) => document.title.startsWith(t), route.title, { timeout: 30000 });
        }
        // Let Firestore content (contact info, services, jobs, testimonials) arrive.
        await page.waitForTimeout(3500);
        // Scroll through the page so scroll-triggered sections render their content visibly,
        // then return to the top so scroll-linked effects are at their initial position.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 150));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(1500);
        if (errors.length) throw new Error(`${route.path}: ${errors[0]}`);

        const siteData = await page.evaluate(() => window.__SITE_DATA_SNAPSHOT__ ?? null);
        const html = await page.evaluate(() => {
          // React takes over (hydrates) this HTML in the browser, and it expects each piece of text
          // it rendered as its own text node. Saved HTML merges neighbouring text nodes ("500" + "+"
          // -> "500+"), so separate them with an empty comment, as React's own server rendering does.
          const root = document.getElementById("root");
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          const texts = [];
          while (walker.nextNode()) texts.push(walker.currentNode);
          for (const t of texts) {
            if (t.previousSibling?.nodeType === Node.TEXT_NODE) t.parentNode.insertBefore(document.createComment(" "), t);
          }
          // Dropdowns (Radix Select) keep a hidden native <select> for forms whose <option>s are only
          // added after the first render; save it empty, as React first renders it.
          root.querySelectorAll('select[aria-hidden="true"]').forEach((s) => s.replaceChildren());
          // The page sits inside <Suspense> (src/user/App.tsx); React needs its boundary markers.
          const pageEl = root.querySelector("[data-page]");
          pageEl?.before(document.createComment("$"));
          pageEl?.after(document.createComment("/$"));
          // Scripts added at runtime by tag managers (blocked above, but their tags may still be inserted).
          document.querySelectorAll('script[src*="googletagmanager.com"], script[src*="google-analytics.com"]').forEach((s) => s.remove());
          // Non-blocking stylesheets already switched to rel="stylesheet" in this browser; restore
          // rel="preload" so the saved page loads them without blocking the first paint again.
          document.querySelectorAll("link[data-async-css]").forEach((l) => { l.rel = "preload"; });
          return "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
        });
        const words = await page.evaluate(() => document.querySelector("main")?.innerText.split(/\s+/).length ?? 0);
        if (!html.includes('<div id="root"><') || words < (route.minWords ?? 50)) throw new Error(`${route.path}: page did not render (${words} words)`);
        const swapImages = (s) => s.replace(DATA_IMAGE, (uri) => byDataUri.get(uri) ?? PENDING_IMAGE);
        const finalHtml = await withFastStart(withSiteData(withSiteImages(swapImages(html), manifest), siteData && swapImages(JSON.stringify(siteData))));
        pages.push({ ...route, html: finalHtml, words });
        if (route.path === "/careers/jobs") {
          jobPaths = await page.evaluate(() =>
            [...new Set([...document.querySelectorAll('main a[href^="/careers/jobs/"]')].map((a) => a.getAttribute("href")))]);
          queue.push(...jobPaths.filter((p) => /^\/careers\/jobs\/[a-z0-9-]+$/.test(p)).map(jobRoute));
        }
        if (route.path === "/blog") {
          articlePaths = (await page.evaluate(() =>
            [...new Set([...document.querySelectorAll('main a[href^="/blog/"]')].map((a) => a.getAttribute("href")))]))
            .filter((p) => /^\/blog\/[a-z0-9-]+$/.test(p));
          queue.push(...articlePaths.map(articleRoute));
        }
      } catch (err) {
        if (!route.optional) throw err;
        console.warn(`\n⚠  prerender: skipped ${route.path} (${err.message}); it is served by dist/spa.html.\n`);
      } finally {
        await page.close();
      }
    }
  } catch (err) {
    warn(err.message);
    return;
  } finally {
    await browser?.close();
    await new Promise((r) => server.httpServer.close(r));
  }

  // Write only after every route rendered, so a failure never leaves a half-prerendered dist.
  for (const p of pages) {
    const out = path.join(DIST, p.file);
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, p.html, "utf8");
    console.log(`✓ prerendered ${p.path.padEnd(10)} -> dist/${p.file.padEnd(14)} ${String(p.words).padStart(5)} words, ${(p.html.length / 1024).toFixed(0)} KB`);
  }
  await addToSitemap(jobPaths, "job page(s)");
  await addToSitemap(articlePaths, "article page(s)");
};

main().catch((err) => warn(err.message));
