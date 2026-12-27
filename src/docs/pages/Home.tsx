import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DocsCode } from '../../components/DocsCode'

const SUITE = [
  { dialect: 'Draft 2020-12', score: '1302 / 1302' },
  { dialect: 'Draft 2019-09', score: '1261 / 1261' },
  { dialect: 'Draft 7', score: '929 / 929' },
  { dialect: 'Draft 6', score: '841 / 841' },
  { dialect: 'Draft 4', score: '618 / 618' },
  { dialect: 'JSON Schema v1', score: '1135 / 1135' },
]

// Projects whose code depends on ata, from GitHub's dependency graph, plus the
// framework that lists the plugin. Each line says what the project does with
// it, checked against the project's own code; nothing here claims an
// endorsement. Socket lists ata as a devDependency: it runs in their repository
// tooling, not in the packages they publish, and the line says so. Trendyol's use
// is in internal code, so its line rests on the maintainer, who works there.
const USED_BY: { name: string; href: string; what: string; logo?: string; mono?: string }[] = [
  {
    name: 'Trendyol',
    href: 'https://github.com/Trendyol',
    logo: '/refs/trendyol.jpg',
    what: 'Validates configuration with ata in Puzzle, its internal config tooling.',
  },
  {
    name: 'Socket',
    href: 'https://github.com/SocketDev/socket-cli',
    logo: '/refs/socket.png',
    what: 'Uses ata, compiled ahead of time, in the shared build tooling of its repositories.',
  },
  {
    name: 'Fastify',
    href: 'https://fastify.dev/ecosystem/',
    logo: '/refs/fastify.png',
    what: 'Lists the fastify-ata plugin in its ecosystem.',
  },
  {
    name: 'react-jsonschema-form',
    href: 'https://github.com/rjsf-team/react-jsonschema-form',
    logo: '/refs/rjsf.png',
    what: 'Ships an ata validator in its main repository, runtime and precompiled.',
  },
  {
    name: 'JollyPixel',
    href: 'https://github.com/JollyPixel/editor',
    logo: '/refs/jollypixel.jpg',
    what: 'Parses and validates JSON on its back end with ata, compiled ahead of time.',
  },
  {
    name: 'better-drizzle',
    href: 'https://github.com/almeidazs/better-drizzle',
    mono: 'bd',
    what: 'Ships an ata plugin for queries and rows.',
  },
  {
    name: 'svelte-jsonschema-form',
    href: 'https://github.com/x0k/svelte-jsonschema-form',
    mono: 'sj',
    what: 'Publishes an ata validator package, runtime and precompiled.',
  },
]

const COST = [
  { what: 'Accept a typical route body', value: '42.9 ns' },
  { what: 'Reject it, verdict only', value: '28.6 ns' },
  { what: 'Ten route schemas ready at startup', value: '0.08 ms' },
  { what: 'Compiled validator in a bundle, gzipped', value: '3.2 KB' },
]

// Read live from the two OpenSSF services, so the page never states a level or a
// score they no longer report. Until they answer, or if they do not, the row
// names the check and links to it without a figure.
function useLive<T>(url: string, pick: (j: unknown) => T | undefined): T | undefined {
  const [v, setV] = useState<T | undefined>(undefined)
  useEffect(() => {
    if (typeof fetch !== 'function') return
    let alive = true
    fetch(url).then((r) => (r.ok ? r.json() : null)).then((j) => { if (alive && j) setV(pick(j)) }).catch(() => {})
    return () => { alive = false }
  }, [url, pick])
  return v
}

const badgeLevel = (j: unknown) =>
  j && typeof j === 'object' && 'badge_level' in j && typeof j.badge_level === 'string' ? j.badge_level : undefined
const scoreValue = (j: unknown) =>
  j && typeof j === 'object' && 'score' in j && typeof j.score === 'number' ? j.score : undefined

