'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import type { GameMarker } from '@/types/game'
import type { Vehicle, Weapon } from '@/store/slice'
import { markerGuide } from '@/lib/markerGuides'
import { vehicleClass, weaponClass } from '@/i18n/catalog'

export type TableRow = {
  id: string
  title: string
  pins: GameMarker[]
  entry?: Vehicle | (Partial<Weapon> & Pick<Weapon, 'class'> & { clipSize?: number })
}

const ratings: Record<string, [string, string, number, number, number]> = {
  'truffadeandrewnodesthrax': ['Truffade', 'Bugatti Divo / Italdesign Zerouno', 9.2, 292, 847],
  'progenseasprayemerus': ['Progen', 'McLaren Senna', 8.9, 213, 863],
  'progenhoneycombemerus': ['Progen', 'McLaren Senna', 8.9, 213, 862],
  'progenblackwidowemerus': ['Progen', 'McLaren Senna', 8.9, 212, 863],
}
const wildlife: Record<string, [string, string, string]> = {
  'Mountain lion': ['mountain-lion', 'https://commons.wikimedia.org/wiki/File:P-22-Mountain-Lion.jpg', 'National Park Service'],
  'Unique Black Bear': ['black-bear', 'https://commons.wikimedia.org/wiki/File:American_black_bear_-_FWS.jpg', 'Steve Maslowski / USFWS'],
  'Hotspot - Bluegill': ['bluegill', 'https://commons.wikimedia.org/wiki/File:Bluegill_fish_underwater.jpg', 'Eric Engbretson / USFWS'],
  'Hotspot - Atlantic Tarpon': ['atlantic-tarpon', 'https://commons.wikimedia.org/wiki/File:Atlantic_tarpon.jpg', 'NOAA'],
}
const weaponSpecs: Record<string, [number, number]> = {
  hawklittle38: [2.5, 1075],
  duke556assaultrifle: [5, 1450],
  dukearms556assaultrifle: [5, 1450],
  scorpioakulus: [7, 3000],
}
type Kind = 'vehicles' | 'weapons' | 'animals'
const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')

