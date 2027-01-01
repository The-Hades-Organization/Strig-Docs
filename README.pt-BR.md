# Documentação do Strig

[English](README.md) · **Português (Brasil)**

Site de documentação do [Strig](https://github.com/The-Hades-Organization/Strig), uma biblioteca de autorização e motor de políticas genérico em Rust, com uma linguagem de política em três sintaxes (Blocks, Rules e Actors).

O site é estático. É feito com [Waku](https://waku.gg) (React Server Components), MDX pelo `fumadocs-mdx` e `fumadocs-core` para a árvore de páginas, o sumário e o índice de busca. Não há `fumadocs-ui`: todos os componentes vêm do design system do próprio site.

As páginas em `content/docs` são a documentação do Strig, em inglês. Elas descrevem a versão publicada (1.2.0), e os links para arquivos do repositório do Strig apontam para a tag dela: atualize os dois a cada versão. Uma mudança que só está na `main` do Strig espera a versão que a publica.

Se esta ferramenta foi útil para você, considere deixar uma ⭐: ajuda outras pessoas a encontrá-la.

## Como rodar

Precisa do Node.js 22 ou mais novo.

```sh
npm install
npm run dev       # servidor de desenvolvimento com recarga automática
npm run build     # gera o site estático em dist/
npm run preview   # serve o resultado em http://localhost:21331
```

Outros scripts: `npm run typecheck` (`tsc --noEmit`) e `npm run lint` (ESLint).

## Estrutura do repositório

```text
content/docs/        páginas MDX e os meta.json que definem a árvore de páginas
public/fonts/        fontes servidas pelo próprio site (OFL), com as licenças
src/pages/           rotas: início, 404, /docs/*, /design-system, API de busca, robots.txt, sitemap.xml,
                     llms.txt, llms-full.txt e os arquivos /docs/<página>.md
src/ds/              o design system: componentes, realce de código, dados dos tokens
src/styles/          tokens.css e o CSS de cada área
src/lib/             fonte das páginas, lista de páginas, URL e descrição do site, plugin de metadados
                     dos blocos de código
vercel.json          cabeçalhos dos arquivos markdown e o Vary: Accept de /docs
scripts/             etapa pós-build que acrescenta as rotas de Accept: text/markdown à saída da Vercel
DESIGN.md            regras visuais do site
PRODUCT.md           público, propósito e restrições
```

## Markdown para agentes

Toda página também é servida em markdown: `/docs/<página>.md`, `/llms.txt` e `/llms-full.txt`. Um pedido a `/docs` ou `/docs/<página>` com `Accept: text/markdown` recebe o markdown da página, e o navegador continua recebendo o HTML (`Vary: Accept`).

Na Vercel, o HTML de cada página é um arquivo estático, e os `rewrites` do `vercel.json` rodam depois da etapa de arquivos, então o arquivo sempre ganhava. O `scripts/vercel-markdown-routes.mjs` roda depois do `waku build` e põe as duas rotas antes da etapa de arquivos no `.vercel/output/config.json`. Fora da Vercel, ele não faz nada. Os `rewrites` continuam no `vercel.json` porque, sem nenhum, a CLI da Vercel põe a fase de 404 desse arquivo no lugar errado.

## Design system

O design system fica em `src/ds` (componentes) e em `src/styles/tokens.css` (a única fonte dos tokens de cor, tipografia, espaço, raio, camada e movimento, nos temas claro e escuro). Todos os componentes leem essas propriedades. O `DESIGN.md` descreve as regras, e a página `/design-system` mostra cada token e componente nos dois temas.

## Páginas da linguagem de política

As páginas em `content/docs/policy-language` mantêm ao lado do texto a mesma concessão escrita em Blocks, Rules e Actors. As outras páginas usam o mesmo layout, sem o painel.

## Licença

MIT. As fontes mantêm as próprias licenças em `public/fonts`.
