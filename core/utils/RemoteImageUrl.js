const BLOCKED_HOSTNAMES = new Set(["localhost", "localhost.localdomain", "metadata.google.internal"]);

/**
 * Reject URLs that point somewhere internal. The bot fetches user-supplied image
 * URLs (guild avatar/banner), so without this a guild admin can make it issue
 * requests to loopback, link-local metadata services or LAN hosts (SSRF).
 *
 * Only literal addresses and obvious internal names are blocked; resolution is
 * left to the network stack, so split-horizon names for a self-hosted Fluxer
 * still work.
 *
 * @param {string} url
 * @returns {string | undefined} error message, or undefined when the URL is acceptable
 */
export function checkRemoteImageUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return "That is not a valid image URL.";
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "That is not a valid image URL.";
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (BLOCKED_HOSTNAMES.has(host) || /\.(local|internal|lan|localhost)$/.test(host)) {
    return "That URL points to a local address, which is not allowed.";
  }
  if (isBlockedAddress(host)) {
    return "That URL points to a local address, which is not allowed.";
  }
  return undefined;
}

/**
 * @param {string} host
 * @returns {boolean}
 */
function isBlockedAddress(host) {
  if (host.includes(":")) {
    // IPv6: loopback, unspecified, unique-local (fc00::/7), link-local (fe80::/10)
    return (
      host === "::1" ||
      host === "::" ||
      /^f[cd][0-9a-f]{2}:/.test(host) ||
      /^fe[89ab][0-9a-f]:/.test(host) ||
      host.endsWith("::1")
    );
  }
  const parts = host.split(".");
  if (parts.length !== 4 || parts.some(p => !/^\d{1,3}$/.test(p))) return false;
  const [a, b] = parts.map(Number);
  if (parts.some(p => Number(p) > 255)) return false;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) // CGNAT
  );
}

/**
 * Fetch a remote image with every hop re-validated, so a redirect cannot smuggle
 * the request to an internal address.
 *
 * @param {string} url
 * @param {{ maxRedirects?: number, timeoutMs?: number }} [options]
 * @returns {Promise<Response>}
 */
export async function fetchRemoteImage(url, { maxRedirects = 3, timeoutMs = 15000 } = {}) {
  let current = url;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    const invalid = checkRemoteImageUrl(current);
    if (invalid) throw new Error(invalid);
    const res = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) return res;
      current = new URL(location, current).toString();
      continue;
    }
    return res;
  }
  throw new Error("Too many redirects.");
}

export default checkRemoteImageUrl;
