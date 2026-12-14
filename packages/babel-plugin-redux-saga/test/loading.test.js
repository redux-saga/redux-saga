/**
 * Regression test for issue #2723:
 * in async mode (babel-loader uses it) Babel resolves a plugin given by name with the
 * `import` condition and loads it with `import()`, so the ESM entry needs a default export.
 *
 * Runs in a separate Node process: Vitest resolves packages with its own conditions,
 * which would not use the published entry points.
 */
import { describe, test, expect } from 'vitest'
import { execFileSync } from 'child_process'
import path from 'path'

const packageDir = path.join(import.meta.dirname, '..')

function runNode(code) {
  return execFileSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: packageDir,
    encoding: 'utf8',
  }).trim()
}

const transformByName = (method) => `
  import { createRequire } from 'module'
  const babel = createRequire(import.meta.url)('@babel/core')
  const result = await babel.${method}("function* saga() { yield call(fn) }", {
    babelrc: false,
    configFile: false,
    filename: 'file.js',
    plugins: ['babel-plugin-redux-saga'],
  })
  console.log(result.code.includes('@@redux-saga/LOCATION'))
`

describe('loading the plugin (issue #2723)', function () {
  test('the ESM entry has a default export', function () {
    expect(runNode(`const m = await import('babel-plugin-redux-saga'); console.log(typeof m.default)`)).toBe('function')
  })

  test('Babel can load the plugin by name in async mode', function () {
    expect(runNode(transformByName('transformAsync'))).toBe('true')
  })

  test('Babel can load the plugin by name in sync mode', function () {
    expect(runNode(transformByName('transformSync'))).toBe('true')
  })
})
