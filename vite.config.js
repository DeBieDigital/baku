import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const root = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Serves the DigitalOcean contact function on /api/contact/send during
// `npm run dev`. Without RESEND_API_KEY in .env.local it runs as a dry run and
// only logs the mail it would have sent.
function contactApiDev() {
  return {
    name: "contact-api-dev",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv(server.config.mode, root, "");
      const { handle } = require("./functions/packages/contact/send/index.js");

      server.middlewares.use("/api/contact/send", async (req, res) => {
        let raw = "";
        for await (const chunk of req) raw += chunk;

        let body = {};
        try {
          body = raw ? JSON.parse(raw) : {};
        } catch {
          body = {};
        }

        const result = await handle(
          { ...body, http: { method: req.method, headers: req.headers } },
          {
            ...env,
            CONTACT_ALLOW_LOCALHOST: "1",
            CONTACT_DRY_RUN: env.RESEND_API_KEY ? env.CONTACT_DRY_RUN : "1",
          },
        );

        res.statusCode = result.statusCode;
        for (const [key, value] of Object.entries(result.headers || {})) {
          res.setHeader(key, value);
        }
        res.end(JSON.stringify(result.body));
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), contactApiDev()],
  build: {
    target: "esnext",
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        diensten: resolve(root, "diensten/index.html"),
        cncDraaien: resolve(root, "diensten/cnc-draaien/index.html"),
        frezen: resolve(root, "diensten/frezen/index.html"),
        boren: resolve(root, "diensten/boren/index.html"),
        zagen: resolve(root, "diensten/zagen/index.html"),
        brootsen: resolve(root, "diensten/brootsen/index.html"),
        draadTappen: resolve(
          root,
          "diensten/draad-tappen-en-snijden/index.html",
        ),
      },
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
          ui: [
            "@headlessui/react",
            "@heroicons/react",
            "@phosphor-icons/react",
          ],
        },
      },
    },
  },
});
