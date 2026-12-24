import { defineConfig } from "cf/config";

// Preview Worker on Cloudflare Workers Static Assets (no DNS/domain changes).
// Build: cd frontend && npm ci && npm run build, copy frontend/build -> dist, then: cf deploy ./dist
// SPA fallback matches the Vercel rewrite "/((?!static/)[^.]*)" -> /index.html.
export default defineConfig({
  worker: {
    name: "rapidfixpr-preview",
    compatibilityDate: "2026-12-24",
    assets: { notFoundHandling: "single-page-application" },
  },
});
