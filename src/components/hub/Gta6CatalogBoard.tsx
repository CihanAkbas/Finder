'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ModuleFrame } from '@/components/layout/CompanionShell'
import { Gta6CatalogTable, type TableRow } from './Gta6CatalogTable'
import { Gta6CatalogPhoto } from './Gta6CatalogPhoto'
import { Gta6CharacterBoard } from './Gta6CharacterBoard'
import { gangLayers, propertyLayers } from '@/config/games/gta6/referenceIndex'
import { gta6 } from '@/config/games/gta6/config'
import vehicles from '@/config/games/gta6/vehicles.json'
import weapons from '@/config/games/gta6/weapons.json'
import { useI18n } from '@/i18n/provider'
import { localizeCategory } from '@/i18n/categories'
import { gta6CategoryIcons } from '@/config/games/gta6/markerIcons'
import { MarkerGlyph } from '@/components/map/MarkerGlyph'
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
type CatalogRow = Omit<TableRow, 'title'> & { name: string; aliases: string[] }
type PhotoIndex = Partial<Record<(typeof sections)[number]['id'], Record<string, NonNullable<TableRow['photo']>>>>

function catalogPhoto(row: CatalogRow, photos: PhotoIndex, kind: (typeof sections)[number]['id']) {
  const index = photos[kind]
  if (!index) return undefined
  const name = row.name.replace(/^(?:Hotspot\s*-\s*|Unique\s+)/i, '')
  const entry = row.entry
  const maker = entry && 'manufacturer' in entry ? entry.manufacturer : ''
  const model = maker && name.toLowerCase().startsWith(maker.toLowerCase() + ' ') ? name.slice(maker.length + 1) : name
  const entryId = entry?.id ?? ''
  const id = entryId.startsWith('gta6-base-') ? entryId.slice('gta6-base-'.length) : ''
  return [name, ...row.aliases, model, id].map(normalize).map(key => index[key]).find(Boolean)
}

function catalogRows(section: (typeof sections)[number]) {
  const categories = new Set<string>(section.categories)
  const byName = new Map<string, CatalogRow>()
  const mergeNames = section.id === 'vehicles' || section.id === 'weapons'
  const weaponNames = new Set<string>()
  if (section.id === 'weapons') {
    for (const item of section.entries) weaponNames.add(catalogKey(item.name))
    for (const pin of gta6.markers) {
      if (pin.category === 'community-unique-weapon') weaponNames.add(catalogKey(pin.title))
    }
  }
  for (const pin of gta6.markers) {
    if (!categories.has(pin.category)) continue
    // Generic pickup labels and multi-weapon caches are locations, not weapon entries.
    if (pin.category === 'community-weapon-spawn' && !weaponNames.has(catalogKey(pin.title))) continue
    const key = mergeNames ? catalogKey(pin.title) : pin.id
    const row = byName.get(key)
    if (row) {
      row.pins.push(pin)
      row.aliases.push(pin.title)
    } else {
      byName.set(key, { id: pin.id, name: pin.title, pins: [pin], aliases: [] })
    }
  }
  for (const item of section.entries) {
    const key = catalogKey(item.name)
    const row = byName.get(key)
    if (row) {
      row.aliases.push(item.name)
      row.entry ??= item
    }
    else byName.set(key, { id: item.id, name: item.name, pins: [], aliases: [], entry: item })
  }
  return [...byName.values()]
}

