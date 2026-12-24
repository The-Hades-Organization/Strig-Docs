import { markdownPath } from '../lib/markdown-path';
import { SITE_NAME, SOCIAL_IMAGE, absoluteUrl } from '../lib/site';

type SeoProps = {
  /** Page title without the site suffix; omit to use the site name alone. */
  title?: string;
  /** Whole title, used as is (the home page). Wins over `title`. */
  fullTitle?: string;
  description: string;
  /** Site path, e.g. `/docs/audit`. Becomes the canonical and `og:url`. */
  path: string;
  type?: 'website' | 'article';
};

// Rendered inside a page: React hoists these elements into <head>.
export function Seo({ title, fullTitle, description, path, type = 'article' }: SeoProps) {
  const full = fullTitle ?? (title ? `${title} · ${SITE_NAME}` : SITE_NAME);
  const url = absoluteUrl(path);
  return (
    <>
      <title>{full}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {path.startsWith('/docs') ? (
        <link rel="alternate" type="text/markdown" href={absoluteUrl(markdownPath(path))} />
      ) : null}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={SOCIAL_IMAGE.url} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content={String(SOCIAL_IMAGE.width)} />
      <meta property="og:image:height" content={String(SOCIAL_IMAGE.height)} />
      <meta property="og:image:alt" content={SOCIAL_IMAGE.alt} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={full} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={SOCIAL_IMAGE.url} />
      <meta name="twitter:image:alt" content={SOCIAL_IMAGE.alt} />
      {path === '/' ? (
        // Google Search Console ownership check for strig.vercel.app.
        <meta name="google-site-verification" content="cdi8Lvpn_fmYZAcrkOduSpFz_Xejep20K8IOBgS184w" />
      ) : null}
    </>
  );
}
