# Strig docs

**English** · [Português (Brasil)](README.pt-BR.md)

Documentation site for [Strig](https://github.com/The-Hades-Organization/Strig), a generic Rust
authorization library and policy engine with a policy language in three syntaxes (Blocks, Rules and Actors).

The site is static. It is built with [Waku](https://waku.gg) (React Server Components), MDX through
`fumadocs-mdx`, and `fumadocs-core` for the page tree, table of contents and search index. There is
no `fumadocs-ui`: every component comes from the site's own design system.

The pages under `content/docs` are the documentation of Strig. They describe the released version (1.2.0), and links to files of the Strig repository point to its tag, so update both on a release. A change that is only on `main` of Strig waits for the release that ships it.

If this tool is useful to you, consider leaving a ⭐: it helps other people find it.

## Run it

Requires Node.js 22 or newer.

```sh
npm install
npm run dev       # development server with hot reload
npm run build     # static build into dist/
npm run preview   # serve the build on http://localhost:21331
```

Other scripts: `npm run typecheck` (`tsc --noEmit`) and `npm run lint` (ESLint).

## Layout of the repository

```text
content/docs/        MDX pages and meta.json files that define the page tree
public/fonts/        self-hosted fonts (OFL), with their licenses
src/pages/           routes: home, 404, /docs/*, /design-system, search API, robots.txt, sitemap.xml,
                     llms.txt, llms-full.txt and the /docs/<page>.md files
src/ds/              the design system: components, highlighting, tokens data
src/styles/          tokens.css and the CSS of each area
src/lib/             page source, the page list, site URL and description, code-fence meta plugin
vercel.json          headers for the markdown files and the Vary: Accept header of /docs
scripts/             post-build step that adds the Accept: text/markdown routes to the Vercel output
DESIGN.md            visual rules of the site
PRODUCT.md           audience, purpose and constraints
```

## Markdown for agents

Every page is also served as markdown: `/docs/<page>.md`, `/llms.txt` and `/llms-full.txt`. A request
to `/docs` or `/docs/<page>` with `Accept: text/markdown` gets the markdown of the page, and a browser
keeps getting the HTML (`Vary: Accept`).

On Vercel the HTML of each page is a static file, and the `rewrites` of `vercel.json` run after the
filesystem step, so the file always won. `scripts/vercel-markdown-routes.mjs` runs after `waku build`
and adds the two routes before the filesystem step of `.vercel/output/config.json`. Outside Vercel it
does nothing. The `rewrites` stay in `vercel.json` because, without any, the Vercel CLI misplaces its
404 phase in that file.

## Design system

The design system lives in `src/ds` (components) and `src/styles/tokens.css` (the single source of
colour, type, space, radius, layer and motion tokens, in light and dark). Every component reads those
custom properties. `DESIGN.md` describes the rules, and the `/design-system` page shows every token
and component in both themes.

## Policy language pages

Pages under `content/docs/policy-language` pin the same grant written in Blocks, Rules and Actors
beside the text. Other pages use the same layout without the panel.

## License

MIT. Fonts keep their own licenses in `public/fonts`.
