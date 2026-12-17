import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { applyMiddleware, createStore } from 'redux'
import createSagaMiddleware from 'redux-saga'
import { call, race, select, take } from 'redux-saga/effects'
import sagaMonitor from '@redux-saga/simple-saga-monitor'

let store
let middleware

beforeEach(() => {
  middleware = createSagaMiddleware({ sagaMonitor })
  store = createStore(() => ({}), applyMiddleware(middleware))
})

afterEach(() => {
  vi.restoreAllMocks()
})

// Prints the monitor log and returns its lines. The monitor keeps one log for the whole
// module, so every test uses its own action types and looks up lines by them.
function getLogLines() {
  const lines = []
  const record = (...args) => lines.push(args.map(String).join(' '))
  for (const method of ['log', 'error', 'group']) {
    vi.spyOn(console, method).mockImplementation(record)
  }
  vi.spyOn(console, 'groupEnd').mockImplementation(() => {})
  globalThis.$$LogSagas()
  vi.restoreAllMocks()
  return lines
}

function lineOf(lines, text) {
  const matches = lines.filter((line) => line.includes(text))
  expect(matches).toHaveLength(1)
  return matches[0]
}

const winnerMark = (line) => (line.startsWith('✓ ') ? '✓' : line.startsWith('✘ ') ? '✘' : null)

test('marks the winner of an array race', () => {
  middleware.run(function* () {
    yield race([take('ARRAY_RACE_A'), take('ARRAY_RACE_B'), take('ARRAY_RACE_C')])
  })
  store.dispatch({ type: 'ARRAY_RACE_B' })

  const lines = getLogLines()
  expect(winnerMark(lineOf(lines, 'ARRAY_RACE_A'))).toBe(null)
  expect(winnerMark(lineOf(lines, 'ARRAY_RACE_B'))).toBe('✓')
  expect(winnerMark(lineOf(lines, 'ARRAY_RACE_C'))).toBe(null)
})

test('marks the winner of an array race that resolves with undefined', async () => {
  const returnsUndefined = () => Promise.resolve(undefined)
  middleware.run(function* () {
    yield race([take('UNDEFINED_RACE_A'), call(returnsUndefined)])
  })
  await Promise.resolve()

  const lines = getLogLines()
  expect(winnerMark(lineOf(lines, 'UNDEFINED_RACE_A'))).toBe(null)
  expect(winnerMark(lineOf(lines, 'returnsUndefined'))).toBe('✓')
})

test('marks the winner of an object race', () => {
  middleware.run(function* () {
    yield race({ first: take('OBJECT_RACE_A'), second: take('OBJECT_RACE_B') })
  })
  store.dispatch({ type: 'OBJECT_RACE_B' })

  const lines = getLogLines()
  expect(winnerMark(lineOf(lines, 'OBJECT_RACE_A'))).toBe(null)
  expect(winnerMark(lineOf(lines, 'OBJECT_RACE_B'))).toBe('✓')
})

test('marks the winner of a race that settles synchronously', () => {
  const selectSomething = () => 'selected'
  middleware.run(function* () {
    yield race([select(selectSomething), take('SYNC_RACE_A')])
  })

  const lines = getLogLines()
  expect(winnerMark(lineOf(lines, 'selectSomething'))).toBe('✓')
  expect(lines.some((line) => line.includes('SYNC_RACE_A'))).toBe(false)
})

test('marks the child that rejected a race', async () => {
  const rejects = () => Promise.reject(new Error('race failed'))
  middleware.run(function* () {
    try {
      yield race({ waiting: take('REJECTED_RACE_A'), failing: call(rejects) })
    } catch (e) {
      // handled
    }
  })
  await Promise.resolve()
  await Promise.resolve()

  const lines = getLogLines()
  expect(winnerMark(lineOf(lines, 'REJECTED_RACE_A'))).toBe(null)
  expect(winnerMark(lineOf(lines, 'rejects'))).toBe('✘')
})
