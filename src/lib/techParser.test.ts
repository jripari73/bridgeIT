import assert from 'node:assert/strict'
import test from 'node:test'
import { extractSalary, extractTechStack } from './techParser.ts'

test('extracts case-insensitive skills without matching partial names', () => {
  assert.deepEqual(
    extractTechStack('<p>Build with typescript, React, and JavaScript.</p>'),
    ['TypeScript', 'JavaScript', 'React'],
  )
})

test('extracts both endpoints from a salary range', () => {
  assert.deepEqual(
    extractSalary('Compensation: $145,000 - $185,000 per year'),
    { min: 145000, max: 185000 },
  )
})

test('returns null salary endpoints when a listing omits compensation', () => {
  assert.deepEqual(extractSalary('Competitive compensation based on experience.'), {
    min: null,
    max: null,
  })
})
