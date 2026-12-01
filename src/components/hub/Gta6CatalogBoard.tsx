'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { ModuleFrame } from '@/components/layout/CompanionShell'
import { Gta6CharacterBoard } from './Gta6CharacterBoard'
import { gangLayers, propertyLayers } from '@/config/games/gta6/referenceIndex'
import { gta6 } from '@/config/games/gta6/config'
import vehicles from '@/config/games/gta6/vehicles.json'
import weapons from '@/config/games/gta6/weapons.json'
import { useI18n } from '@/i18n/provider'
import { markerTitle } from '@/i18n/markerText'

const sections = [
  { id: 'vehicles', en: 'Vehicles', tr: 'Araçlar', categories: ['mg-29095', 'community-vehicle-spawn'], entries: vehicles },
  { id: 'weapons', en: 'Weapons', tr: 'Silahlar', categories: ['community-unique-weapon', 'community-weapon-spawn'], entries: weapons },
  { id: 'gangs', en: 'Gangs', tr: 'Çeteler', categories: [...gangLayers, 'community-gang-compound'], entries: [] },
  { id: 'properties', en: 'Properties', tr: 'Mülkler', categories: propertyLayers, entries: [] },
  { id: 'animals', en: 'Animals', tr: 'Hayvanlar', categories: ['community-unique-animals', 'community-hunting', 'mg-29099'], entries: [] },
] as const

const normalize = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const pageSize = 48

export function Gta6CatalogBoard() {
  const params = useSearchParams()
  const section = params.get('kind') === 'weapon' ? sections[1] : sections[0]
  if (params.get('kind') === 'characters') return <Gta6CharacterBoard />
  const itemId = params.get('id')
  const initialQuery = section.entries.find(item => item.id === itemId)?.name ?? ''
  return <Catalog key={section.id + ':' + (itemId ?? '')} initialSection={section.id} initialQuery={initialQuery} />
}

function Catalog({ initialSection, initialQuery }: {
  initialSection: (typeof sections)[number]['id']
  initialQuery: string
}) {
  const { locale } = useI18n()
  const tr = locale === 'tr'
  const [sectionId, setSection] = useState<(typeof sections)[number]['id']>(initialSection)
  const [query, setQuery] = useState(initialQuery)
  const [page, setPage] = useState(0)
  const section = sections.find(item => item.id === sectionId)!
  const categories = new Set<string>(section.categories)
  const pins = gta6.markers.filter(pin => categories.has(pin.category))
  const pinNames = new Set(pins.map(pin => normalize(pin.title)))
  const rows = [
    ...pins.map(pin => ({ id: pin.id, title: markerTitle(locale, pin.title), original: pin.title, pin: true })),
    ...section.entries.filter(item => !pinNames.has(normalize(item.name))).map(item => ({ id: item.id, title: item.name, original: item.name, pin: false })),
  ]
    .filter(row => (row.title + ' ' + row.original).toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)))
    .sort((a, b) => a.title.localeCompare(b.title, locale))
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))

  return <ModuleFrame kicker="GTA VI" title={tr ? 'Leonida kataloğu' : 'Leonida catalog'}>
    <div className="mb-4 flex flex-wrap gap-2">
      <Link href="/gta6/database?kind=characters" className="rounded-lg border border-white/15 px-4 py-2">{tr ? 'Karakterler' : 'Characters'}</Link>
      {sections.map(item => <button key={item.id} type="button" aria-pressed={sectionId === item.id}
        className="rounded-lg border border-white/15 px-4 py-2 aria-pressed:border-emerald-300 aria-pressed:text-emerald-300"
        onClick={() => { setSection(item.id); setQuery(''); setPage(0) }}>
        {tr ? item.tr : item.en}
      </button>)}
    </div>
    <a className="text-emerald-300 underline" href={'https://www.gtabase.com/gta-6/' + sectionId + '/'} target="_blank" rel="noreferrer">
      {tr ? 'GTABase’de tam listeyi aç ↗' : 'Open full list on GTABase ↗'}
    </a>
    <div className="my-4 flex flex-wrap items-center gap-3">
      <input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(0) }}
        aria-label={tr ? 'Finder kayıtlarında ara' : 'Search Finder entries'}
        placeholder={tr ? 'Finder kayıtlarında ara' : 'Search Finder entries'}
        className="w-full max-w-md rounded-lg border border-white/15 bg-black/20 px-3 py-2" />
      <span className="text-sm text-white/70" aria-live="polite">{rows.length} {tr ? 'Finder kaydı' : 'Finder entries'}</span>
    </div>
    {rows.length ? <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {rows.slice(page * pageSize, (page + 1) * pageSize).map(row => <li key={row.id} className="rounded-lg border border-white/10 p-3">
        {row.pin ? <Link className="text-emerald-200 underline" href={'/gta6/map?pin=' + encodeURIComponent(row.id)}>{row.title}</Link> : row.title}
      </li>)}
    </ul> : <p>{tr ? 'Eşleşen kayıt bulunamadı.' : 'No matching entries.'}</p>}
    {pages > 1 ? <nav aria-label={tr ? 'Sayfalar' : 'Pages'} className="mt-4 flex items-center gap-4">
      <button type="button" disabled={page === 0} className="px-2 py-1 disabled:opacity-40" onClick={() => setPage(page - 1)}>{tr ? 'Önceki' : 'Previous'}</button>
      <span>{page + 1} / {pages}</span>
      <button type="button" disabled={page + 1 >= pages} className="px-2 py-1 disabled:opacity-40" onClick={() => setPage(page + 1)}>{tr ? 'Sonraki' : 'Next'}</button>
    </nav> : null}
  </ModuleFrame>
}