export function Gta6CatalogTable({ rows, kind, locale }: { rows: TableRow[]; kind: Kind; locale: 'en' | 'tr' }) {
  const tr = locale === 'tr'
  const [open, setOpen] = useState<string | null>(null)
  const labels = kind === 'vehicles'
    ? (tr ? ['Marka', 'Model', 'Sınıf', 'Gerçek araç', 'Hız', 'Arazi', 'Asfalt'] : ['Make', 'Model', 'Class', 'Real vehicle', 'Speed', 'Off-road', 'Road'])
    : kind === 'weapons'
      ? (tr ? ['Silah', 'Sınıf', 'Hasar', 'Şarjör', 'Fiyat'] : ['Weapon', 'Class', 'Damage', 'Magazine', 'Price'])
      : (tr ? ['Hayvan veya nokta', 'Tür', 'Bölge'] : ['Animal or location', 'Type', 'Region'])
  const money = (amount?: number) => amount ? new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount) : '—'
  return <div className="overflow-x-auto rounded-xl border border-white/10">
    <table className="w-full min-w-max border-collapse text-left text-sm">
      <thead className="bg-slate-900 text-xs text-slate-300"><tr>
        <th scope="col" className="px-3 py-3"><span className="sr-only">{tr ? 'Görsel' : 'Image'}</span></th>
        {labels.map(label => <th scope="col" key={label} className="whitespace-nowrap px-3 py-3">{label}</th>)}
        <th scope="col" className="px-3 py-3"><span className="sr-only">{tr ? 'İşlemler' : 'Actions'}</span></th>
      </tr></thead>
      {rows.map(row => {
        const pin = row.pins[0]
        const entry = row.entry
        const vehicle = entry && 'topSpeedKmh' in entry ? entry : undefined
        const weapon = entry && !('topSpeedKmh' in entry) ? entry : undefined
        const stats = ratings[key(row.title)]
        const spec = weaponSpecs[key(row.title)]
        const animalPhoto = kind === 'animals' ? wildlife[pin?.title ?? ''] : undefined
        const image = animalPhoto ? '/catalog/wildlife/' + animalPhoto[0] + '.webp'
          : row.pins.find(item => item.image?.startsWith('https://media.mapgenie.io/storage/media/'))?.image
        const taggedRegion = pin?.description.split('\n')[0].split(' · ')[1]
        const type = pin?.category === 'mg-29099' ? (tr ? 'Balık avı' : 'Fishing')
          : pin?.category === 'community-hunting' ? (tr ? 'Avlanma alanı' : 'Hunting area') : (tr ? 'Özel hayvan' : 'Unique animal')
        const fields = kind === 'vehicles'
          ? [vehicle?.manufacturer || stats?.[0], row.title, vehicle ? vehicleClass(locale, vehicle.class) : stats ? 'Super' : undefined,
            stats?.[1], stats ? stats[2] + '/10' : vehicle?.topSpeedKmh ? vehicle.topSpeedKmh + ' km/h' : undefined, stats?.[3], stats?.[4]]
          : kind === 'weapons'
            ? [row.title, weapon ? weaponClass(locale, weapon.class) : undefined, spec ? spec[0] + '/10' : weapon?.damage || undefined, weapon?.magazine || weapon?.clipSize || undefined, money(spec?.[1] ?? weapon?.price)]
            : [row.title.replace(/^Hotspot - /, ''), type, taggedRegion]
        const nameColumn = kind === 'vehicles' ? 1 : 0
        const guide = open === row.id && pin ? markerGuide(pin, locale) : undefined
        return <tbody key={row.id} className="border-t border-white/10">
          <tr className="bg-white/[0.02] transition-colors hover:bg-white/5">
            <td className="px-3 py-2">
              {image ? <Image src={image} alt={row.title} width={96} height={56} className="h-14 w-24 rounded-md bg-slate-900 object-contain" />
                : <span className="flex h-14 w-24 items-center justify-center rounded-md bg-slate-900 text-xs text-slate-400">{tr ? 'Görsel yok' : 'No image'}</span>}
            </td>
            {fields.map((field, index) => <td key={labels[index]} className={`px-3 py-2 ${index === nameColumn ? 'min-w-44 font-semibold' : 'text-slate-300'}`}>{field ?? '—'}</td>)}
            <td className="whitespace-nowrap px-3 py-2"><button type="button" onClick={() => setOpen(open === row.id ? null : row.id)}
              aria-expanded={open === row.id} aria-label={row.title + (tr ? ' ayrıntıları' : ' details')}
              className="rounded-md border border-white/15 px-3 py-2 text-emerald-200">{tr ? 'Detay' : 'Details'}</button></td>
          </tr>
          {open === row.id ? <tr><td colSpan={labels.length + 2} className="px-4 py-3">
            <div className="max-w-[min(80vw,42rem)] space-y-2 whitespace-normal text-slate-300">
              {vehicle?.seats ? <p>{tr ? 'Koltuk' : 'Seats'}: {vehicle.seats}</p> : null}
              {vehicle?.drivetrain ? <p>{tr ? 'Çekiş' : 'Drive'}: {vehicle.drivetrain}</p> : null}
              {vehicle?.sellValue ? <p>{tr ? 'Satış değeri' : 'Sell value'}: {money(vehicle.sellValue)}</p> : null}
              {guide ? <p>{guide.summary}</p> : null}
              {[...(guide?.directions ?? []), ...(guide?.requirements ?? []), ...(guide?.warnings ?? [])].map(note => <p key={note}>{note}</p>)}
              {row.pins.map((item, index) => <Link key={item.id} className="mr-3 inline-block text-emerald-200 underline" href={'/gta6/map?pin=' + encodeURIComponent(item.id)}>
                {tr ? 'Haritada aç' : 'Open on map'}{row.pins.length > 1 ? ' ' + (index + 1) : ''}
              </Link>)}
              {animalPhoto ? <a href={animalPhoto[1]} className="block text-xs text-slate-400 underline" target="_blank" rel="noreferrer">
                {tr ? 'Gerçek tür fotoğrafı' : 'Real species photograph'} · {animalPhoto[2]}
              </a> : null}
              {!entry && !guide && !animalPhoto ? <p>{tr ? 'Ayrıntı kaydı yok.' : 'No further details.'}</p> : null}
            </div>
          </td></tr> : null}
        </tbody>
      })}
    </table>
  </div>
}
