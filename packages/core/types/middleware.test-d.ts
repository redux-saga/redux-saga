import createSagaMiddleware, { createSagaMiddleware as namedCreateSagaMiddleware, SagaIterator, SagaMiddleware } from 'redux-saga'
import { StrictEffect } from 'redux-saga/effects'
import { applyMiddleware } from 'redux'
import { test } from 'vitest'

test('applyMiddleware', () => {
  const middleware = createSagaMiddleware()

  const enhancer = applyMiddleware(middleware)
})

test('named export', () => {
  const middleware: SagaMiddleware<{ a: string }> = namedCreateSagaMiddleware({ context: { a: 'a' } })

  const enhancer = applyMiddleware(middleware)
})

declare const effect: StrictEffect
declare const promise: Promise<any>

test('run', () => {
  const middleware = createSagaMiddleware()

  middleware.run(function* saga(): SagaIterator {})

  // @ts-expect-error
  middleware.run(function* saga(a: 'a'): SagaIterator {})

  // @ts-expect-error
  middleware.run(function* saga(a: 'a'): SagaIterator {}, 1)

  middleware.run(function* saga(a: 'a'): SagaIterator {}, 'a')

  // @ts-expect-error
  middleware.run(function* saga(a: 'a', b: 'b'): SagaIterator {}, 'a')

  // @ts-expect-error
  middleware.run(function* saga(a: 'a', b: 'b'): SagaIterator {}, 'a', 1)

  // @ts-expect-error
  middleware.run(function* saga(a: 'a', b: 'b'): SagaIterator {}, 1, 'b')

  middleware.run(function* saga(a: 'a', b: 'b'): SagaIterator {}, 'a', 'b')

  // test with any iterator i.e. when generator doesn't always yield Effects.
  middleware.run(function* saga() {
    yield promise
  })
})

test('options', () => {
  const emptyOptions = createSagaMiddleware({})

  const withOptions = createSagaMiddleware({
    onError(error) {
      console.error(error)
    },

    sagaMonitor: {
      effectTriggered() {},
    },

    effectMiddlewares: [
      next => effect => {
        setTimeout(() => {
          next(effect)
        }, 10)
      },
      next => effect => {
        setTimeout(() => {
          next(effect)
        }, 10)
      },
    ],
  })

  const withMonitor = createSagaMiddleware({
    sagaMonitor: {
      effectTriggered() {},
      effectResolved() {},
      effectRejected() {},
      effectCancelled() {},
      actionDispatched() {},
    },
  })
})

test('context', () => {
  interface Context {
    a: string
    b: number
  }

  // @ts-expect-error
  createSagaMiddleware<Context>({ context: { c: 42 } })

  // @ts-expect-error
  createSagaMiddleware({ context: 42 })

  const middleware = createSagaMiddleware<Context>({
    context: { a: '', b: 42 },
  })

  // @ts-expect-error
  middleware.setContext({ c: 42 })

  middleware.setContext({ b: 42 })

  const task = middleware.run(function*() {
    yield effect
  })
  task.setContext({ b: 42 })

  task.setContext<Context>({ a: '' })
  // @ts-expect-error
  task.setContext<Context>({ c: '' })
})
