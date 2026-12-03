import assert from 'node:assert/strict'
import test from 'node:test'
import type { StyleStore } from '@/config/games/gta6/style/types'
import { closestOutfitStores, type StorePin } from './outfitRoute'

function store(id: string, x: number, y: number, extra: Partial<StyleStore> = {}): StyleStore {
  return { id, name: id, sourceUrl: id, district: '', category: 'Clothes', markerIds: [], mapLocation: { x, y }, ...extra }
}

const pins = new Map<string, StorePin>()

test('picks the branches that sit closest together', () => {
  const stores = new Map([
    ['skirt-near', store('skirt-near', 0, 0)],
    ['skirt-far', store('skirt-far', 10, 0)],
    ['shirt', store('shirt', 0.2, 0)],
    ['boots-near', store('boots-near', 0.4, 0.1)],
    ['boots-far', store('boots-far', 9, 0)],
  ])
  const items = new Map([
    ['skirt', { id: 'skirt', storeIds: ['skirt-near', 'skirt-far'] }],
    ['shirt', { id: 'shirt', storeIds: ['shirt'] }],
    ['boots', { id: 'boots', storeIds: ['boots-far', 'boots-near'] }],
  ])
  const plan = closestOutfitStores(['skirt', 'shirt', 'boots'], items, stores, pins)
  assert.deepEqual(plan.stops.map(stop => stop.storeId).sort(), ['boots-near', 'shirt', 'skirt-near'])
  assert.deepEqual(plan.unavailable, [])
})

test('one store that sells two pieces beats two separate branches', () => {
  const stores = new Map([
    ['both', store('both', 0, 0)],
    ['skirt-only', store('skirt-only', 0.1, 0)],
    ['shirt-only', store('shirt-only', 0.2, 0)],
  ])
  const items = new Map([
    ['skirt', { id: 'skirt', storeIds: ['both', 'skirt-only'] }],
    ['shirt', { id: 'shirt', storeIds: ['both', 'shirt-only'] }],
  ])
  const plan = closestOutfitStores(['skirt', 'shirt'], items, stores, pins)
  assert.equal(plan.stops.length, 1)
  assert.equal(plan.stops[0].storeId, 'both')
  assert.deepEqual(plan.stops[0].itemIds.sort(), ['shirt', 'skirt'])
})

test('wardrobe and magazine pieces stay off the shopping map', () => {
  const stores = new Map([
    ['mag', store('mag', 1, 1, { kind: 'magazine', markerIds: ['pin'] })],
    ['shop', store('shop', 2, 2)],
  ])
  pins.set('pin', { id: 'pin', x: 9, y: 9 })
  const items = new Map([
    ['reward', { id: 'reward', storeIds: [] }],
    ['scan', { id: 'scan', storeIds: ['mag'] }],
    ['boots', { id: 'boots', storeIds: ['shop'] }],
  ])
  const plan = closestOutfitStores(['reward', 'scan', 'boots'], items, stores, pins)
  assert.deepEqual(plan.stops.map(stop => stop.storeId), ['shop'])
  assert.deepEqual(plan.unavailable.map(row => row.reason), ['no-store', 'no-store'])
})

test('a matched map pin wins over the source coordinate', () => {
  const stores = new Map([['mid', store('mid', 5, 5, { markerIds: ['mid-pin'] })]])
  pins.set('mid-pin', { id: 'mid-pin', x: 1, y: 2 })
  const items = new Map([['skirt', { id: 'skirt', storeIds: ['mid'] }]])
  const plan = closestOutfitStores(['skirt'], items, stores, pins)
  assert.equal(plan.stops[0].x, 1)
  assert.equal(plan.stops[0].y, 2)
  assert.equal(plan.stops[0].pinId, 'mid-pin')
})
