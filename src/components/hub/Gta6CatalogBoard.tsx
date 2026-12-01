'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ModuleFrame } from '@/components/layout/CompanionShell'
import { Gta6CatalogTable, type CatalogValues, type Kind, type TableRow } from './Gta6CatalogTable'
import { Gta6CatalogPhoto } from './Gta6CatalogPhoto'
import { catalogValues, filterFields, sortFields, weaponMake } from './gta6CatalogFilters'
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
  { id: 'characters', en: 'Characters', tr: 'Karakterler', categories: [], entries: [] },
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
type ReferenceItem = { id: number; name: string; image: string; source: string; values: CatalogValues }
type ReferenceCatalog = Record<Kind, ReferenceItem[]>
const vehicleMakes = [...new Set(vehicles.flatMap(vehicle => 'manufacturer' in vehicle && vehicle.manufacturer ? [vehicle.manufacturer] : []))]
  .sort((a, b) => b.length - a.length)
const controlClass = 'min-w-0 rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-slate-100 [color-scheme:dark]'

function catalogPhoto(row: CatalogRow, photos: PhotoIndex, kind: (typeof sections)[number]['id']) {
  const index = photos[kind]
  if (!index) return undefined
  const name = row.name.replace(/^(?:Hotspot\s*-\s*|Unique\s+)/i, '')
  const entry = row.entry
  const maker = kind === 'vehicles' ? vehicleMakes.find(make => name.toLowerCase().startsWith(make.toLowerCase() + ' '))
    : kind === 'weapons' ? weaponMake(name) : undefined
  const model = maker ? name.slice(maker.length + 1) : name
  const yearSuffix = model.replace(/^['’]?(\d{2}) (.+)$/, '$2 $1')
  const entryId = entry?.id ?? ''
  const id = entryId.startsWith('gta6-base-') ? entryId.slice('gta6-base-'.length) : ''
  return [name, ...row.aliases, model, yearSuffix, id].map(normalize).map(key => index[key]).find(Boolean)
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

function referenceRows(items: ReferenceItem[], local: CatalogRow[], photos: PhotoIndex, kind: Kind): CatalogRow[] {
  const index = new Map<string, ReferenceItem | null>()
  for (const item of items) {
    const maker = typeof item.values.maker === 'string' ? item.values.maker + ' ' : ''
    const slug = new URL(item.source).pathname.split('/').filter(Boolean).at(-1) ?? ''
    for (const alias of new Set([item.name, maker + item.name, slug].map(catalogKey))) {
      index.set(alias, index.has(alias) ? null : item)
    }
  }
  const matches = new Map<number, CatalogRow[]>()
  for (const row of local) {
    const name = kind === 'animals' ? row.name.replace(/^(?:Hotspot\s*-\s*|Unique\s+)/i, '') : row.name
    const photo = catalogPhoto(row, photos, kind)
    const slug = photo ? new URL(photo.source).pathname.split('/').filter(Boolean).at(-1) ?? '' : ''
    const item = [name, ...row.aliases, slug].map(catalogKey).map(key => index.get(key)).find(Boolean)
    if (item) {
      const rows = matches.get(item.id) ?? []
      rows.push(row)
      matches.set(item.id, rows)
    }
  }
  return items.map(item => {
    const localMatches = matches.get(item.id) ?? []
    return {
      id: 'reference-' + item.id, name: item.name, metadata: item.values,
      photo: { image: item.image, source: item.source },
      aliases: [
        ...(typeof item.values.maker === 'string' ? [item.values.maker + ' ' + item.name] : []),
        ...localMatches.flatMap(row => [row.name, ...row.aliases]),
      ],
      pins: localMatches.flatMap(row => row.pins),
      entry: localMatches.find(row => row.entry)?.entry,
    }
  })
}

function filterValues(value: CatalogValues[string]) {
  return Array.isArray(value) ? value : value === undefined ? [] : [value]
}

function catalogSortValue(value: CatalogValues[string], field: string) {
  if (field !== 'registrationCost' || typeof value !== 'string') return value
  const amount = value.match(/^\$?([\d,]+)/)?.[1]
  return amount ? Number(amount.replace(/,/g, '')) : undefined
}

export function Gta6CatalogBoard() {
  const params = useSearchParams()
  const requestedKind = params.get('kind')
  const section = sections.find(item => item.id === (requestedKind === 'weapon' ? 'weapons' : requestedKind))
    ?? sections.find(item => item.id === 'vehicles')!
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
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [sort, setSort] = useState('name')
  const [descending, setDescending] = useState(false)
  const [finderRecords, setFinderRecords] = useState(Boolean(initialQuery))
  const [photos, setPhotos] = useState<PhotoIndex>({})
  const [reference, setReference] = useState<ReferenceCatalog>()
  useEffect(() => {
    const controller = new AbortController()
    fetch('/catalog-photos.local.json', { signal: controller.signal })
      .then(response => response.ok ? response.json() : undefined)
      .then(data => { if (data) setPhotos(data) })
      .catch(() => {})
    fetch('/gta6-catalog.json', { signal: controller.signal })
      .then(response => response.ok ? response.json() : undefined)
      .then(data => { if (data) setReference(data) })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const section = sections.find(item => item.id === sectionId)!
  const kind = sectionId === 'vehicles' || sectionId === 'weapons' || sectionId === 'animals' ? sectionId : undefined
  const fields = kind ? filterFields[kind] : []
  const ordering = kind ? sortFields[kind] : []
  const search = query.trim().toLocaleLowerCase(locale)
  const local = catalogRows(section)
  const entries = (kind && reference && !finderRecords ? referenceRows(reference[kind], local, photos, kind) : local)
    .map(row => {
      const item = { ...row, title: markerTitle(locale, row.name) }
      return { ...item, values: kind ? catalogValues(item, kind, locale) : {} }
    })
    .filter(row => [row.title, row.name, ...row.aliases].some(name => name.toLocaleLowerCase(locale).includes(search)))
  const matches = entries.filter(row => fields.every(([id, , , input]) => !filters[id] ||
    filterValues(row.values[id]).some(value => input
      ? String(value).toLocaleLowerCase(locale).includes(filters[id].trim().toLocaleLowerCase(locale))
      : String(value) === filters[id])))
  const categories = new Map<string, number>()
  for (const row of matches) {
    for (const category of filterValues(row.values.category).map(String)) categories.set(category, (categories.get(category) ?? 0) + 1)
  }
  const rows = matches.filter(row => !filters.categoryChip || filterValues(row.values.category).includes(filters.categoryChip)).sort((a, b) => {
    const left = sort === 'name' ? a.title : catalogSortValue(a.values[sort], sort)
    const right = sort === 'name' ? b.title : catalogSortValue(b.values[sort], sort)
    if (left === undefined) return right === undefined ? a.title.localeCompare(b.title, locale) : 1
    if (right === undefined) return -1
    const order = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), locale)
    return (descending ? -order : order) || a.title.localeCompare(b.title, locale)
  })
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const updateFilter = (id: string, value: string) => {
    setFilters(current => ({ ...current, [id]: value, ...(id === 'category' ? { categoryChip: '' } : {}) }))
    setPage(0)
  }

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
      {sections.map(item => <button key={item.id} type="button" aria-pressed={sectionId === item.id}
        className="rounded-lg border border-white/15 px-4 py-2 aria-pressed:border-emerald-300 aria-pressed:text-emerald-300"
        onClick={() => { setSection(item.id); setQuery(''); setPage(0); setFilters({}); setSort('name'); setDescending(false); setFinderRecords(false) }}>
        {tr ? item.tr : item.en}
      </button>)}
    </div>
    {sectionId === 'characters' ? <Gta6CharacterBoard /> : <>
    <div className="my-4 grid gap-3 rounded-xl border border-white/10 bg-slate-950/55 p-3 sm:grid-cols-2 xl:grid-cols-4">
      <label className="grid gap-1 text-sm">
        {tr ? 'Ada göre ara' : 'Search by name'}
        <input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(0) }} className={controlClass} />
      </label>
      {fields.map(([id, turkish, english, input]) => {
        const options = [...new Set(entries.flatMap(row => filterValues(row.values[id])))]
          .sort((a, b) => String(a).localeCompare(String(b), locale, { numeric: true }))
        return <label key={id} className="grid gap-1 text-sm">
          {tr ? turkish : english}
          {input ? <input type="search" value={filters[id] ?? ''} onChange={event => updateFilter(id, event.target.value)} className={controlClass} />
            : <select aria-label={tr ? turkish : english} value={filters[id] ?? ''} onChange={event => updateFilter(id, event.target.value)} className={controlClass} disabled={!options.length && !filters[id]}>
              <option value="">{options.length ? (tr ? 'Tümü' : 'All') : (tr ? 'Veri yok' : 'No data')}</option>
              {filters[id] && !options.some(option => String(option) === filters[id]) ? <option value={filters[id]}>{filters[id]}</option> : null}
              {options.map(option => <option key={option} value={option}>{option}</option>)}
            </select>}
        </label>
      })}
    </div>
    {categories.size > 0 || filters.categoryChip ? <div className="mb-4 flex flex-wrap gap-2" aria-label={tr ? 'Kategoriler' : 'Categories'}>
      {[...categories.keys(), ...(filters.categoryChip && !categories.has(filters.categoryChip) ? [filters.categoryChip] : [])].sort((a, b) => a.localeCompare(b, locale)).map(category =>
        <button key={category} type="button" aria-pressed={filters.categoryChip === category} onClick={() => updateFilter('categoryChip', filters.categoryChip === category ? '' : category)}
          className="rounded-full border border-white/15 px-3 py-1.5 text-sm aria-pressed:border-emerald-300 aria-pressed:bg-emerald-900/35">{category} ({categories.get(category) ?? 0})</button>)}
    </div> : null}
    <div className="my-4 flex flex-wrap items-center gap-3">
      {ordering.length ? <>
        <label className="flex items-center gap-2 text-sm">{tr ? 'Sırala' : 'Sort by'}
          <select aria-label={tr ? 'Sırala' : 'Sort by'} value={sort} className={controlClass} onChange={event => { setSort(event.target.value); setPage(0) }}>
            {ordering.map(([id, turkish, english]) => <option key={id} value={id}>{tr ? turkish : english}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => { setDescending(!descending); setPage(0) }} className={controlClass}>
          {descending ? (tr ? 'Azalan ↓' : 'Descending ↓') : (tr ? 'Artan ↑' : 'Ascending ↑')}
        </button>
        {query || Object.values(filters).some(Boolean) ? <button type="button" onClick={() => { setQuery(''); setFilters({}); setPage(0) }}
          className="text-sm text-emerald-200 underline">{tr ? 'Filtreleri temizle' : 'Clear filters'}</button> : null}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={finderRecords} onChange={event => { setFinderRecords(event.target.checked); setFilters({}); setPage(0) }} />
          {tr ? 'Finder kayıtları' : 'Finder records'}
        </label>
      </> : null}
      <span className="text-sm text-white/70" aria-live="polite">{rows.length} {tr ? 'kayıt' : 'entries'}</span>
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
            {cover ? <Gta6CatalogPhoto key={cover.image} src={cover.image} alt={node?.name ?? category} width={160} height={90} className="mb-3 rounded-md" /> : null}
            {renderGrid(matches)}
          </section>
        })}
      </div>
    ) : sectionId === 'vehicles' || sectionId === 'weapons' || sectionId === 'animals' ? (
      <Gta6CatalogTable key={sectionId} kind={sectionId} locale={locale} rows={rows.slice(page * pageSize, (page + 1) * pageSize).map(row => ({
        ...row, photo: row.photo ?? catalogPhoto(row, photos, sectionId),
      }))} />
    ) : renderGrid(rows.slice(page * pageSize, (page + 1) * pageSize)) : <p>{tr ? 'Eşleşen kayıt bulunamadı.' : 'No matching entries.'}</p>}
    {sectionId !== 'gangs' && pages > 1 ? <nav aria-label={tr ? 'Sayfalar' : 'Pages'} className="mt-4 flex items-center gap-4">
      <button type="button" disabled={page === 0} className="px-2 py-1 disabled:opacity-40" onClick={() => setPage(page - 1)}>{tr ? 'Önceki' : 'Previous'}</button>
      <span>{page + 1} / {pages}</span>
      <button type="button" disabled={page + 1 >= pages} className="px-2 py-1 disabled:opacity-40" onClick={() => setPage(page + 1)}>{tr ? 'Sonraki' : 'Next'}</button>
    </nav> : null}
    </>}
  </ModuleFrame>
}
