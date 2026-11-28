import { markdownResponse, pageMarkdown, slugsAtDepth } from '@/lib/markdown';

// `/docs/<slug>.md`, and `/docs/index.md` for the docs home.
export const GET = async (req: Request) => {
  const name = new URL(req.url).pathname.split('/').pop()!.replace(/\.md$/, '');
  return markdownResponse(await pageMarkdown(name === 'index' ? [] : [name]));
};

export const getConfig = async () =>
  ({ render: 'static', staticPaths: ['index', ...slugsAtDepth(1).map((s) => s[0]!)] }) as const;
