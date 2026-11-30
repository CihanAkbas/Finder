import story from './storyMissions.json'

type Boundary = 'gone-fishing' | 'tourist-trap' | 'checking-out' | 'clonin-keys-makin-gs'
type AccessWindow = { opensAfter?: Boundary; closesAt?: Boundary; recommendBefore?: Boundary }

const missionIds = story.chapters.flatMap(chapter => chapter.missions.map(mission => mission.id))
const missionOrder = new Map(missionIds.map((id, index) => [id, index]))
const boundaries: Record<Boundary, string> = {
  'gone-fishing': 'Gone Fishing',
  'tourist-trap': 'Tourist Trap',
  'checking-out': 'Checking Out',
  'clonin-keys-makin-gs': 'Clonin’ Keys, Makin’ Gs',
}

const houseBooks: AccessWindow = { opensAfter: 'gone-fishing', closesAt: 'tourist-trap' }
const windows: Record<string, AccessWindow> = {
  'gta6-community-magazine-040': houseBooks,
  'gta6-community-magazine-041': houseBooks,
  'gta6-community-magazine-045': houseBooks,
  'gta6-loc-1091829': houseBooks,
  'gta6-loc-1091821': houseBooks,
  'gta6-tip-jason-house-stash': { closesAt: 'tourist-trap' },
  'gta6-community-book-swap-009': { recommendBefore: 'checking-out' },
  'gta6-community-waink-curiosity-037': { recommendBefore: 'checking-out' },
  'gta6-community-standout-vehicle-130': { opensAfter: 'clonin-keys-makin-gs' },
}

export function storyAccessFor(pinId: string, completed: readonly string[]) {
  const window = windows[pinId]
  if (!window) return
  // Later main missions can establish progress even if a player skipped earlier checkboxes.
  let latest = -1
  for (const id of completed) latest = Math.max(latest, missionOrder.get(id) ?? -1)
  const reached = (boundary: Boundary) => latest >= (missionOrder.get('gta6-mission-' + boundary) ?? Infinity)
  const { opensAfter, closesAt, recommendBefore } = window
  const state: 'closed' | 'advisory' | 'unknown' | 'locked' | 'eligible' = closesAt && reached(closesAt) ? 'closed'
    : recommendBefore ? 'advisory'
    : latest < 0 ? 'unknown'
    : opensAfter && !reached(opensAfter) ? 'locked'
    : 'eligible'
  return {
    state,
    opensAfter: opensAfter && boundaries[opensAfter],
    closesAt: closesAt && boundaries[closesAt],
    recommendBefore: recommendBefore && boundaries[recommendBefore],
  }
}
