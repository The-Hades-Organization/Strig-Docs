import { unstable_notFound } from 'waku/router/server';
import { benchFor } from '../../content/bench/registry';
import { DocPage } from '../../ds/DocPage';
import { Seo } from '../../ds/Seo';
import { assertCategorized } from '@/lib/categories';
import { source } from '@/lib/source';

export default async function DocRoute({ slugs }: { slugs: string[] }) {
  const page = source.getPage(slugs);
  if (!page) unstable_notFound();
  return (
    <>
      <Seo
        title={page.data.title}
        description={page.data.description ?? ''}
        path={page.url}
      />
      <DocPage
      tree={source.getPageTree()}
      url={page.url}
      title={page.data.title}
      description={page.data.description}
      toc={page.data.toc.map((item) => ({ title: item.title, url: item.url, depth: item.depth }))}
      Body={page.data.body}
      bench={benchFor(page.slugs)}
      withSyntaxPanel={page.slugs[0] === 'policy-language'}
      />
    </>
  );
}

export const getConfig = async () => {
  assertCategorized(source.getPages().map((page) => page.url));
  return {
    render: 'static',
    staticPaths: source.generateParams().map((p) => p.slug ?? []),
  } as const;
};
