/**
 * URL and Clipboard utilities that preserve GitHub Pages subpath hosting
 * (e.g., https://<user>.github.io/<repo>/ or /docs/) as well as domain root.
 */

export function getAppBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  const { origin, pathname } = window.location;
  const cleanPath = pathname.replace(/index\.html$/, '');
  const normalizedPath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
  return `${origin}${normalizedPath}`;
}

export function buildReferralLink(userId: string): string {
  const base = getAppBaseUrl();
  return `${base}?ref=${encodeURIComponent(userId)}`;
}

export function buildCardLink(userId: string): string {
  const base = getAppBaseUrl();
  return `${base}?card=${encodeURIComponent(userId)}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
