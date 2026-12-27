import { useEffect, useRef, useState } from 'react'
import Beam from './Beam'
import './landing.css'

const examples = [
  [
    'User',
    `{
  "type": "object",
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "name": { "type": "string" },
    "active": { "type": "boolean" }
  },
  "required": ["id", "name"]
}`,
    '{"id": 42, "name": "Ada", "active": true}',
  ],
  [
    'Product',
    `{
  "type": "object",
  "properties": {
    "sku": { "type": "string" },
    "price": { "type": "number", "minimum": 0 }
  },
  "required": ["sku", "price"]
}`,
    '{"sku": "KB", "price": 89}',
  ],
  [
    'Tags',
    `{
  "type": "array",
  "items": { "type": "string" },
  "uniqueItems": true
}`,
    '["node", "web"]',
  ],
]

function Copy({ value }: { value: string }) {
  const [status, set] = useState('')
  return (
    <button
      title="Copy to clipboard"
      aria-label="Copy to clipboard"
      disabled={!value}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          set('Copied')
        } catch {
          set('Copy failed')
        }
        setTimeout(() => set(''), 1500)
      }}
    >
      {status || (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1" />
        </svg>
      )}
    </button>
  )
}

function Source({
  text,
  edit,
}: {
  text: string
  edit?: (text: string) => void
}) {
  const pre = useRef<HTMLPreElement>(null)
  useEffect(() => {
    if (edit || !pre.current) return
    // Open the module at its schema-specific function, below the shared helpers.
    const start = text.indexOf('const _fn =')
    const line = start < 0 ? 0 : text.slice(0, start).split('\n').length - 1
    pre.current.scrollTo(0, line * parseFloat(getComputedStyle(pre.current).lineHeight))
  }, [text, edit])
  const lines = text.split('\n')
  return (
    <div className="source">
      <pre ref={pre} aria-hidden={!!edit} tabIndex={edit ? undefined : 0}>
        {lines.map((line, i) => (
          <div key={i}>
            <i>{i + 1}</i>
            {line
              .split(
                /(\/\/.*|"(?:[^"\\]|\\.)*"|'[^']*'|\b(?:function|if|return|const|export|for|let|type|interface|typeof|true|false|null|\d+)\b)/g,
              )
              .map((s, j) =>
                j % 2 ? (
                  <span
                    key={j}
                    className={
                      s.startsWith('/')
                        ? 'comment'
                        : /^['"]/.test(s)
                          ? line.includes(s + ':')
                            ? 'key'
                            : 'str'
                          : 'kw'
                    }
                  >
                    {s}
                  </span>
                ) : (
                  s
                ),
              )}
            {'\n'}
          </div>
        ))}
      </pre>
      {edit && (
        <textarea
          spellCheck={false}
          wrap="off"
          aria-label="JSON Schema"
          value={text}
          onChange={(e) => edit(e.target.value)}
          onScroll={(e) =>
            pre.current?.scrollTo(
              e.currentTarget.scrollLeft,
              e.currentTarget.scrollTop,
            )
          }
        />
      )}
    </div>
  )
}

type Result = {
  code?: string
  types?: string
  size?: number
  elapsed?: number
  rate?: number
  valid?: boolean
  error?: string
  sampleError?: string
}

