import { SagaIterator } from 'redux-saga';
import { put } from 'redux-saga/effects';
import { cloneableGenerator } from '@redux-saga/testing-utils';
import { test } from 'vitest'

test('cloneableGenerator', () => {
  function* testSaga(): SagaIterator {
    yield put({type: 'my-action'});
  }

  const cloneableGen = cloneableGenerator(testSaga)();
  const value = cloneableGen.next().value;

  const clone = cloneableGen.clone();
  const cloneVal = clone.next().value;
})

test('yield* cloneableGenerator', () => {
  function* testSaga(): SagaIterator {
    yield put({type: 'my-action'});
  }

  function* saga(): SagaIterator {
    yield* cloneableGenerator(testSaga)();
  }
})

test('cloneableGenerator1', () => {
  function* testSaga(n1: number): SagaIterator {
    yield put({type: 'my-action'});
  }

  // @ts-expect-error
  cloneableGenerator(testSaga)();

  // @ts-expect-error
  cloneableGenerator(testSaga)('foo');

  cloneableGenerator(testSaga)(1);
})

test('cloneableGenerator2', () => {
  function* testSaga(n1: number, n2: number): SagaIterator {
    yield put({type: 'my-action'});
  }
  cloneableGenerator(testSaga)(1, 2);
})

test('cloneableGenerator3', () => {
  function* testSaga(n1: number, n2: number, n3: number): SagaIterator {
    yield put({type: 'my-action'});
  }

  // @ts-expect-error
  cloneableGenerator(testSaga)(1, 2);

  cloneableGenerator(testSaga)(1, 2, 3);
})

test('cloneableGenerator4', () => {
  function* testSaga(
    n1: number,
    n2: number,
    n3: number,
    n4: number,
  ): SagaIterator {
    yield put({type: 'my-action'});
  }
  cloneableGenerator(testSaga)(1, 2, 3, 4);
})

test('cloneableGenerator5', () => {
  function* testSaga(
    n1: number,
    n2: number,
    n3: number,
    n4: number,
    n5: number,
  ): SagaIterator {
    yield put({type: 'my-action'});
  }
  cloneableGenerator(testSaga)(1, 2, 3, 4, 5);
})

test('cloneableGenerator6', () => {
  function* testSaga(
    n1: number,
    n2: number,
    n3: number,
    n4: number,
    n5: number,
    n6: number,
  ): SagaIterator {
    yield put({type: 'my-action'});
  }
  cloneableGenerator(testSaga)(1, 2, 3, 4, 5, 6);
})

test('cloneableGenerator6Rest', () => {
  function* testSaga(
    n1: number,
    n2: number,
    n3: number,
    n4: number,
    n5: number,
    n6: number,
    n7: number,
  ): SagaIterator {
    yield put({type: 'my-action'});
  }
  cloneableGenerator(testSaga)(1, 2, 3, 4, 5, 6, 7);
})
