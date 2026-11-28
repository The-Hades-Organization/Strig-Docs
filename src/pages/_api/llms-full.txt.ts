import { llmsFullTxt } from '../../lib/llms';

export const GET = async () =>
  new Response(await llmsFullTxt(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });

export const getConfig = async () => ({ render: 'static' }) as const;
