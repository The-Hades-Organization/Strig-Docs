/** Path of a page's markdown: `/docs/audit` is `/docs/audit.md`, the docs home `/docs/index.md`. */
export const markdownPath = (path: string) => (path === '/docs' ? '/docs/index.md' : `${path}.md`);
