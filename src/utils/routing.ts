export const KNOWN_ROUTES = [
  "/",
  "/services",
  "/end-of-lease-cleaning-canberra",
  "/carpet-cleaning-canberra",
  "/house-cleaning-canberra",
  "/commercial-cleaning-canberra",
  "/about",
  "/blog",
  "/end-of-lease-cleaning-checklist",
  "/how-often-steam-clean-carpets",
  "/tile-and-grout-cleaning",
  "/reviews",
  "/contact",
  "/privacy",
] as const;

export type KnownRoute = (typeof KNOWN_ROUTES)[number];

const SUB_ROUTES = KNOWN_ROUTES.filter((r): r is Exclude<KnownRoute, "/"> => r !== "/");

const ROUTE_TITLES: Record<KnownRoute, string> = {
  "/": "Canberra Pro Cleaners | End of Lease, Carpet & House Cleaning Canberra",
  "/services": "Cleaning Services in Canberra | Canberra Pro Cleaners",
  "/end-of-lease-cleaning-canberra":
    "End of Lease Cleaning in Canberra | Bond Back Guarantee | Canberra Pro Cleaners",
  "/carpet-cleaning-canberra":
    "Carpet Steam Cleaning in Canberra | From $115 | Canberra Pro Cleaners",
  "/house-cleaning-canberra": "House Cleaning in Canberra | Canberra Pro Cleaners",
  "/commercial-cleaning-canberra":
    "Office & Commercial Cleaning in Canberra | Canberra Pro Cleaners",
  "/about": "About Us | Canberra Pro Cleaners",
  "/blog": "Cleaning Tips & Advice Blog | Canberra Pro Cleaners",
  "/end-of-lease-cleaning-checklist":
    "End of Lease Cleaning Checklist | Canberra Pro Cleaners",
  "/how-often-steam-clean-carpets":
    "How Often Should You Steam Clean Carpets? | Canberra Pro Cleaners",
  "/tile-and-grout-cleaning":
    "Why Tile and Grout Cleaning Is Worth It | Canberra Pro Cleaners",
  "/reviews": "Customer Reviews | Canberra Pro Cleaners",
  "/contact": "Contact & Free Quote | Canberra Pro Cleaners",
  "/privacy": "Privacy Policy | Canberra Pro Cleaners",
};

/**
 * Normalizes a raw path segment (strips trailing slashes and .html suffix).
 */
export function normalizePathString(raw: string): string {
  let clean = (raw || "/").trim();
  if (!clean.startsWith("/")) {
    clean = `/${clean}`;
  }
  clean = clean.replace(/\/{2,}/g, "/");
  if (clean.endsWith("/index.html")) {
    clean = clean.slice(0, -"/index.html".length) || "/";
  } else if (clean.endsWith(".html")) {
    clean = clean.slice(0, -".html".length) || "/";
  }
  if (clean.length > 1 && clean.endsWith("/")) {
    clean = clean.slice(0, -1);
  }
  return clean || "/";
}

/**
 * Extracts both the hosting base prefix (e.g. "" on root or "/repo-name" on GitHub Pages)
 * and the normalized application route (e.g. "/services", "/").
 */
export function resolveBaseAndRoute(
  pathname: string,
  search = "",
  hash = ""
): { basePrefix: string; route: KnownRoute } {
  const params = new URLSearchParams(search);
  const redirectedPath = params.get("p");

  let normalizedPathname = normalizePathString(pathname);
  let basePrefix = "";

  // Check if pathname matches or ends with any known sub-route (supports /repo-name/services)
  for (const route of SUB_ROUTES) {
    if (normalizedPathname === route) {
      return { basePrefix: "", route };
    }
    if (normalizedPathname.endsWith(route)) {
      const prefix = normalizedPathname.slice(0, -route.length);
      return { basePrefix: prefix, route };
    }
  }

  // Otherwise, if pathname is non-root (e.g. "/canberra-pro-cleaners" on GitHub Pages root)
  if (normalizedPathname !== "/") {
    basePrefix = normalizedPathname;
  }

  // Handle ?p=/route from 404.html redirect or hash routing (#/route)
  const candidate = redirectedPath
    ? normalizePathString(redirectedPath)
    : hash.startsWith("#/")
      ? normalizePathString(hash.slice(1))
      : "/";

  for (const route of KNOWN_ROUTES) {
    if (candidate === route) {
      return { basePrefix, route };
    }
  }

  return { basePrefix, route: "/" };
}

export function buildAppUrl(basePrefix: string, pathWithHash: string): string {
  const [rawPath, hashPart] = pathWithHash.split("#");
  const normalized = normalizePathString(rawPath || "/");
  const fullPath =
    normalized === "/"
      ? basePrefix
        ? `${basePrefix}/`
        : "/"
      : `${basePrefix}${normalized}`;
  return hashPart ? `${fullPath}#${hashPart}` : fullPath;
}

export function getRouteTitle(route: KnownRoute): string {
  return ROUTE_TITLES[route] || ROUTE_TITLES["/"];
}
