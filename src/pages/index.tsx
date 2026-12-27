import { Clip } from '../ds/Clip';
import { CodeLines } from '../ds/CodeLines';
import { CopyLine } from '../ds/CopyLine';
import { CourtPanel, type CourtCase } from '../ds/CourtPanel';
import { Exits, type Exit } from '../ds/Exits';
import { Facts, type Fact } from '../ds/Facts';
import { HeadingTwoTone } from '../ds/HeadingTwoTone';
import { Icon, type IconName } from '../ds/icons';
import { LandingHeader } from '../ds/LandingHeader';
import { SwapTabs } from '../ds/Tabs';
import { ThemedImage } from '../ds/ThemedImage';
import {
  FIRST_DECISION,
  POLICY_ACTORS,
  POLICY_BLOCKS,
  POLICY_RULES,
  REQUEST_ALLOW,
  REQUEST_DENY,
} from '../ds/landing-samples';
import { LINKS, NPM_PACKAGE } from '../ds/links';
import { Seo } from '../ds/Seo';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, absoluteUrl } from '../lib/site';

const HOME_TITLE = `${SITE_NAME}: RBAC, ABAC and ReBAC authorization library`;

// Structured data for the home page: the library as a software project.
const JSON_LD = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: SITE_NAME,
  description: SITE_TAGLINE,
  url: absoluteUrl('/'),
  codeRepository: LINKS.github,
  license: 'https://opensource.org/license/mit',
  programmingLanguage: 'Rust',
}).replace(/</g, '\\u003c');

const NO_GRANT = 'No grant here.';

// Both questions were run against strig 1.0.2, and the policy again against 1.2.0, with the same two grants.
const CASES: CourtCase[] = [
  {
    id: 'deny',
    question: 'Invoice d1: denied',
    request: REQUEST_DENY,
    verdict: 'deny',
    reason: (
      <>
        <code>g2</code> denies invoice exports to everyone. A deny that applies wins over any allow.
      </>
    ),
    steps: [
      {
        step: 'org:acme',
        fate: (
          <>
            <code>g1</code> allows <code>document.export</code> to members. Overruled by <code>g2</code>.
          </>
        ),
      },
      { step: 'project:p1', fate: NO_GRANT, quiet: true },
      {
        step: 'doc_type:invoice',
        decides: 'deny',
        fate: (
          <>
            <code>g2</code> denies <code>document.export</code> to anyone. <strong>Decides.</strong>
          </>
        ),
      },
      { step: 'document:d1', fate: NO_GRANT, quiet: true },
    ],
    foot: (
      <>
        Strategy: <code>DenyOverrides</code>, the default. A deny that applies wins at any step.
      </>
    ),
  },
  {
    id: 'allow',
    question: 'Report d2: allowed',
    request: REQUEST_ALLOW,
    verdict: 'allow',
    reason: (
      <>
        <code>g1</code> lets members of <code>acme</code> export documents, and no deny applies.
      </>
    ),
    steps: [
      {
        step: 'org:acme',
        decides: 'allow',
        fate: (
          <>
            <code>g1</code> allows <code>document.export</code> to members. <strong>Decides.</strong>
          </>
        ),
      },
      { step: 'project:p1', fate: NO_GRANT, quiet: true },
      {
        step: 'doc_type:report',
        quiet: true,
        fate: (
          <>
            No grant here. <code>g2</code> covers <code>doc_type:invoice</code> only.
          </>
        ),
      },
      { step: 'document:d2', fate: NO_GRANT, quiet: true },
    ],
    foot: (
      <>
        Strategy: <code>DenyOverrides</code>, the default.
      </>
    ),
  },
];

const SYNTAXES = [
  { id: 'rules', label: 'Rules', code: POLICY_RULES },
  { id: 'blocks', label: 'Blocks', code: POLICY_BLOCKS },
  { id: 'actors', label: 'Actors', code: POLICY_ACTORS },
];

type Shot = { id: string; label: string; icon: IconName; src: string; alt: string; caption: string };

