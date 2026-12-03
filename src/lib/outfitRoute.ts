import type { StyleStore } from '@/config/games/gta6/style/types'

export type StorePin = { id: string; x: number; y: number }

export type RouteStop = {
  storeId: string
  name: string
  x: number
  y: number
  pinId?: string
  itemIds: string[]
}

export type OutfitRoutePlan = {
  stops: RouteStop[]
  unavailable: { itemId: string; reason: 'no-store' | 'no-location' }[]
}

type Point = { id: string; name: string; x: number; y: number; pinId?: string }
type Score = { diameter: number; stops: number; spread: number; key: string }

const BRUTE_LIMIT = 20000

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function diameter(points: { x: number; y: number }[]) {
  let max = 0
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) max = Math.max(max, distance(points[i], points[j]))
  return max
}

function score(choice: Point[]): Score {
  const unique = [...new Map(choice.map(point => [point.id, point])).values()]
  const cx = unique.reduce((sum, point) => sum + point.x, 0) / unique.length
  const cy = unique.reduce((sum, point) => sum + point.y, 0) / unique.length
  return {
    diameter: diameter(unique),
    stops: unique.length,
    spread: unique.reduce((sum, point) => sum + distance(point, { x: cx, y: cy }), 0),
    key: unique.map(point => point.id).sort().join('|'),
  }
}

function tighter(next: Score, current: Score) {
  const gap = next.diameter - current.diameter
  if (Math.abs(gap) > 1e-9) return gap < 0
  if (next.stops !== current.stops) return next.stops < current.stops
  const spread = next.spread - current.spread
  if (Math.abs(spread) > 1e-9) return spread < 0
  return next.key < current.key
}

function brute(groups: Point[][]) {
  let best: Point[] = []
  let bestScore: Score | null = null
  const pick: Point[] = []
  const walk = (index: number) => {
    if (index === groups.length) {
      const next = score(pick)
      if (!bestScore || tighter(next, bestScore)) {
        best = pick.slice()
        bestScore = next
      }
      return
    }
    for (const point of groups[index]) {
      pick.push(point)
      walk(index + 1)
      pick.pop()
    }
  }
  walk(0)
  return best
}

function nearestCluster(groups: Point[][]) {
  let best: Point[] = []
  let bestScore: Score | null = null
  for (const group of groups) for (const anchor of group) {
    const choice = groups.map(candidates => candidates.reduce((near, point) => distance(point, anchor) < distance(near, anchor) ? point : near))
    const next = score(choice)
    if (!bestScore || tighter(next, bestScore)) {
      best = choice
      bestScore = next
    }
  }
  return best
}

function productWithinLimit(groups: Point[][]) {
  let count = 1
  for (const group of groups) {
    count *= group.length
    if (count > BRUTE_LIMIT) return false
  }
  return true
}

/** One branch per piece, chosen so the stops sit as close together as possible. */
export function storePoint(store: StyleStore, pins: Map<string, StorePin>): Point | null {
  if (store.kind === 'magazine') return null
  for (const id of store.markerIds) {
    const pin = pins.get(id)
    if (pin && Number.isFinite(pin.x) && Number.isFinite(pin.y)) return { id: store.id, name: store.name, x: pin.x, y: pin.y, pinId: pin.id }
  }
  if (store.mapLocation && Number.isFinite(store.mapLocation.x) && Number.isFinite(store.mapLocation.y)) {
    return { id: store.id, name: store.name, x: store.mapLocation.x, y: store.mapLocation.y }
  }
  return null
}

function orderStops(stops: RouteStop[]) {
  if (stops.length < 3) return stops
  const left = [...stops]
  const route = [left.shift()!]
  while (left.length) {
    const last = route[route.length - 1]
    let nearest = 0
    for (let i = 1; i < left.length; i++) if (distance(left[i], last) < distance(left[nearest], last)) nearest = i
    route.push(left.splice(nearest, 1)[0])
  }
  return route
}

export function closestOutfitStores(
  itemIds: string[],
  items: Map<string, { id: string; storeIds: string[] }>,
  stores: Map<string, StyleStore>,
  pins: Map<string, StorePin>,
): OutfitRoutePlan {
  const unavailable: OutfitRoutePlan['unavailable'] = []
  const groups: { itemId: string; points: Point[] }[] = []
  for (const itemId of [...new Set(itemIds)]) {
    const item = items.get(itemId)
    if (!item) continue
    const seen = new Set<string>()
    const points: Point[] = []
    let sellable = false
    for (const storeId of item.storeIds) {
      const store = stores.get(storeId)
      if (!store || store.kind === 'magazine') continue
      sellable = true
      if (seen.has(store.id)) continue
      seen.add(store.id)
      const point = storePoint(store, pins)
      if (point) points.push(point)
    }
    if (!points.length) unavailable.push({ itemId, reason: sellable ? 'no-location' : 'no-store' })
    else groups.push({ itemId, points })
  }
  if (!groups.length) return { stops: [], unavailable }
  const chosen = productWithinLimit(groups.map(group => group.points))
    ? brute(groups.map(group => group.points))
    : nearestCluster(groups.map(group => group.points))
  const byStore = new Map<string, RouteStop>()
  chosen.forEach((point, index) => {
    const stop = byStore.get(point.id) ?? { storeId: point.id, name: point.name, x: point.x, y: point.y, pinId: point.pinId, itemIds: [] }
    stop.itemIds.push(groups[index].itemId)
    byStore.set(point.id, stop)
  })
  return { stops: orderStops([...byStore.values()]), unavailable }
}
