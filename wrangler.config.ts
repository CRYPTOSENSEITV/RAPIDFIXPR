import { defineWranglerConfig } from "wrangler/experimental-config";

// Build settings for `cf` when it delegates to Wrangler. Runtime Worker settings
// live in cloudflare.config.ts; wrangler.jsonc is the equivalent Wrangler config.
export default defineWranglerConfig({
  assetsDirectory: "./frontend/build",
  uploadSourceMaps: true,
  build: {
    command: "npm ci --prefix frontend && npm run build --prefix frontend",
  },
});