const INSPECTOR_SHOTS: Shot[] = [
  {
    id: 'decision',
    label: 'Evaluation',
    icon: 'circle-check',
    src: '/media/inspector-evaluate',
    alt: 'Strig Inspect: ben is denied document.view on a secret document. Of five grants, no-secret is marked as decisive.',
    caption: 'Every grant, and why it did or didn’t apply. The one that decided is marked.',
  },
  {
    id: 'matrix',
    label: 'Matrix',
    icon: 'panel-top',
    src: '/media/inspector-matrix',
    alt: 'Strig Inspect: a grid of six permissions for four users on one invoice, each marked yes or no.',
    caption: 'Every permission for every user on one resource. Click a cell to see why.',
  },
  {
    id: 'audit',
    label: 'Audit',
    icon: 'shield-check',
    src: '/media/inspector-audit',
    alt: 'Strig Inspect: six audit records with the hash chain intact. The selected decision gets the same answer under the current policy.',
    caption: 'Checks the hash chain for edited or removed records, then runs the decisions recorded in detail again with the current policy.',
  },
];

const FACTS: Fact[] = [
  {
    title: 'Denied by default',
    text: 'If no grant applies, the answer is deny. An allow whose condition can’t be evaluated doesn’t count.',
  },
  {
    title: 'RBAC, ABAC and ReBAC in one policy',
    text: 'Grant access by role, by attributes such as department or time of day, or by relation, such as being an editor of a document.',
  },
  {
    title: 'It runs inside your app',
    text: 'The core makes no network or disk calls. You store users, roles and grants where you like and pass them in.',
  },
];

const EXITS: Exit[] = [
  { href: LINKS.docs, title: 'Docs', text: 'Concepts, guides and the API reference.', icon: 'book-open' },
  { href: LINKS.playground, title: 'Playground', text: 'Edit a policy and see the answers.', icon: 'play' },
  { href: LINKS.github, title: 'GitHub', text: 'Source, issues and changelog.', icon: 'github' },
  { href: LINKS.crate, title: 'crates.io', text: 'The crate, with API docs on docs.rs.', icon: 'external-link' },
  { href: LINKS.npm, title: 'npm', text: 'Node, Bun and the browser.', icon: 'external-link' },
];