function Compiler() {
  const [id, select] = useState(0)
  const [schema, setSchema] = useState(examples[0][1])
  const [sample, setSample] = useState(examples[0][2])
  const [ts, setTs] = useState(false)
  const [result, set] = useState<Result>({})
  const [run, rerun] = useState(0)
  function reset(n: number) {
    select(n)
    setSchema(examples[n][1])
    setSample(examples[n][2])
    refresh()
  }
  function refresh() {
    set({})
    rerun((v) => v + 1)
  }
  useEffect(() => {
    let worker: Worker
    const delay = setTimeout(() => {
      worker = new Worker(new URL('./compiler.worker.ts', import.meta.url), {
        type: 'module',
      })
      worker.postMessage({ schema, sample })
      worker.onmessage = ({ data }) => {
        set((prev) => ({ ...prev, ...data }))
        if (!data.code) stop()
      }
      worker.onerror = () => {
        set({ error: 'Could not load the compiler.' })
        stop()
      }
    }, 240)
    const timeout = setTimeout(() => {
      worker?.terminate()
      set((prev) =>
        prev.code
          ? { ...prev, sampleError: 'Benchmark timed out.' }
          : { error: 'Compilation timed out.' },
      )
    }, 10000)
    function stop() {
      clearTimeout(timeout)
      clearTimeout(delay)
      worker?.terminate()
    }
    return stop
  }, [schema, sample, run])
  const output = (ts ? result.types : result.code) || ''
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([output], { type: 'text/plain' }))
    a.download = 'validator.' + (ts ? 'ts' : 'mjs')
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <section id="compiler">
      <div className="toolbar">
        <h2>
          <b />
          Live compiler
        </h2>
        <select
          aria-label="Example schema"
          value={id}
          onChange={(e) => reset(+e.target.value)}
        >
          {examples.map(([name], i) => (
            <option key={name} value={i}>
              {name} schema
            </option>
          ))}
        </select>
        <button
          title="Reset example"
          aria-label="Reset example"
          onClick={() => reset(id)}
        >
          ↺
        </button>
      </div>
      <div className="panes">
        <div>
          <header>
            <strong>
              <em>{'{ }'}</em> JSON Schema
            </strong>
            <button
              onClick={() => {
                try {
                  setSchema(JSON.stringify(JSON.parse(schema), null, 2))
                } catch {
                  /* parse error shown in output */
                }
              }}
            >
              Format
            </button>
          </header>
          <Source
            text={schema}
            edit={(s) => {
              setSchema(s)
              set({})
            }}
          />
        </div>
        <div>
          <header>
            <button aria-pressed={!ts} onClick={() => setTs(false)}>
              <em>JS</em> JavaScript
            </button>
            <button aria-pressed={ts} onClick={() => setTs(true)}>
              TypeScript
            </button>
            <Copy value={output} />
            <button
              title="Download file"
              aria-label="Download file"
              disabled={!output}
              onClick={download}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5" />
              </svg>
            </button>
          </header>
          {output ? (
            <Source text={output} />
          ) : (
            <p role="status">
              {result.error ||
                (result.code ? 'Type preview unavailable.' : 'Compiling…')}
            </p>
          )}
        </div>
      </div>
      <div className="metrics" aria-live="polite">
        <div>
          Compile time
          <strong>
            {result.elapsed === undefined
              ? '…'
              : result.elapsed === 0
                ? '< 0.1 ms'
                : result.elapsed.toFixed(2) + ' ms'}
          </strong>
        </div>
        <div>
          Module size
          <strong>
            {result.size ? result.size.toLocaleString() + ' B' : '…'}
          </strong>
        </div>
        <div>
          Validations / sec
          <strong>{result.rate?.toLocaleString() || '…'}</strong>
        </div>
        <button onClick={refresh}>Run benchmark ↻</button>
      </div>
      <label>
        Sample JSON
        <input
          value={sample}
          spellCheck={false}
          onChange={(e) => {
            setSample(e.target.value)
            set({})
          }}
        />
        <span role="status">
          {result.sampleError ||
            (result.valid === undefined
              ? ''
              : result.valid
                ? 'Valid'
                : 'Invalid')}
        </span>
      </label>
      <small>
        Measured in this browser. The benchmark calls isValid on the same parsed
        sample for 160 ms. Results vary by device and input.
      </small>
    </section>
  )
}

export default function Landing() {
  return (
    <main className="landing">
      <nav>
        <a className="wordmark" href="/">
          ata
        </a>
        <a href="/docs">Docs</a>
        <a href="/playground">Playground</a>
        <a href="/docs/benchmarks">Benchmarks</a>
        <a href="https://github.com/ata-core/ata-validator">
          <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.22.83 1.22.83.72 1.22 1.87.87 2.33.66.07-.51.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.87.31-1.59.82-2.15-.08-.2-.35-1.02.08-2.12 0 0 .67-.21 2.2.82a7.7 7.7 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.43 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.08-1.88 3.75-3.66 3.95.29.25.54.74.54 1.49v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
          </svg>
          GitHub ↗
        </a>
      </nav>
      <article>
        <Beam />
        <div className="release">
          ata-validator <span>v{__ATA_VERSION__}</span>
        </div>
        <h1>
          Compile JSON Schema
          <br />
          into <span>JavaScript.</span>
        </h1>
        <p>
          Generate standalone validators and TypeScript types at build time. No
          runtime dependencies.
        </p>
        <aside>
          <a href="#compiler">Try compiler ↓</a>
          <div>
            <span>$</span> npm i ata-validator{' '}
            <Copy value="npm i ata-validator" />
          </div>
        </aside>
      </article>
      <Compiler />
      <footer>
        <a href="/docs/quick-start">Quick start ↗</a>
        <a href="/race">Watch the race ↗</a>
        <a href="/overview">Project overview ↗</a>
      </footer>
    </main>
  )
}
