// The site's public identity, in one place. Change SITE_URL to move domains:
// canonical links, Open Graph URLs, the sitemap and robots.txt all follow it.
export const SITE_URL = 'https://strig.vercel.app';
export const SITE_NAME = 'Strig';
export const SITE_LOCALE = 'en';

// Short description of the library (home title line, social cards).
export const SITE_TAGLINE =
  'Authorization library: RBAC, ABAC and ReBAC in one decision engine for Rust, Node, Bun, browser, Python, Go and JVM, with governance and audit.';

// Long description: the home page's meta description.
export const SITE_DESCRIPTION =
  'Open-source authorization library for Rust, Node, Bun, the browser, Python, Go and the JVM. RBAC, ABAC and ReBAC in one engine, with the reason for each decision.';

/** Absolute URL for a site path such as `/docs/audit` (or `/` for the home). */
export function absoluteUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return clean === '/' ? `${SITE_URL}/` : `${SITE_URL}${clean.replace(/\/+$/, '')}`;
}

// Link preview image, copied from assets/social-preview.png of the Strig repository.
export const SOCIAL_IMAGE = {
  url: absoluteUrl('/social-preview.png'),
  width: 1280,
  height: 640,
  alt: 'Strig: who can do what, and why. RBAC, ABAC and ReBAC, one decision engine for Rust.',
};
