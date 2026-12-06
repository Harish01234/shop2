import assert from 'node:assert/strict'
import test from 'node:test'

import { aggregateDecimal, formatJinisWeight } from './jinis.utils.ts'

test('a null weight sum is zero grams at 3 decimal places', () => {
  assert.equal(aggregateDecimal(null), '0.000')
  assert.equal(aggregateDecimal(undefined), '0.000')
  assert.equal(formatJinisWeight(aggregateDecimal(null)), '0.000 g')
})

test('a decimal sum keeps 3 places without a javascript number', () => {
  assert.equal(aggregateDecimal({ toFixed: () => '0.200' }), '0.200')
  assert.equal(aggregateDecimal({ toFixed: () => '12.500' }), '12.500')
  assert.equal(formatJinisWeight('0.200'), '0.200 g')
  assert.equal(formatJinisWeight('12.500'), '12.500 g')
})
