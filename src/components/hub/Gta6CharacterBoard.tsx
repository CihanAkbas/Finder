'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { gta6 } from '@/config/games/gta6/config'
import { characterGroups, gta6Characters, type CharacterGroup } from '@/config/games/gta6/characters'
import portraits from '@/config/games/gta6/characterPortraits.json'
import story from '@/config/games/gta6/storyMissions.json'
import missionNarration from '@/config/games/gta6/missionNarration.json'
import { Gta6CatalogPhoto } from './Gta6CatalogPhoto'
import { NarrationLines } from './NarrationLines'
import { useI18n } from '@/i18n/provider'

const portraitOf = portraits as Record<string, string>
const sideNarrationKey: Record<string, keyof typeof missionNarration> = {
  'Kitty Litter': 'Take Out Kitty Litter',
  'Skunk Ape': 'Skunk Apeology 101',
  'Dodos Rising': 'Dodos Rising',
  'The Final Flush': 'The Final Flush',
}
const missions = new Map(story.chapters.flatMap(chapter => chapter.missions.map(mission => [mission.id, mission.title] as const)))
const order: CharacterGroup[] = ['lead', 'major', 'support', 'stranger', 'minor']

export function Gta6CharacterBoard() {
  const { locale } = useI18n()
  const tr = locale === 'tr'
  const [group, setGroup] = useState<CharacterGroup | 'all'>('all')
  const [query, setQuery] = useState('')
  const needle = query.trim().toLocaleLowerCase(locale)
  const rows = useMemo(() => gta6Characters.filter(person => {
    if (group !== 'all' && person.group !== group) return false
    if (!needle) return true
    return [person.name, person.actor, tr ? person.tr : person.en, person.sideQuest].some(value => value?.toLocaleLowerCase(locale).includes(needle))
  }), [group, needle, locale, tr])

  return <>
    <p className="mb-4 text-sm leading-6 text-slate-400">{tr
      ? 'Adlar, seslendirenler ve hikâyedeki yerleri bir arada. Uzun kaynak metinleri kopyalanmadı; her kart kısa bir özet.'
      : 'Names, actors and where they sit in the story. Each card is a short summary.'}</p>
    <div className="mb-4 flex flex-wrap gap-2">
      <button type="button" aria-pressed={group === 'all'} className="rounded-full border border-white/15 px-3 py-1.5 text-sm aria-pressed:border-emerald-300 aria-pressed:text-emerald-300" onClick={() => setGroup('all')}>{tr ? 'Tümü' : 'All'} ({gta6Characters.length})</button>
      {order.map(id => <button key={id} type="button" aria-pressed={group === id} className="rounded-full border border-white/15 px-3 py-1.5 text-sm aria-pressed:border-emerald-300 aria-pressed:text-emerald-300" onClick={() => setGroup(id)}>{tr ? characterGroups[id].tr : characterGroups[id].en}</button>)}
    </div>
    <label className="mb-4 grid max-w-md gap-1 text-sm">{tr ? 'Ada veya sese göre ara' : 'Search by name or actor'}
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} className="rounded-lg border border-white/15 bg-slate-900 px-3 py-2" />
    </label>
    <p className="mb-3 text-sm text-white/70">{rows.length} {tr ? 'karakter' : 'characters'}</p>
    <div className="space-y-6">
      {order.filter(id => rows.some(person => person.group === id)).map(id => <section key={id}>
        <h2 className="mb-3 font-semibold">{tr ? characterGroups[id].tr : characterGroups[id].en}</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {rows.filter(person => person.group === id).map(person => {
            const pin = person.pinId ? gta6.markers.find(marker => marker.id === person.pinId) : undefined
            const photo = portraitOf[person.name]
            return <li key={person.name} className="overflow-hidden rounded-xl border border-white/10">
              {photo ? <Gta6CatalogPhoto src={photo} alt={person.name} width={640} height={360} className="aspect-video w-full bg-slate-900 object-contain" fallback={tr ? 'Görsel yok' : 'No image'} /> : null}
              <div className="p-4">
                <h3 className="font-display text-xl">{person.name}</h3>
                {person.actor ? <p className="mt-1 text-xs text-slate-400">{tr ? 'Ses' : 'Actor'}: {person.actor}</p> : null}
                <p className="mt-2 text-sm text-slate-300">{tr ? person.tr : person.en}</p>
                <ul className="mt-3 flex flex-wrap gap-2 text-sm text-emerald-300">
                  {person.missions?.map(slug => {
                    const title = missions.get('gta6-mission-' + slug)
                    return title ? <li key={slug}><Link className="underline" href={'/gta6/checklist?mission=' + encodeURIComponent(title)}>{title}</Link></li> : null
                  })}
                  {person.sideQuest ? <li>{person.sideQuest}</li> : null}
                </ul>
                {tr && person.sideQuest && sideNarrationKey[person.sideQuest] ? <div className="mt-3 space-y-3 text-sm leading-6 text-slate-400">
                  {missionNarration[sideNarrationKey[person.sideQuest]].map((scene) => <div key={scene.scene}>
                    <p className="text-slate-300">{scene.scene}</p>
                    <NarrationLines text={scene.text} />
                  </div>)}
                </div> : null}
                {pin ? <Link className="mt-3 inline-block text-sm text-sky-300" href={'/gta6/map?pin=' + encodeURIComponent(pin.id)}>{tr ? 'İlgili konumu aç' : 'Open related location'} ↗</Link> : null}
              </div>
            </li>
          })}
        </ul>
      </section>)}
    </div>
    {rows.length ? null : <p>{tr ? 'Eşleşen karakter yok.' : 'No matching characters.'}</p>}
    <a className="mt-4 inline-block text-sm text-slate-400 underline" href="https://www.gtabase.com/gta-6/characters/" target="_blank" rel="noreferrer">{tr ? 'Karakter kaynağı · GTABase' : 'Character source · GTABase'}</a>
  </>
}
