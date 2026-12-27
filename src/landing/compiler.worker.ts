import { Validator, toTypeScript } from 'ata-validator'
import 'ata-validator/codegen'
import { toStandaloneModule } from 'ata-validator/aot'

self.onmessage = async ({ data }) => {
  try {
    const schema = JSON.parse(data.schema)
    if (
      typeof schema !== 'boolean' &&
      (!schema || typeof schema !== 'object' || Array.isArray(schema))
    ) {
      throw new Error('Enter a schema object or a boolean.')
    }
    const start = performance.now()
    const code = toStandaloneModule(new Validator(schema), { format: 'esm' })
    const elapsed = performance.now() - start
    if (!code)
      throw new Error('This schema cannot be compiled to a standalone module.')
    const blob = new Blob([code], { type: 'text/javascript' })
    let types = ''
    try {
      types = toTypeScript(schema, { name: 'Model' })
    } catch {
      /* optional preview */
    }
    self.postMessage({ code, types, elapsed, size: blob.size })
    try {
      const sample = JSON.parse(data.sample)
      const url = URL.createObjectURL(blob)
      try {
        const { isValid } = await import(/* @vite-ignore */ url)
        const valid = isValid(sample)
        let count = 0,
          hits = 0
        const begin = performance.now()
        do {
          for (let i = 0; i < 2048; i++) if (isValid(sample)) hits++
          count += 2048
        } while (performance.now() - begin < 160)
        const rate = Math.round((count * 1000) / (performance.now() - begin))
        if (hits !== (valid ? count : 0)) throw new Error('Inconsistent result')
        self.postMessage({ rate, valid })
      } finally {
        URL.revokeObjectURL(url)
      }
    } catch (error) {
      self.postMessage({ sampleError: String(error) })
    }
  } catch (error) {
    self.postMessage({ error: String(error) })
  }
}
