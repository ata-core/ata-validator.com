import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import Landing from './Landing'

test('the landing page exposes the compiler and links to the project overview', () => {
  const html = renderToStaticMarkup(<Landing />)
  expect(html).toContain('href="#compiler"')
  expect(html).toContain('id="compiler"')
  expect(html).toContain('aria-label="JSON Schema"')
  expect(html).toContain('href="/overview"')
})
