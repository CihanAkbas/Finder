import notes from './lootBoxDirections.json'
import type { GameMarker } from '@/types/game'

const FEATURED = 'gta6-community-card-americas-next-top-hooker-010'
type Note = { en: string; tr: string; sourceId: string }
const byId = notes as Record<string, Note>

/** Community placement notes for yellow loot boxes whose catalog cards had no location text. */
export function applyLootBoxDirections(markers: GameMarker[]) {
  return markers.map((marker) => {
    const note = byId[marker.id]
    if (!note) return marker
    const tags = new Set(marker.tags ?? [])
    if (marker.id === FEATURED) {
      tags.add('jet ski')
      tags.add('Chastity')
      tags.add('Key Lento #2')
    }
    return {
      ...marker,
      description: note.en,
      descriptionTr: note.tr,
      sourceUrl: `https://www.gtabase.com/gta-6/map/?feature=yellow-loot-box#${note.sourceId}`,
      reviewedAt: '2026-12-04',
      tags: [...tags],
    }
  })
}
