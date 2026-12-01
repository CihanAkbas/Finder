'use client'

import Link from 'next/link'
import Image from 'next/image'
import { gta6 } from '@/config/games/gta6/config'
import { characterProfiles } from '@/config/games/gta6/referenceIndex'
import portraits from '@/config/games/gta6/characterPortraits.json'
import story from '@/config/games/gta6/storyMissions.json'
import { useI18n } from '@/i18n/provider'

const missions = new Map(story.chapters.flatMap(chapter => chapter.missions.map(mission => [mission.id, mission.title] as const)))

export function Gta6CharacterBoard() {
  const { locale } = useI18n()
  const tr = locale === 'tr'
  return <>
    <div className="grid gap-3 md:grid-cols-2">
      {characterProfiles.map(([name, en, turkish, missionIds, pinId, sideQuest]) => {
        const pin = gta6.markers.find(marker => marker.id === pinId)
        return <article key={name} className="overflow-hidden rounded-xl border border-white/10">
          <Image src={portraits[name]}
            alt={name}
            width={640} height={360} sizes="(min-width: 768px) 50vw, 100vw"
            className="aspect-video w-full bg-slate-900 object-contain" />
          <div className="p-4">
          <h2 className="font-display text-xl">{name}</h2>
          <p className="mt-2 text-sm text-slate-300">{tr ? turkish : en}</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm text-emerald-300">
            {missionIds.map(slug => {
              const title = missions.get('gta6-mission-' + slug)
              return title ? <li key={slug}><Link className="underline" href={'/gta6/checklist?mission=' + encodeURIComponent(title)}>{title}</Link></li> : null
            })}
            {sideQuest ? <li>{sideQuest}</li> : null}
          </ul>
          {pin ? <Link className="mt-3 inline-block text-sm text-sky-300" href={'/gta6/map?pin=' + encodeURIComponent(pin.id)}>{tr ? 'İlgili konumu aç' : 'Open related location'} ↗</Link> : null}
          </div>
        </article>
      })}
    </div>
    <a className="mt-4 inline-block text-sm text-slate-400 underline" href="https://www.gtabase.com/gta-6/characters/" target="_blank" rel="noreferrer">{tr ? 'Karakter kaynağı · GTABase' : 'Character source · GTABase'}</a>
  </>
}
