import { loader } from 'fumadocs-core/source';
import { defineDocs } from 'fumadocs-mdx/macro';

import { MARKDOWN_COMPONENTS } from './markdown-components';

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    // The markdown behind the .md routes and llms-full.txt. Site components stay
    // placeholders here and become plain markdown in src/lib/markdown.ts.
    postprocess: {
      includeProcessedMarkdown: {
        headingIds: false,
        output: 'string',
        mdxAsPlaceholder: MARKDOWN_COMPONENTS,
      },
    },
  },
});

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
});