function catalogKey(name: string) {
  const key = normalize(name)
  return key === 'albanymanana77' ? 'albany77manana' : key
}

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
  const [photos, setPhotos] = useState<PhotoIndex>({})
  useEffect(() => {
    const controller = new AbortController()
    fetch('/catalog-photos.local.json', { signal: controller.signal })
      .then(response => response.ok ? response.json() : undefined)
      .then(data => { if (data) setPhotos(data) })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const section = sections.find(item => item.id === sectionId)!
  const search = query.trim().toLocaleLowerCase(locale)
  const rows = catalogRows(section)
    .map(row => ({ ...row, title: markerTitle(locale, row.name) }))
    .filter(row => [row.title, row.name, ...row.aliases].some(name => name.toLocaleLowerCase(locale).includes(search)))
    .sort((a, b) => a.title.localeCompare(b.title, locale))
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))

  const renderGrid = (items: typeof rows) => <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(row => {
        const photo = sectionId === 'properties'
          ? row.pins.find(pin => pin.image?.startsWith('https://media.mapgenie.io/storage/media/'))?.image
          : undefined
        return <li key={row.id} className="overflow-hidden rounded-lg border border-white/10">
          {photo ? <Image src={photo} alt={row.title} width={640} height={360}
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="aspect-video w-full bg-black/20 object-contain" /> : null}
          <div className="p-3">
            {row.pins.length === 1 ? <Link className="text-emerald-200 underline" href={'/gta6/map?pin=' + encodeURIComponent(row.pins[0].id)}>{row.title}</Link> : row.title}
            {row.pins.length > 1 ? <details className="mt-1 text-sm text-emerald-200">
              <summary className="cursor-pointer">{row.pins.length} {tr ? 'harita noktası' : 'map locations'}</summary>
              <ul className="mt-1 space-y-1">{row.pins.map((pin, index) => <li key={pin.id}>
                <Link className="underline" href={'/gta6/map?pin=' + encodeURIComponent(pin.id)}>
                  {tr ? 'Konum' : 'Location'} {index + 1}
                </Link>
              </li>)}</ul>
            </details> : null}
          </div>
        </li>
      })}
    </ul>

  return <ModuleFrame hideHeading kicker="GTA VI" title={tr ? 'Leonida kataloğu' : 'Leonida catalog'}>
    <div className="mb-4 flex flex-wrap gap-2">
      <Link href="/gta6/database?kind=characters" className="rounded-lg border border-white/15 px-4 py-2">{tr ? 'Karakterler' : 'Characters'}</Link>
      {sections.map(item => <button key={item.id} type="button" aria-pressed={sectionId === item.id}
        className="rounded-lg border border-white/15 px-4 py-2 aria-pressed:border-emerald-300 aria-pressed:text-emerald-300"
        onClick={() => { setSection(item.id); setQuery(''); setPage(0) }}>
        {tr ? item.tr : item.en}
      </button>)}
    </div>
    <div className="my-4 flex flex-wrap items-center gap-3">
      <input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(0) }}
        aria-label={tr ? 'Finder kayıtlarında ara' : 'Search Finder entries'}
        placeholder={tr ? 'Finder kayıtlarında ara' : 'Search Finder entries'}
        className="w-full max-w-md rounded-lg border border-white/15 bg-black/20 px-3 py-2" />
      <span className="text-sm text-white/70" aria-live="polite">{rows.length} {sectionId === 'animals' ? (tr ? 'hayvan ve av noktası' : 'wildlife and fishing locations') : (tr ? 'Finder kaydı' : 'Finder entries')}</span>
    </div>
    {sectionId === 'gangs' ? <a href="https://www.gtabase.com/gta-6/gangs/" target="_blank" rel="noreferrer" className="mb-4 inline-block text-sm text-emerald-200 underline">GTABase</a> : null}
    {rows.length ? sectionId === 'gangs' ? (
      <div className="space-y-5">
        {section.categories.map(category => {
          const matches = rows.filter(row => row.pins[0]?.category === category)
          if (!matches.length) return null
          const node = gta6.categories.flatMap(group => group.children ?? [group]).find(item => item.id === category)
          const sprite = gta6CategoryIcons[category]
          const cover = photos.gangs?.[category]
          return <section key={category} className="rounded-xl border border-white/10 p-4">
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              {sprite ? <MarkerGlyph sprite={sprite} size={22} /> : null}
              {localizeCategory(node, locale)?.name ?? category}
              <span className="text-sm text-slate-400">({matches.length})</span>
            </h2>
            {cover ? <a href={cover.source} target="_blank" rel="noreferrer" className="mb-3 inline-block">
              <Gta6CatalogPhoto key={cover.image} src={cover.image} alt={node?.name ?? category} width={160} height={90} className="rounded-md" />
            </a> : null}
            {renderGrid(matches)}
          </section>
        })}
      </div>
    ) : sectionId === 'vehicles' || sectionId === 'weapons' || sectionId === 'animals' ? (
      <Gta6CatalogTable key={sectionId} kind={sectionId} locale={locale} rows={rows.slice(page * pageSize, (page + 1) * pageSize).map(row => ({
        ...row, photo: catalogPhoto(row, photos, sectionId),
      }))} />
    ) : renderGrid(rows.slice(page * pageSize, (page + 1) * pageSize)) : <p>{tr ? 'Eşleşen kayıt bulunamadı.' : 'No matching entries.'}</p>}
    {sectionId !== 'gangs' && pages > 1 ? <nav aria-label={tr ? 'Sayfalar' : 'Pages'} className="mt-4 flex items-center gap-4">
      <button type="button" disabled={page === 0} className="px-2 py-1 disabled:opacity-40" onClick={() => setPage(page - 1)}>{tr ? 'Önceki' : 'Previous'}</button>
      <span>{page + 1} / {pages}</span>
      <button type="button" disabled={page + 1 >= pages} className="px-2 py-1 disabled:opacity-40" onClick={() => setPage(page + 1)}>{tr ? 'Sonraki' : 'Next'}</button>
    </nav> : null}
  </ModuleFrame>
}
