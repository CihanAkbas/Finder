import sync from './gtabaseSync.json'
import type { GameMarker } from '@/types/game'

type Note = { en: string; tr: string; sourceId: string; feature: string }
type Fix = { title?: string; x?: number; y?: number }
const notes = (sync as { notes: Record<string, Note> }).notes
const fixes = (sync as { fixes: Record<string, Fix> }).fixes

function bare(marker: GameMarker) {
  return !marker.description?.trim() || /^Leonida map ·/.test(marker.description)
}

function weak(text?: string) {
  return /\b(the|with|inside|showing|painted|just|found|member|under|near|next|offering|selling|inspired|hanging|pawn|shop|house|garage|highway|piece|fence|station|store|beach|water|room|door|roof|bridge|weapon|reports|unique)\b/i.test(text || '')
}

/** Applies exact GTABase titles, positions, and short placement notes. Guides stay as written. */
export function applyGtabaseSync(markers: GameMarker[]) {
  return markers.map((marker) => {
    if (marker.guide) return marker
    const fix = fixes[marker.id]
    const note = notes[marker.id]
    let next = marker
    if (fix?.title || (fix?.x != null && fix?.y != null)) {
      next = {
        ...next,
        ...(fix.title ? { title: fix.title } : {}),
        ...(fix.x != null && fix.y != null ? { x: fix.x, y: fix.y } : {}),
      }
    }
    const keepLoot = next.category === 'community-yellow-loot-box' && next.descriptionTr
    if (!note || keepLoot || (!bare(next) && next.descriptionTr && !weak(next.descriptionTr))) return next
    return {
      ...next,
      description: note.en,
      descriptionTr: note.tr,
      sourceUrl: `https://www.gtabase.com/gta-6/map/?feature=${note.feature}#${note.sourceId}`,
      reviewedAt: '2026-12-04',
    }
  })
}