export default function Home() {
  const level = useLive<string>('https://www.bestpractices.dev/projects/15196.json', badgeLevel)
  const score = useLive<number>('https://api.scorecard.dev/projects/github.com/ata-core/ata-validator', scoreValue)
  return (
    <>
      <header className="dx-hero">
        <p className="dx-hero-mark">ata</p>
        <h1>A JSON Schema validator that runs where code generation is blocked</h1>
        <p className="dx-lede">
          It compiles your schema into a plain function for speed, and falls back to a complete
          interpreted engine where <code>new Function</code> is refused, on an edge runtime or
          under a strict Content-Security-Policy. Both engines give the same answers, at 100% of
          the official suite in either mode, and a failing document still points at the line that
          broke it.
        </p>

        <DocsCode lang="shell">{`npm install ata-validator`}</DocsCode>

        <DocsCode lang="js">{`// npm install ata-validator
import { Validator } from 'ata-validator'

const v = new Validator({
  type: 'object',
  required: ['id', 'email'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    email: { type: 'string', format: 'email' }
  }
})

v.validate({ id: 42, email: 'a@b.co' })   // { valid: true, errors: [] }`}</DocsCode>

        <div className="dx-hero-actions">
          <Link className="dx-btn dx-btn-primary" to="/docs/quick-start">Get started</Link>
          <Link className="dx-btn" to="/playground">Playground</Link>
          <a
            className="dx-btn"
            href="https://github.com/ata-core/ata-validator"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </header>

      <h2 className="dx-usedby-title">Who uses <span className="dx-wordmark">ata</span></h2>
      <ul className="dx-usedby">
        {USED_BY.map((u) => (
          <li key={u.name}>
            <a href={u.href} target="_blank" rel="noopener noreferrer">
              {u.logo
                ? <img src={u.logo} alt="" width={40} height={40} loading="lazy" />
                : <span className="dx-usedby-mono" aria-hidden="true">{u.mono}</span>}
              <span className="dx-usedby-text">
                <strong>{u.name}</strong>
                <span>{u.what}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p>
        The <code>fastify-ata</code> plugin wires ata into Fastify with the framework's own
        defaults, and <code>@ata-project/unplugin</code>, whose Vite entry is{' '}
        <code>ata-vite</code>, compiles schemas during a build, and zod, valibot and TypeBox
        modules with them, so the bundle carries validation functions and no compiler.{' '}
        <Link to="/docs/integrations">See the integrations</Link>.
      </p>

      <figure className="dx-quote">
        <img src="/refs/jollypixel.jpg" alt="JollyPixel" width={44} height={44} loading="lazy" />
        <div>
          <blockquote>
            On the JollyPixel back end I use ata instead of AJV for parsing and validating JSON,
            with AOT pre-compilation for performance and type inference from the schema.
          </blockquote>
          <figcaption>
            Thomas Gentilhomme, on{' '}
            <a href="https://github.com/fraxken" rel="noreferrer">building JollyPixel</a>
          </figcaption>
        </div>
      </figure>

      <h2>When it fails</h2>
      <p>
        Pass the JSON text rather than a parsed object and every error carries the line and
        column it came from. The renderers turn that into something a person can act on.
      </p>
      <DocsCode lang="plain">{`error[ATA6001]: expected one of ["dev", "prod"], found "prd"
  --> input:4:11  (body.mode)
   |
  4 |   "mode": "prd"
   |           ^^^^^  found "prd"
   |
   = help: did you mean \`prod\`?
   = note: see https://ata-validator.com/e/ATA6001`}</DocsCode>
      <p>
        The list behind that output is ordinary data: stable codes, JSON pointers, the expected
        and received values. Rendering is opt in, so a service that only returns a status code
        never pays for it. <Link to="/docs/errors">Read about errors</Link>.
      </p>

      <h2>What you get</h2>
      <ul>
        <li>
          <strong>Six dialects.</strong> Draft 2020-12, 2019-09, draft 7, draft 6, draft 4 and
          the JSON Schema v1 dialect, each at the full official suite count.
        </li>
        <li>
          <strong>No required binaries.</strong> The default install is pure JavaScript. A
          native engine is optional and accelerates the buffer APIs where it is present.
        </li>
        <li>
          <strong>Works where code generation is blocked.</strong> Under a policy that forbids{' '}
          <code>new Function</code>, schemas run on an interpreter with the same results, and
          the whole suite is tested in that mode.
        </li>
        <li>
          <strong>Types from the schema.</strong> <code>defineSchema</code> and{' '}
          <code>Infer&lt;S&gt;</code> give the static type without a second declaration.
        </li>
        <li>
          <strong>A build step when you want one.</strong> <code>ata compile</code> emits a
          standalone module that imports nothing at all.
        </li>
        <li>
          <strong>Validation as the body arrives.</strong> <code>ata-validator/stream</code>{' '}
          checks a JSON array or NDJSON record by record and stops at the first bad one, so
          memory does not grow with the upload.
        </li>
        <li>
          <strong>A plan for the page.</strong> A server writes a schema as a plan once, and
          the page reads it with <code>fromPlan</code> from <code>ata-validator/plan</code>, a
          6.2 KB gzipped reader with the same verdicts, errors and filled defaults as{' '}
          <code>new Validator(schema)</code>.
        </li>
        <li>
          <strong>Schemas written in zod, valibot or TypeBox.</strong> The bundler plugin
          compiles those modules at build time too, so the page keeps the library it writes
          schemas in and ships neither it nor a validator runtime.
        </li>
      </ul>

      <h2>Measured, not estimated</h2>
      <p>
        Every figure here comes from a run that anyone can repeat. The suite figures come from{' '}
        <code>npm run test:suite</code> and hold with code generation blocked.
      </p>

      <table className="dx-table">
        <thead>
          <tr><th>Dialect</th><th>Official suite</th></tr>
        </thead>
        <tbody>
          {SUITE.map((r) => (
            <tr key={r.dialect}>
              <td>{r.dialect}</td>
              <td className="dx-num">{r.score}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="dx-table">
        <thead>
          <tr><th>Cost</th><th>Measured</th></tr>
        </thead>
        <tbody>
          {COST.map((r) => (
            <tr key={r.what}>
              <td>{r.what}</td>
              <td className="dx-num">{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="dx-note">
        Medians of interleaved runs on one laptop, on a signup body with a nested object.
        Yours will differ with hardware and schema.{' '}
<Link to="/docs/benchmarks">See the benchmarks</Link>.
      </p>

      <h2 className="dx-sec-title">
        Supply chain
        <a href="https://www.bestpractices.dev/projects/15196" target="_blank" rel="noopener noreferrer" aria-label="OpenSSF Best Practices">
          <img src="/openssf-best-practices.svg" alt="" width={40} height={40} />
        </a>
      </h2>
      <table className="dx-table">
        <thead>
          <tr><th>Check</th><th>Status</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><a href="https://www.bestpractices.dev/projects/15196" target="_blank" rel="noopener noreferrer">OpenSSF Best Practices</a></td>
            <td className="dx-num">{level ?? 'view'}</td>
          </tr>
          <tr>
            <td><a href="https://scorecard.dev/viewer/?uri=github.com/ata-core/ata-validator" target="_blank" rel="noopener noreferrer">OpenSSF Scorecard</a></td>
            <td className="dx-num">{typeof score === 'number' ? `${score.toFixed(1)} / 10` : 'view'}</td>
          </tr>
          <tr>
            <td><a href="https://www.npmjs.com/package/ata-validator#provenance" target="_blank" rel="noopener noreferrer">npm provenance</a></td>
            <td className="dx-num">every release, published from CI</td>
          </tr>
          <tr>
            <td><a href="https://github.com/ata-core/ata-validator/security" target="_blank" rel="noopener noreferrer">CodeQL</a></td>
            <td className="dx-num">every push</td>
          </tr>
          <tr>
            <td><a href="https://github.com/ata-core/ata-validator/security/advisories/new" target="_blank" rel="noopener noreferrer">Vulnerability reports</a></td>
            <td className="dx-num">private, through GitHub</td>
          </tr>
        </tbody>
      </table>

      <h2>Start here</h2>
      <p>
        <Link to="/docs/quick-start">Quick start</Link> takes about a minute.{' '}
        <Link to="/docs">Introduction</Link> explains the shape of the library, and{' '}
        <Link to="/docs/api">API reference</Link> lists everything it exposes.
      </p>
    </>
  )
}
