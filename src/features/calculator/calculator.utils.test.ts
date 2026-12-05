import assert from 'node:assert/strict'
import test from 'node:test'

import { defaultInterestRateForCredit } from './calculator.utils.ts'

test('credit under 5000 defaults to 3 percent', () => {
  assert.equal(defaultInterestRateForCredit(0), 3)
  assert.equal(defaultInterestRateForCredit(1), 3)
  assert.equal(defaultInterestRateForCredit(4999), 3)
  assert.equal(defaultInterestRateForCredit(4999.99), 3)
})

test('credit of 5000 or more defaults to 2 percent', () => {
  assert.equal(defaultInterestRateForCredit(5000), 2)
  assert.equal(defaultInterestRateForCredit(5001), 2)
  assert.equal(defaultInterestRateForCredit(100000), 2)
})

test('a missing credit amount defaults to 2 percent', () => {
  assert.equal(defaultInterestRateForCredit(Number.NaN), 2)
  assert.equal(defaultInterestRateForCredit(Number.POSITIVE_INFINITY), 2)
})
