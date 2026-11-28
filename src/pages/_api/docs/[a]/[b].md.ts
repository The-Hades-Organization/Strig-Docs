import { markdownResponse, pageMarkdown, slugsAtDepth } from '@/lib/markdown';

export const GET = async (req: Request) => {
  const parts = new URL(req.url).pathname.replace(/^\/docs\//, '').replace(/\.md$/, '').split('/');
  return markdownResponse(await pageMarkdown(parts));
};

export const getConfig = async () => ({ render: 'static', staticPaths: slugsAtDepth(2) }) as const;
