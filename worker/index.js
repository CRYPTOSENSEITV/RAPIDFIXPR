const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

function firstHeaderValue(value) {
  return value ? value.split(",")[0].trim().toLowerCase() : "";
}

function visitorScheme(request) {
  const cfVisitor = request.headers.get("cf-visitor");
  if (!cfVisitor) return "";
  try {
    const parsed = JSON.parse(cfVisitor);
    return typeof parsed.scheme === "string" ? parsed.scheme.toLowerCase() : "";
  } catch {
    return "";
  }
}

function isHttpRequest(request, url) {
  if (url.protocol === "http:") return true;
  if (firstHeaderValue(request.headers.get("x-forwarded-proto")) === "http") return true;
  return visitorScheme(request) === "http";
}

function isLocalHost(hostname) {
  return LOCAL_HOSTS.has(hostname);
}

function isLoopbackAddress(value) {
  return value === "127.0.0.1" || value === "::1" || value === "[::1]";
}

function isLocalPreview(request, url) {
  if (isLocalHost(url.hostname)) return true;
  // Wrangler local preview rewrites Host to the first Custom Domain, so the
  // loopback connecting IP is what still identifies `wrangler dev`.
  return isLoopbackAddress(request.headers.get("cf-connecting-ip"));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Local Worker preview uses HTTP. Production hosts must upgrade to HTTPS.
    if (isHttpRequest(request, url) && !isLocalPreview(request, url)) {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
