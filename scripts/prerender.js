// Fills every built page in dist/ with server-rendered markup, so crawlers and
// visitors get the content in the HTML instead of an empty <div id="root">.
// Runs after `vite build` and `vite build --ssr src/entry-server.jsx`.
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const { render } = await import(
  pathToFileURL(join(ssrDir, "entry-server.js")).href
);

async function findPages(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const pages = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "assets") {
      pages.push(...(await findPages(full)));
    } else if (entry.name === "index.html") {
      pages.push(full);
    }
  }
  return pages;
}

function pathnameFor(file) {
  const dir = relative(dist, file).split(sep).slice(0, -1).join("/");
  return dir ? `/${dir}/` : "/";
}

// Preload the Latin subset of the self-hosted Saira font; the other subsets
// only load when a page needs their characters.
const assets = await readdir(join(dist, "assets"));
const font = assets.find((name) =>
  /^saira-latin-wght-normal-.*\.woff2$/.test(name),
);
if (!font) throw new Error("Saira latin font not found in dist/assets");
const fontPreload = `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`;

const ROOT_TAG = '<div id="root"></div>';

const pages = await findPages(dist);
for (const file of pages) {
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
  html = html.replace("</head>", () => `    ${fontPreload}\n  </head>`);

  await writeFile(file, html);
  console.log(`prerendered ${pathname} (${Math.round(markup.length / 1024)} kB)`);
}

await rm(ssrDir, { recursive: true, force: true });
