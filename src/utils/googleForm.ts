/**
 * Extracts and normalizes a Google Form URL or <iframe> embed snippet
 * into an embeddable Google Forms URL (`?embedded=true`).
 */
export function normalizeGoogleFormUrl(rawInput?: string | null): string | null {
  if (!rawInput) return null;
  let trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Support pasting full <iframe src="..."></iframe> embed HTML
  if (trimmed.toLowerCase().includes('<iframe')) {
    const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
    if (srcMatch?.[1]) {
      trimmed = srcMatch[1].trim();
    }
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();
    const isGoogleFormsHost =
      (host.includes('docs.google.com') && url.pathname.includes('/forms')) ||
      host === 'forms.gle';

    if (!isGoogleFormsHost) return null;

    if (host.includes('docs.google.com')) {
      // Convert /edit or /prefill to /viewform
      url.pathname = url.pathname.replace(/\/(edit|prefill)\/?$/, '/viewform');
      if (!url.searchParams.has('embedded')) {
        url.searchParams.set('embedded', 'true');
      }
    }

    return url.toString();
  } catch {
    return null;
  }
}

export function isValidGoogleFormUrl(rawInput?: string | null): boolean {
  return normalizeGoogleFormUrl(rawInput) !== null;
}
