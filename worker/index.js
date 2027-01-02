const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);
const SITE_ORIGIN = "https://rapidfixpr.com";
const SPA_ROUTES = new Set(["/", "/privacidad", "/privacy", "/terminos", "/terms"]);
const LEGAL_LANG = {
  "/privacidad": "es",
  "/privacy": "en",
  "/terminos": "es",
  "/terms": "en",
};
const LEGAL_META = {
  "/privacidad": {
    title: "Política de privacidad | Rapidfix PR LLC.",
    description:
      "Cómo Rapidfix PR LLC. trata la información en este sitio: sin formularios, con Cloudflare Web Analytics y sin cookies.",
  },
  "/privacy": {
    title: "Privacy policy | Rapidfix PR LLC.",
    description:
      "How Rapidfix PR LLC. handles information on this site. No forms, Cloudflare Web Analytics, and no cookies.",
  },
  "/terminos": {
    title: "Términos de servicio | Rapidfix PR LLC.",
    description: "Términos de plomería y reparaciones de Rapidfix PR LLC. en Puerto Rico.",
  },
  "/terms": {
    title: "Terms of service | Rapidfix PR LLC.",
    description: "Plumbing and repair terms for Rapidfix PR LLC. in Puerto Rico.",
  },
};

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

function normalizePath(pathname) {
  const trimmed = (pathname || "/").replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

function isSpaRoute(pathname) {
  return SPA_ROUTES.has(normalizePath(pathname));
}

function looksLikeSpaFallback(response) {
  if (response.status === 404) return true;
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  // With SPA handling, a missing path is rewritten to index.html.
  // Known routes are handled before this check. Real files keep their own type.
  return contentType.includes("text/html");
}

function rewriteLegalHtml(response, pathname) {
  const path = normalizePath(pathname);
  const lang = LEGAL_LANG[path];
  if (!lang) return response;

  const canonical = `${SITE_ORIGIN}${path}`;
  const meta = LEGAL_META[path];
  return new HTMLRewriter()
    .on("html", {
      element(element) {
        element.setAttribute("lang", lang);
      },
    })
    .on("title", {
      element(element) {
        element.setInnerContent(meta.title);
      },
    })
    .on('meta[name="description"]', {
      element(element) {
        element.setAttribute("content", meta.description);
      },
    })
    .on('meta[property="og:title"]', {
      element(element) {
        element.setAttribute("content", meta.title);
      },
    })
    .on('meta[property="og:description"]', {
      element(element) {
        element.setAttribute("content", meta.description);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(element) {
        element.setAttribute("content", meta.title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(element) {
        element.setAttribute("content", meta.description);
      },
    })
    .on('link[rel="canonical"]', {
      element(element) {
        element.setAttribute("href", canonical);
      },
    })
    .on('meta[property="og:url"]', {
      element(element) {
        element.setAttribute("content", canonical);
      },
    })
    .transform(response);
}

async function notFoundResponse(request, env) {
  const page = await env.ASSETS.fetch(new URL("/404.html", request.url));
  const headers = new Headers(page.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  return new Response(page.body, {
    status: 404,
    statusText: "Not Found",
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Local Worker preview uses HTTP. Production hosts must upgrade to HTTPS.
    if (isHttpRequest(request, url) && !isLocalPreview(request, url)) {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    if (isSpaRoute(url.pathname)) {
      const page = await env.ASSETS.fetch(request);
      return rewriteLegalHtml(page, url.pathname);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (looksLikeSpaFallback(assetResponse)) {
      return notFoundResponse(request, env);
    }
    return assetResponse;
  },
};
