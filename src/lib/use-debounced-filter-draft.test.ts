import assert from 'node:assert/strict'
import test from 'node:test'

import {
  applyIncomingFilters,
  commitFilterDraft,
  createFilterDraftState,
  draftEmission,
  type FilterDraftState,
} from './use-debounced-filter-draft.ts'

type Filters = { name?: string }

type Sim = {
  state: FilterDraftState<Filters>
  filters: Filters
  pendingKey: string | null
  changes: Filters[]
}

function createSim(filters: Filters = {}): Sim {
  return {
    state: createFilterDraftState(filters),
    filters,
    pendingKey: null,
    changes: [],
  }
}

function schedule(sim: Sim) {
  sim.pendingKey = draftEmission(sim.state, sim.filters)?.key ?? null
}

function type(sim: Sim, name: string) {
  sim.state = { ...sim.state, draft: { name } }
  schedule(sim)
}

function flush(sim: Sim) {
  const emission = draftEmission(sim.state, sim.filters)
  if (!emission || emission.key !== sim.pendingKey) {
    sim.pendingKey = null
    return
  }
  sim.changes.push(emission.next)
  sim.state = { ...sim.state, emittedKey: emission.key }
  sim.pendingKey = null
}

function echoUrl(sim: Sim) {
  const published = sim.changes.at(-1)
  if (!published) return
  sim.filters = published
  sim.state = applyIncomingFilters(sim.state, sim.filters)
  schedule(sim)
}

test('one pause publishes the latest draft once', () => {
  const sim = createSim()
  type(sim, 'j')
  type(sim, 'jo')
  flush(sim)
  assert.deepEqual(sim.changes, [{ name: 'jo' }])
  assert.equal(sim.pendingKey, null)
})

test('a url echo keeps keystrokes typed after the last publish', () => {
  const sim = createSim()
  type(sim, 'jo')
  flush(sim)
  type(sim, 'joh')
  echoUrl(sim)
  assert.deepEqual(sim.state.draft, { name: 'joh' })
  assert.equal(sim.pendingKey, JSON.stringify({ name: 'joh' }))
  flush(sim)
  assert.deepEqual(sim.changes, [{ name: 'jo' }, { name: 'joh' }])
})

test('back or forward replaces the draft', () => {
  const sim = createSim({ name: 'jo' })
  type(sim, 'joh')
  sim.filters = { name: 'sam' }
  sim.state = applyIncomingFilters(sim.state, sim.filters)
  assert.deepEqual(sim.state.draft, { name: 'sam' })
  assert.equal(draftEmission(sim.state, sim.filters), null)
})

test('an equal url object does not reset a newer draft', () => {
  const state: FilterDraftState<Filters> = {
    draft: { name: 'joh' },
    emittedKey: JSON.stringify({ name: 'jo' }),
  }
  const next = applyIncomingFilters(state, { name: 'jo' })
  assert.equal(next, state)
})

test('clear commits immediately and does not emit again', () => {
  const sim = createSim({ name: 'jo' })
  type(sim, 'joh')
  sim.state = commitFilterDraft({})
  sim.changes.push(sim.state.draft)
  sim.filters = {}
  sim.state = applyIncomingFilters(sim.state, sim.filters)
  schedule(sim)
  flush(sim)
  assert.deepEqual(sim.changes, [{}])
  assert.deepEqual(sim.state.draft, {})
  assert.equal(sim.pendingKey, null)
})
