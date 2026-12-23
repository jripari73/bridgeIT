import assert from 'node:assert/strict'
import test from 'node:test'
import { filterDemoJobs } from './demoJobs.ts'

const noFilters = {
  search: '',
  selectedTech: [],
  remoteOnly: false,
  salaryOnly: false,
}

test('filters example jobs by a trimmed, case-insensitive title', () => {
  assert.deepEqual(
    filterDemoJobs({ ...noFilters, search: '  PLATFORM  ' }).map((job) => job.id),
    ['preview-2'],
  )
  assert.equal(filterDemoJobs({ ...noFilters, search: 'no matching title' }).length, 0)
})

test('combines remote, salary and all selected technology filters', () => {
  assert.deepEqual(
    filterDemoJobs({
      ...noFilters,
      remoteOnly: true,
      salaryOnly: true,
      selectedTech: ['AWS', 'Kubernetes'],
    }).map((job) => job.id),
    ['preview-2', 'preview-5'],
  )
  assert.deepEqual(
    filterDemoJobs({
      ...noFilters,
      remoteOnly: true,
      salaryOnly: true,
      selectedTech: ['Python', 'Airflow'],
    }),
    [],
  )
})
