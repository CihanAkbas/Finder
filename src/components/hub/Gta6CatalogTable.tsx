'use client'

import { Gta6CatalogPhoto } from './Gta6CatalogPhoto'
import Link from 'next/link'
import { useState } from 'react'
import type { GameMarker } from '@/types/game'
import type { Vehicle, Weapon } from '@/store/slice'
import { markerGuide } from '@/lib/markerGuides'

export type TableRow = {
  id: string
  title: string
  pins: GameMarker[]
  photo?: { image: string; source: string }
  metadata?: CatalogValues
  entry?: Vehicle | (Partial<Weapon> & Pick<Weapon, 'class'> & { clipSize?: number })
}
export type CatalogValues = Record<string, string | number | string[] | undefined>

export const ratings: Record<string, [string, string, number, number, number]> = {
  'truffadeandrewnodesthrax': ['Truffade', 'Bugatti Divo / Italdesign Zerouno', 9.2, 292, 847],
  'truffadethrax': ['Truffade', 'Bugatti Divo / Italdesign Zerouno', 8.7, 286, 824],
  'progenseasprayemerus': ['Progen', 'McLaren Senna', 8.9, 213, 863],
  'progenhoneycombemerus': ['Progen', 'McLaren Senna', 8.9, 213, 862],
  'progenblackwidowemerus': ['Progen', 'McLaren Senna', 8.9, 212, 863],
}
export const weaponSpecs: Record<string, [number, number]> = {
  hawklittle38: [2.5, 1075],
  duke556assaultrifle: [5, 1450],
  dukearms556assaultrifle: [5, 1450],
  scorpioakulus: [7, 3000],
}
export type Kind = 'vehicles' | 'weapons' | 'animals'

export function Gta6CatalogTable({ rows, kind, locale }: { rows: (TableRow & { values: CatalogValues })[]; kind: Kind; locale: 'en' | 'tr' }) {
  const tr = locale === 'tr'
  const [open, setOpen] = useState<string | null>(null)
  const labels = kind === 'vehicles'
    ? (tr ? ['Marka', 'Model', 'Sınıf', 'Gerçek araç', 'Hız', 'Arazi', 'Asfalt'] : ['Make', 'Model', 'Class', 'Real vehicle', 'Speed', 'Off-road', 'Road'])
    : kind === 'weapons'
      ? (tr ? ['Silah', 'Sınıf', 'Hasar', 'Şarjör', 'Fiyat'] : ['Weapon', 'Class', 'Damage', 'Magazine', 'Price'])
      : (tr ? ['Hayvan veya nokta', 'Tür', 'Yaşam alanı / Bölge'] : ['Animal or location', 'Type', 'Habitat / Region'])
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
        const values = row.values
        const display = (value: CatalogValues[string]) => Array.isArray(value) ? value.join(' · ') : value
        const image = row.photo?.image
        const source = row.photo?.source ?? 'https://www.gtabase.com/gta-6/' + kind + '/'
        const fields = kind === 'vehicles'
          ? [values.maker, row.title, values.category, values.real, values.speed !== undefined ? values.speed + '/10'
            : values.topSpeed ? values.topSpeed + ' km/h' : undefined, values.offRoad, values.road]
          : kind === 'weapons'
            ? [row.title, values.category, typeof values.damage === 'number' && values.damage <= 10 ? values.damage + '/10' : values.damage,
              values.magazine, typeof values.price === 'number' ? money(values.price) : values.price]
            : [row.title.replace(/^Hotspot - /, ''), values.category, values.habitat ?? values.region]
        const nameColumn = kind === 'vehicles' ? 1 : 0
        const guide = open === row.id && pin ? markerGuide(pin, locale) : undefined
        return <tbody key={row.id} className="border-t border-white/10">
          <tr className="bg-white/[0.02] transition-colors hover:bg-white/5">
            <td className="px-3 py-2">
              {image ? <Gta6CatalogPhoto key={image} src={image} alt={row.title} width={96} height={56} fallback={tr ? 'Görsel yok' : 'No image'} className="grid h-14 w-24 place-items-center rounded-md bg-slate-900 object-contain text-xs text-slate-400" />
                : <span className="flex h-14 w-24 items-center justify-center rounded-md bg-slate-900 text-xs text-slate-400">{tr ? 'Görsel yok' : 'No image'}</span>}
            </td>
            {fields.map((field, index) => <td key={labels[index]} className={'px-3 py-2 ' + (index === nameColumn ? 'min-w-44 font-semibold' : 'text-slate-300')}>{display(field) ?? '—'}</td>)}
            <td className="whitespace-nowrap px-3 py-2"><button type="button" onClick={() => setOpen(open === row.id ? null : row.id)}
              aria-expanded={open === row.id} aria-label={row.title + (tr ? ' ayrıntıları' : ' details')}
              className="rounded-md border border-white/15 px-3 py-2 text-emerald-200">{tr ? 'Detay' : 'Details'}</button></td>
          </tr>
          {open === row.id ? <tr><td colSpan={labels.length + 2} className="px-4 py-3">
            <div className="max-w-[min(80vw,42rem)] space-y-2 whitespace-normal text-slate-300">
              {values.seats ?? vehicle?.seats ? <p>{tr ? 'Koltuk' : 'Seats'}: {display(values.seats ?? vehicle?.seats)}</p> : null}
              {(kind === 'vehicles'
                ? [['set', 'Özel araç seti', 'Standout set'], ['registration', 'Kayıt durumu', 'Registration'], ['registrationCost', 'Kayıt ücreti', 'Registration cost'],
                  ['security', 'Güvenlik', 'Security'], ['access', 'Erişim', 'Access'], ['tracker', 'Takip cihazı', 'Tracker'], ['storage', 'Depolama', 'Storage']]
                : kind === 'weapons'
                  ? [['maker', 'Üretici', 'Manufacturer'], ['type', 'Silah türü', 'Weapon type'], ['real', 'Gerçek silah', 'Real-life weapon'],
                    ['handling', 'Kullanım', 'Handling'], ['accuracy', 'İsabet', 'Accuracy'], ['range', 'Menzil', 'Range']]
                  : [['size', 'Boyut', 'Size'], ['recommended', 'Önerilen silah', 'Recommended weapon']])
                .filter(([field]) => values[field] !== undefined).map(([field, turkish, english]) =>
                  <p key={field}>{tr ? turkish : english}: {field === 'registrationCost' && typeof values[field] === 'number' ? money(values[field]) : display(values[field])}</p>)}
              {vehicle?.drivetrain ? <p>{tr ? 'Çekiş' : 'Drive'}: {vehicle.drivetrain}</p> : null}
              {vehicle?.sellValue ? <p>{tr ? 'Satış değeri' : 'Sell value'}: {money(vehicle.sellValue)}</p> : null}
              {guide ? <p>{guide.summary}</p> : null}
              {[...(guide?.directions ?? []), ...(guide?.requirements ?? []), ...(guide?.warnings ?? [])].map(note => <p key={note}>{note}</p>)}
              {row.pins.map((item, index) => <Link key={item.id} className="mr-3 inline-block text-emerald-200 underline" href={'/gta6/map?pin=' + encodeURIComponent(item.id)}>
                {tr ? 'Haritada aç' : 'Open on map'}{row.pins.length > 1 ? ' ' + (index + 1) : ''}
              </Link>)}
              <a href={source} className="block text-xs text-slate-400 underline" target="_blank" rel="noreferrer">GTABase</a>
            </div>
          </td></tr> : null}
        </tbody>
      })}
    </table>
  </div>
}
