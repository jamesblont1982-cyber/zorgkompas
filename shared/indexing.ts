/** Indexing is opt-in: a production runtime AND the exact configured public origin. */
export interface IndexingContext {
  isProduction?: boolean;
  requestOrigin?: string;
}

export function isCanonicalProduction(
  canonicalOrigin: string,
  context: IndexingContext = {}
): boolean {
  if (context.isProduction !== true || !context.requestOrigin) return false;
  try {
    const canonical = new URL(canonicalOrigin);
    const requested = new URL(context.requestOrigin);
    // Reject credentials, paths and other non-origin input rather than normalizing
    // an ambiguous/attacker-controlled value into an indexable public origin.
    return canonical.protocol === "https:"
      && canonical.pathname === "/" && !canonical.search && !canonical.hash
      && !canonical.username && !canonical.password
      && requested.pathname === "/" && !requested.search && !requested.hash
      && !requested.username && !requested.password
      && requested.origin === canonical.origin;
  } catch {
    return false;
  }
}

export function robotsDirectives(
  canonicalOrigin: string,
  context: IndexingContext = {},
  status = 200
): "index, follow" | "noindex, follow" | "noindex, nofollow" {
  if (!isCanonicalProduction(canonicalOrigin, context)) return "noindex, nofollow";
  return status >= 400 ? "noindex, follow" : "index, follow";
}
