// Turns the client build in dist/ into finished static pages:
// - fills every page with server-rendered markup, so crawlers and visitors get
//   the content in the HTML instead of an empty <div id="root">
// - adds the LocalBusiness structured data to every indexable page
// - inlines the (small) stylesheet and preloads the font and hero background
// - wraps the body in Cloudflare's email_off markers, so the CDN does not
//   replace e-mail addresses with "[email protected]" and /cdn-cgi/ links
// - writes sitemap.xml with per-page lastmod (from git) and page images
// Runs after `vite build` and `vite build --ssr src/entry-server.jsx`.
import { execFileSync } from "node:child_process";
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const { render, SITE_URL, businessJsonLd, websiteJsonLd } = await import(
  pathToFileURL(join(ssrDir, "entry-server.js")).href
);

const NOT_FOUND = "/404";

async function findPages(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const pages = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "assets") {
      pages.push(...(await findPages(full)));
    } else if (entry.name === "index.html") {
      pages.push(full);
    } else if (dir === dist && entry.name === "404.html") {
      pages.push(full);
    }
  }
  return pages.sort();
}

function pathnameFor(file) {
  if (relative(dist, file) === "404.html") return NOT_FOUND;
  const dir = relative(dist, file).split(sep).slice(0, -1).join("/");
  return dir ? `/${dir}/` : "/";
}

// Source files whose changes count as a content change for a page, so the
// sitemap's lastmod moves only when that page really changed.
function sourcesFor(pathname) {
  const shared = [
    "src/components/Header.jsx",
    "src/components/Footer.jsx",
    "src/seo",
  ];
  if (pathname === "/") {
    return [...shared, "index.html", "src/App.jsx", "src/components", "src/assets"];
  }
  if (pathname === "/diensten/") {
    return [...shared, "diensten/index.html", "src/components/diensten"];
  }
  return [
    ...shared,
    `diensten${pathname.replace(/^\/diensten/, "")}index.html`,
    "src/components/diensten",
    "public/machines",
  ];
}

const today = new Date().toISOString().slice(0, 10);
function lastmodFor(pathname) {
  try {
    const date = execFileSync(
      "git",
      ["log", "-1", "--format=%cs", "--", ...sourcesFor(pathname)],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    return date || today;
  } catch {
    return today; // No git history in the build environment.
  }
}

function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Content images (with a non-empty alt) in the rendered markup.
function imagesIn(markup) {
  const images = new Map();
  for (const [tag] of markup.matchAll(/<img\b[^>]*>/g)) {
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    const alt = tag.match(/\salt="([^"]*)"/)?.[1];
    if (!src || !alt || src.includes("header-image")) continue;
    const loc = new URL(src, SITE_URL).href;
    if (!images.has(loc)) images.set(loc, alt);
  }
  return [...images];
}

const assets = await readdir(join(dist, "assets"));
function asset(test, what) {
  const name = assets.find(test);
  if (!name) throw new Error(`${what} not found in dist/assets`);
  return `/assets/${name}`;
}

// Latin subset of the self-hosted Saira font; other subsets load on demand.
const fontPreload = `<link rel="preload" href="${asset((n) => /^saira-latin-wght-normal-.*\.woff2$/.test(n), "Saira latin font")}" as="font" type="font/woff2" crossorigin />`;

// The home page hero background is a CSS background, which the browser only
// finds late; it is the largest element on mobile.
const heroBackgroundPreloads = [
  `<link rel="preload" as="image" href="${asset((n) => n.startsWith("main-achtergrond-groot-"), "mobile hero background")}" media="(max-width: 1023px)" fetchpriority="high" />`,
  `<link rel="preload" as="image" href="${asset((n) => n.startsWith("main-achtergrond-") && !n.startsWith("main-achtergrond-groot-"), "desktop hero background")}" media="(min-width: 1024px)" fetchpriority="high" />`,
];

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

async function inlineStylesheets(html) {
  const links = [...html.matchAll(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g)];
  for (const [tag, href] of links) {
    const css = await readFile(join(dist, href), "utf8");
    html = html.replace(tag, () => `<style>${css}</style>`);
  }
  return html;
}

const ROOT_TAG = '<div id="root"></div>';
const sitemap = [];

for (const file of await findPages(dist)) {
  const pathname = pathnameFor(file);
  const markup = render(pathname);
  if (markup == null) {
    throw new Error(`No prerender route for ${pathname} (${file})`);
  }

  let html = await readFile(file, "utf8");
  if (html.split(ROOT_TAG).length !== 2) {
    throw new Error(`Expected exactly one empty root div in ${file}`);
  }
  html = html.replace(ROOT_TAG, () => `<div id="root">${markup}</div>`);

  const head = [fontPreload];
  if (pathname === "/") head.push(...heroBackgroundPreloads);
  if (pathname !== NOT_FOUND) {
    head.push(jsonLd(businessJsonLd()));
    if (pathname === "/") head.push(jsonLd(websiteJsonLd()));
  }
  html = html.replace("</head>", () => `    ${head.join("\n    ")}\n  </head>`);
  html = await inlineStylesheets(html);

  html = html
    .replace(/<body([^>]*)>/, (tag) => `${tag}<!--email_off-->`)
    .replace("</body>", () => "<!--/email_off--></body>");

  await writeFile(file, html);
  console.log(`prerendered ${pathname} (${Math.round(markup.length / 1024)} kB)`);

  if (pathname !== NOT_FOUND) {
    sitemap.push({
      loc: new URL(pathname, SITE_URL).href,
      lastmod: lastmodFor(pathname),
      images: imagesIn(markup),
    });
  }
}

sitemap.sort((a, b) => a.loc.length - b.loc.length || a.loc.localeCompare(b.loc));
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemap
  .map(
    ({ loc, lastmod, images }) => `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
${images
  .map(([src]) => `    <image:image><image:loc>${escapeXml(src)}</image:loc></image:image>\n`)
  .join("")}  </url>`,
  )
  .join("\n")}
</urlset>
`;
await writeFile(join(dist, "sitemap.xml"), xml);
console.log(`sitemap.xml with ${sitemap.length} pages`);

await rm(ssrDir, { recursive: true, force: true });
