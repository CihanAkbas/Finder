import notes from './placementNotes.json'
import type { GameMarker } from '@/types/game'

type Note = { en: string; tr: string; sourceId: string; feature: string }
const byId = notes as Record<string, Note>

function bare(marker: GameMarker) {
  return !marker.description?.trim() || /^Leonida map ·/.test(marker.description)
}

/** Fills empty cards from dated community location notes. Existing guides stay in place. */
export function applyPlacementNotes(markers: GameMarker[]) {
  return markers.map((marker) => {
    const note = byId[marker.id]
    if (!note || marker.guide || !bare(marker) || marker.descriptionTr) return marker
    return {
      ...marker,
      description: note.en,
      descriptionTr: note.tr,
      sourceUrl: `https://www.gtabase.com/gta-6/map/?feature=${note.feature}#${note.sourceId}`,
      reviewedAt: '2026-12-04',
    }
  })
}
