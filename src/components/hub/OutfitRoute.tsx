'use client'

import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import { MapPin } from 'lucide-react'
import { DialogRoot, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import raw from '@/config/games/gta6/style/catalog.json'
import type { StyleCatalog } from '@/config/games/gta6/style/types'
import { gta6 } from '@/config/games/gta6/config'
import { closestOutfitStores } from '@/lib/outfitRoute'
import { useI18n } from '@/i18n/provider'

const catalog = raw as StyleCatalog
const items = new Map(catalog.items.map(row => [row.id, row]))
const stores = new Map(catalog.stores.map(row => [row.id, row]))
const pins = new Map(gta6.markers.map(row => [row.id, row]))
const OutfitRouteMap = dynamic(() => import('@/components/hub/OutfitRouteMap').then(module => module.OutfitRouteMap), { ssr: false })
const control = 'inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-emerald-300 disabled:opacity-30'

export function OutfitRoute({ itemIds, compact = false }: { itemIds: string[]; compact?: boolean }) {
  const { locale } = useI18n()
  const tr = locale === 'tr'
  const text = (a: string, b: string) => tr ? a : b
  const [open, setOpen] = useState(false)
  const plan = useMemo(() => closestOutfitStores(itemIds, items, stores, pins), [itemIds])
  if (!itemIds.length || (compact && !plan.stops.length)) return null
  const reason = (value: 'no-store' | 'no-location') => value === 'no-store'
    ? text('Mağazada satılmıyor', 'Not sold in a store')
    : text('Şubenin harita konumu yok', 'No map location for this branch')
  const list = <ol className="space-y-2">{plan.stops.map((stop, index) => <li key={stop.storeId}><p className="text-sm text-emerald-300">{index + 1}. {stop.name}</p><p className="text-xs text-white/55">{stop.itemIds.map(id => items.get(id)?.name ?? id).join(' · ')}</p></li>)}</ol>
  const gaps = plan.unavailable.map(row => <p key={row.itemId} className="text-xs text-white/45">{items.get(row.itemId)?.name ?? row.itemId}: {reason(row.reason)}</p>)
  const mapButton = <button type="button" className={`${control} ${compact ? '' : 'mt-3'}`} disabled={!plan.stops.length} onClick={() => setOpen(true)}>{compact ? <MapPin size={16} /> : null}{text('Haritada göster', 'Show on map')}</button>
  const dialog = <DialogRoot open={open} onOpenChange={setOpen}>
      <DialogContent className="top-6 right-0 bottom-auto left-0 mx-auto flex h-auto max-h-[min(92dvh,820px)] w-[min(100%-1.5rem,52rem)] translate-x-0 translate-y-0 flex-col overflow-hidden">
        <DialogTitle className="pr-8">{text('En yakın mağazalar', 'Closest stores')}</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-white/50">{text('Normal haritadan ayrı. Yalnız bu kombinin durakları pinli.', 'Separate from the main map. Only this outfit’s stops are pinned.')}</DialogDescription>
        <div className="mt-3 max-h-44 space-y-2 overflow-y-auto">{list}{gaps}</div>
        <div className="relative mt-3 h-[min(46dvh,420px)] overflow-hidden rounded-lg border border-white/10">{open && plan.stops.length ? <OutfitRouteMap stops={plan.stops} label={text('Kombin mağazaları', 'Outfit stores')} /> : null}</div>
      </DialogContent>
    </DialogRoot>
  if (compact) return <>{mapButton}{dialog}</>
  return <div className="mt-4 rounded-lg border border-white/10 p-3"><h3 className="text-sm">{text('En yakın mağazalar', 'Closest stores')}</h3><p className="mt-1 text-xs text-white/50">{text('Seçili parçalar için birbirine en yakın şubeler. Haritada yalnız bu duraklar açılır.', 'The closest branches for the selected pieces. The map shows only these stops.')}</p>{plan.stops.length ? <div className="mt-3">{list}</div> : <p className="mt-3 text-sm text-white/50">{text('Bu parçalar için haritalı mağaza yok.', 'None of these pieces have a store on the map.')}</p>}<div className="mt-2 space-y-1">{gaps}</div>{mapButton}{dialog}</div>
}
