import { bindings, defineConfig } from "cf/config";

// Production Worker on Cloudflare Workers Static Assets.
// `cf deploy` builds the CRA app, then uploads the Worker plus frontend/build.
// `cf deploy ./frontend/build` is assets-only and cannot run the HTTPS redirect.
export default defineConfig({
  worker: {
    name: "rapidfixpr",
    entrypoint: "./worker/index.js",
    compatibilityDate: "2026-12-28",
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
    },
    assets: {
      notFoundHandling: "single-page-application",
      // Run the Worker on every request so plain HTTP can 301 to HTTPS
      // before Static Assets serve a matching file such as / or /robots.txt.
      runWorkerFirst: true,
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
