import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

// Production HTML is prerendered at build time (scripts/prerender.js), so the
// root already holds the markup and React only needs to hydrate it. In dev the
// root is empty and React renders from scratch.
export function mount(element) {
  const root = document.getElementById("root");
  const app = <StrictMode>{element}</StrictMode>;

  if (root.hasChildNodes()) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}
