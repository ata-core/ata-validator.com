import { Link } from 'react-router-dom'
import { DocsCode } from '../../components/DocsCode'

export default function Api() {
  return (
    <>
      <p className="dx-eyebrow">Reference</p>
      <h1>API reference</h1>
      <p className="dx-lede">
        One class covers the runtime surface. The standalone build turns the same schema into a
        module with no imports.
      </p>

      <h2>new Validator(schema, options)</h2>
      <p>
        Normalizes and stores the schema. Compilation happens on the first validating call, not
        here.
      </p>
      <DocsCode lang="js">{`import { Validator } from 'ata-validator'

const v = new Validator(schema, { coerceTypes: true })`}</DocsCode>

      <h3>Options</h3>
      <table className="dx-table">
        <thead>
          <tr><th>Option</th><th>Default</th><th>Effect</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>useDefaults</code></td>
            <td className="dx-num">true</td>
            <td>Fill in <code>default</code> values on absent properties, in place, before validating.</td>
          </tr>
          <tr>
            <td><code>coerceTypes</code></td>
            <td className="dx-num">false</td>
            <td>Convert types in place, so <code>"42"</code> satisfies an integer field.</td>
          </tr>
          <tr>
            <td><code>removeAdditional</code></td>
            <td className="dx-num">false</td>
            <td>Remove properties the schema does not declare.</td>
          </tr>
          <tr>
            <td><code>assertFormat</code></td>
            <td className="dx-num">true</td>
            <td>Treat <code>format</code> as an assertion. Set false to make it an annotation.</td>
          </tr>
          <tr>
            <td><code>richErrors</code></td>
            <td className="dx-num">true</td>
            <td>Include <code>code</code>, <code>expected</code>, <code>received</code> and <code>docUrl</code> on each error.</td>
          </tr>
          <tr>
            <td><code>verbose</code></td>
            <td className="dx-num">false</td>
            <td>Attach <code>parentSchema</code>, <code>schema</code> and <code>data</code> to each error: the schema owning the failing keyword, that keyword's value, and the value the error points at.</td>
          </tr>
          <tr>
            <td><code>formats</code></td>
            <td className="dx-num">none</td>
            <td>Extra format checkers, as a map of name to predicate.</td>
          </tr>
          <tr>
            <td><code>schemas</code></td>
            <td className="dx-num">none</td>
            <td>Other schemas, for cross-document <code>$ref</code> resolution.</td>
          </tr>
          <tr>
            <td><code>source</code></td>
            <td className="dx-num">none</td>
            <td>Schema file path and text, so errors can quote the rule that rejected.</td>
          </tr>
        </tbody>
      </table>

      <h2>Methods</h2>
      <table className="dx-table">
        <thead>
          <tr><th>Method</th><th>Returns</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>validate(data)</code></td>
            <td><code>{'{ valid, errors }'}</code>, with a lazily built error list</td>
          </tr>
          <tr>
            <td><code>isValidObject(data)</code></td>
            <td>Boolean. No result object, no error construction</td>
          </tr>
          <tr>
            <td><code>validateJSON(text)</code></td>
            <td>Same result, from JSON text, with source positions on each error</td>
          </tr>
          <tr>
            <td><code>isValidJSON(text)</code></td>
            <td>Boolean, from JSON text</td>
          </tr>
          <tr>
            <td><code>engine()</code></td>
            <td><code>codegen</code>, <code>closure</code> or <code>interpreter</code></td>
          </tr>
          <tr>
            <td><code>addSchema(schema)</code></td>
            <td>Registers another schema for <code>$ref</code> resolution</td>
          </tr>
          <tr>
            <td><code>isValid(buffer)</code></td>
            <td>Boolean, straight from a Buffer or Uint8Array</td>
          </tr>
          <tr>
            <td><code>countValid(ndjson)</code></td>
            <td>Number of valid lines in an NDJSON buffer</td>
          </tr>
          <tr>
            <td><code>batchIsValid(buffers)</code></td>
            <td>Number of valid buffers in the array</td>
          </tr>
          <tr>
            <td><code>validateAndParse(text)</code></td>
            <td>Validates and returns the parsed value in one pass</td>
          </tr>
        </tbody>
      </table>
      <p className="dx-note">
        These four use the native engine where it is installed. Without it they answer
        through the JavaScript engine with the same result, slower: a 50 byte document takes
        159 ns instead of 112 on Node 25. In a browser, which has no <code>Buffer</code>, they
        throw and name the methods to use instead.
      </p>

      <h2>Rendering</h2>
      <p>
        <code>renderPretty(errors, options)</code> and <code>renderCompact(errors, options)</code>{' '}
        turn an error array into text. Both accept <code>{'{ data }'}</code> to reconstruct a
        frame for object input and <code>{'{ color: false }'}</code> for plain output. See{' '}
        <Link to="/docs/errors">Errors</Link>.
      </p>

      <h2>Validation as the body arrives</h2>
      <p>
        <code>ata-validator/stream</code> validates a JSON array or NDJSON record by record as the
        chunks land, and stops reading at the first record that fails, so a large upload with a
        bad third record is refused after the first chunk rather than after the last byte.
        Memory does not grow with the body. <code>validateStream(v, source)</code> reads a Node
        Readable, a Web ReadableStream or any iterable of chunks; on a Node http request it stops
        reading and drains the rest, so the 400 the handler writes reaches the client.
      </p>
      <DocsCode lang="js">{`import { validateStream } from 'ata-validator/stream'

app.post('/orders/import', async (c) => {
  const r = await validateStream(orders, c.req.raw.body)
  if (!r.valid) return c.json({ record: r.errors[0].record, errors: r.errors[0].errors }, 400)
  return c.json({ imported: r.records })
})`}</DocsCode>
      <p>
        On a 100 MB body of 128,419 order documents with the third one invalid: 517 ms and
        783 MB to read it all, parse and validate, against 13.5 ms and 122 MB, having read 0.1 MB.
        A body that is valid to the end costs the same time and a third of the memory.
      </p>

      <h2>A plan for the page</h2>
      <p>
        <code>tablePlan(schema, options)</code> from <code>ata-validator/ir</code> writes a schema
        as a plan, plain JSON, or returns <code>null</code> where the table backend does not
        cover it. <code>fromPlan(plan)</code> from <code>ata-validator/plan</code> reads one
        back and resolves to a validator with <code>validate(data)</code> and{' '}
        <code>isValid(data)</code>. The reader is 6.2 KB gzipped, 9.0 KB with rich errors, and
        gives the same verdicts, errors and filled defaults as <code>new Validator(schema)</code>{' '}
        on the same ata version, with no code generation, so a server can write each plan once
        and a page can fetch it. Both entries are experimental within 1.x.
      </p>
      <DocsCode lang="js">{`// on the server
import { tablePlan } from 'ata-validator/ir'

const plan = tablePlan(signupSchema)   // Plan, or null

// on the page
import { fromPlan } from 'ata-validator/plan'

const v = await fromPlan(await (await fetch('/plans/signup')).json())
v.isValid(body)
v.validate(body)   // { valid, errors }`}</DocsCode>
      <p>
        The options are <code>richErrors</code>, <code>useDefaults</code> and{' '}
        <code>assertFormat</code>; any other option returns <code>null</code>. On 1.63.1 a plan
        carries types, <code>properties</code>, <code>required</code>,{' '}
        <code>additionalProperties</code>, <code>enum</code>, <code>const</code>, string, number
        and array bounds, <code>format</code>, <code>pattern</code>, nested objects and arrays,
        defaults and <code>dependentRequired</code>; <code>tablePlan</code> returns{' '}
        <code>null</code> for anything else. <code>anyOf</code>, <code>oneOf</code>,{' '}
        <code>patternProperties</code>, <code>propertyNames</code>, <code>contains</code>,{' '}
        <code>dependentSchemas</code> and <code>propertyDependencies</code> are carried in the
        next release.
      </p>

      <h2>One-shot validate</h2>
      <p>
        <code>validate(schema, data)</code> compiles and validates in a single call. Convenient
        for a script, wasteful in a loop, because it cannot reuse the compiled form.
      </p>
      <DocsCode lang="js">{`import { validate } from 'ata-validator'

const r = validate(schema, data)`}</DocsCode>

      <h2>Ahead of time</h2>
      <p>
        <code>toStandaloneModule(schema, options)</code> returns JavaScript source for a schema
        that imports nothing. <code>Validator.bundle(schemas)</code> does the same for several
        schemas at once, and <code>Validator.fromStandalone(module, schema)</code> loads the
        result back into the normal interface.
      </p>
      <DocsCode lang="shell">{`npx ata compile schema.json -o validate.mjs`}</DocsCode>

      <h2>Formats</h2>
      <p>
        Built in: <code>email</code>, <code>date</code>, <code>date-time</code>,{' '}
        <code>time</code>, <code>uri</code>, <code>uri-reference</code>, <code>ipv4</code>,{' '}
        <code>ipv6</code>, <code>uuid</code>, <code>hostname</code>, <code>regex</code>. Add
        your own through the <code>formats</code> option.
      </p>
    </>
  )
}
