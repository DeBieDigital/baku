import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import NotFound from "./components/NotFound";
import DienstenRoute from "./components/diensten/DienstenRoute";
import {
  dienstBySlug,
  dienstSlugFromPath,
} from "./components/diensten/dienstenData";

export { SITE_URL, businessJsonLd, websiteJsonLd } from "./seo/business.js";

// Used by scripts/prerender.js after `vite build --ssr`. Returns the markup for
// a page path, or null when the path is not a known page.
export function render(pathname) {
  let element;

  if (pathname === "/") {
    element = <App />;
  } else if (pathname === "/404") {
    element = <NotFound />;
  } else if (pathname.startsWith("/diensten/")) {
    const slug = dienstSlugFromPath(pathname);
    if (slug && !dienstBySlug(slug)) return null;
    element = <DienstenRoute pathname={pathname} />;
  } else {
    return null;
  }

  return renderToString(<StrictMode>{element}</StrictMode>);
}
