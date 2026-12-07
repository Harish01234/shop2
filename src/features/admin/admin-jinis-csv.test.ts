import assert from 'node:assert/strict'
import test from 'node:test'

import { parseJinisCsv } from './admin.csv.ts'

const csv = [
  'Totals,1',
  'Sl no,Name,Credit,GOLD WET,SILVER WET,ADDRESS',
  '1,Ada,1000,0.200,,12 Market Road',
  '2,Bo,2000,,0.700,',
  '3,Cy,3000,12.500,0.200,Lane 4',
  '4,Dee,4000,,,',
  '5,Eve,5000,12.5000,1,',
  '6,Fay,6000,abc,0.2, ',
].join('\n')

test('jinis csv maps gold wet and silver wet by header', () => {
  const rows = parseJinisCsv(csv)
  assert.deepEqual(
    rows.map((row) => [
      row.slNo,
      row.goldWeight,
      row.silverWeight,
      row.address,
      row.error,
    ]),
    [
      [1, '0.200', null, '12 Market Road', null],
      [2, null, '0.700', null, null],
      [3, '12.500', '0.200', 'Lane 4', null],
      [4, null, null, null, null],
      [5, null, '1', null, 'Gold weight is invalid'],
      [6, null, '0.2', null, 'Gold weight is invalid'],
    ],
  )
})