export default function HomePage() {
  return (
    <div className="landing">
      <Seo description={SITE_DESCRIPTION} path="/" type="website" fullTitle={HOME_TITLE} />
      {/* Constant JSON built above from site constants: no external input. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <LandingHeader />
      <main id="content" className="landing-wrap">
        <section className="landing-hero" aria-labelledby="landing-title">
          <HeadingTwoTone
            level={1}
            id="landing-title"
            claim="May dave export invoice d1?"
            quiet="No. Strig says which grant decided, and where."
          />
          <CourtPanel cases={CASES} note="Same two grants (rules): g1, g2" />
          <div className="landing-intro">
            <p className="lead">
              Strig is an authorization library for Rust, Node, Bun and the browser. You write rules, called grants, by
              role, attribute or relation. Your app asks, and Strig answers allow or deny with the reason.
            </p>
            <div className="landing-actions">
              <a className="button" data-kind="primary" href={LINKS.getStarted}>
                <Icon name="book-open" size={18} />
                Get started
              </a>
              <a className="button" href={LINKS.playground}>
                <Icon name="play-solid" size={18} />
                Open the playground
              </a>
            </div>
          </div>
        </section>

        <section className="landing-sec landing-two" aria-labelledby="landing-policy">
          <div className="landing-stack">
            <HeadingTwoTone
              level={2}
              id="landing-policy"
              claim="The same grants, written as policy."
              quiet="Pick one of three syntaxes."
            />
            <p>
              This file holds <code>g1</code> and <code>g2</code> from the decision above. Rules puts one statement on
              each line, Blocks spells out every field, and Actors groups grants by who they apply to. All three parse to
              the same policy. <a href={LINKS.syntaxes}>Compare the syntaxes</a>.
            </p>
          </div>
          <SwapTabs
            label="Syntax"
            className="code-frame syntax"
            barClassName="code-tabs"
            aside={<span className="code-frame-file">policy.strig</span>}
            tabs={SYNTAXES.map((syntax) => ({
              id: syntax.id,
              label: syntax.label,
              panel: <CodeLines code={syntax.code} lang={syntax.id} label={`Policy in ${syntax.label}`} />,
            }))}
          />
        </section>

        <section className="landing-sec" aria-labelledby="landing-playground">
          <HeadingTwoTone
            level={2}
            id="landing-playground"
            claim="Edit a policy in your browser."
            quiet="The playground runs the real engine."
          />
          <Clip
            name="/media/playground-tour"
            posterName="/media/playground-poster"
            title="Recording of the playground"
            label="Recording of the playground: choosing a case, reading an allow and a deny, switching syntax, and an unknown permission reported with a hint."
            fallbackHref={LINKS.playground}
            fallbackLabel="Open the playground"
          />
          <p className="landing-note">
            <a href={LINKS.playground}>Try it in the playground</a>. Recorded before 1.0, so it names the old default strategy, <code>most_specific</code>. The default is now{' '}
            <code>deny_overrides</code>.
          </p>
        </section>

        <section className="landing-sec" aria-labelledby="landing-inspect">
          <HeadingTwoTone
            level={2}
            id="landing-inspect"
            claim="Read a decision after the fact."
            quiet="Strig Inspect shows how every grant was judged."
          />
          <SwapTabs
            label="Strig Inspect views"
            className="shots"
            barClassName="swap-bar-ruled"
            tabs={INSPECTOR_SHOTS.map((shot) => ({
              id: shot.id,
              label: shot.label,
              icon: shot.icon,
              panel: (
                <figure className="shot">
                  <div className="shot-frame">
                    <ThemedImage name={shot.src} alt={shot.alt} width={1400} height={750} />
                  </div>
                  <figcaption>{shot.caption}</figcaption>
                </figure>
              ),
            }))}
          />
          <p className="landing-note">
            <a href={LINKS.inspector}>Open Strig Inspect in the browser</a>, with nothing to install, or{' '}
            <a href={LINKS.inspectorDocs}>build the desktop app</a> from source. Captured before 1.0, so the screens name the old default strategy, <code>most_specific</code>.
          </p>
        </section>

        <section className="landing-sec" aria-label="How Strig works">
          <Facts items={FACTS} />
          <p className="landing-note">
            Services that don’t embed the library can ask <a href={LINKS.serverDocs}>strig-server</a> over HTTP. Changes
            to access can go through <a href={LINKS.governanceDocs}>governance rules</a>,{' '}
            <a href={LINKS.approvalsDocs}>approvals</a> and an <a href={LINKS.auditDocs}>audit trail</a>.
          </p>
        </section>

        <section id="install" className="landing-sec landing-two" aria-labelledby="landing-install">
          <div className="landing-stack">
            <HeadingTwoTone
              level={2}
              id="landing-install"
              claim="Install."
              quiet="Rust first, then Node, Bun and the browser."
            />
            <p className="mute">
              The latest version is 1.2.0. Since 1.0, the Rust and npm APIs and the policy language only break in a
              major version, security fixes aside. The <a href={LINKS.changelog}>changelog</a> lists each change.
            </p>
            <p className="mute">
              Needs Rust 1.88 or Node 18.17, or later. There are also{' '}
              <a href={LINKS.getStarted}>Python, Go and JVM packages</a>, still experimental.
            </p>
            <div className="landing-copylines">
              <CopyLine command="cargo add strig --features dsl-fs" icon="terminal" label="cargo" />
              <CopyLine command={`npm install ${NPM_PACKAGE}`} icon="terminal" label="npm" />
            </div>
          </div>
          <div className="landing-stack" data-gap="tight">
            <div className="code-frame">
              <p className="code-frame-cap">
                First decision · Rust<span className="code-frame-file">src/main.rs</span>
              </p>
              <CodeLines code={FIRST_DECISION} lang="rust" label="First decision in Rust, src/main.rs" />
            </div>
            <p className="landing-note">
              Save the policy above as <code>policy.strig</code>, next to <code>Cargo.toml</code>. The program asks about
              invoice d1 and prints the answer with its reason. The <code>dsl-fs</code> feature reads the file.
            </p>
          </div>
        </section>

        <section className="landing-sec" aria-label="Where to go next">
          <Exits items={EXITS} />
        </section>
      </main>
      <footer className="landing-footer">
        <span>Strig · MIT license · Named Themis up to 0.5.0</span>
        <a href={LINKS.github}>GitHub</a>
      </footer>
    </div>
  );
}

export const getConfig = async () => ({ render: 'static' }) as const;
