'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { completionLayers } from '@/config/games/gta6/referenceIndex'
import { Gta6AchievementList } from './Gta6AchievementList'
import { KittyLitterGuide } from './KittyLitterGuide'
import { useState } from 'react'
import { getCompanion } from '@/config/companion'
import { getGame } from '@/config/games'
import { ModuleFrame } from '@/components/layout/CompanionShell'
import { useCompanionStore } from '@/store/useCompanionStore'
import { useI18n } from '@/i18n/provider'
import { checklistDetail } from '@/i18n/checklistText'
import { missionStepTr } from '@/i18n/missionStepTr'
import { NarrationLines } from './NarrationLines'
import missionFacts from '@/config/games/gta6/missionFacts.json'
import missionNarration from '@/config/games/gta6/missionNarration.json'
import missionTalks from '@/config/games/gta6/missionTalks.json'
import { storyProgress } from '@/lib/storyProgress'
import { isChecklistComplete, weightedCompletion } from '@/lib/checklist'
import type { ChecklistItem } from '@/store/slice'

const mapCoverage: Record<string, { total: number; categories: string[] }> = {
  'gta6-banks': { total: 22, categories: ['mg-29022', 'mg-29023'] },
  'gta6-payday': { total: 7, categories: ['mg-29024'] },
  'gta6-underwater': { total: 33, categories: ['community-underwater'] },
  'gta6-meditation': { total: 18, categories: ['mg-29196'] },
  'gta6-flamingos': { total: 125, categories: ['community-cocaine-flamingo'] },
  'gta6-golf': { total: 3, categories: ['mg-29015'] },
  'gta6-hoops': { total: 100, categories: ['mg-29011'] },
  'gta6-drones': { total: 42, categories: ['mg-29142'] },
  'gta6-stunts': { total: 397, categories: ['mg-29019', 'mg-29057', 'mg-29059', 'mg-29060'] },
}

const titles: Record<string, string> = {
  'Animals discovered': 'İncelenen hayvanlar', 'Main story': 'Ana hikâye', 'Optional missions': 'Yan görevler', 'Illegal operations': 'Yasa dışı operasyonlar', 'Bank robberies': 'Banka soygunları', 'Payday loan jobs': 'Kredi ofisi işleri', 'Smash and grabs': 'Vitrin soygunları', 'Stick ups': 'Silahlı soygunlar', 'Narcotics fenced': 'Satılan uyuşturucu', 'Jewelry fenced': 'Satılan mücevher', 'Marked bills fenced': 'Satılan işaretli para', 'Vaults hit': 'Açılan kasalar', 'Vehicles fenced': 'Satılan araçlar', 'Kenton sets': 'Kenton hazine setleri', 'Collectible card sets': 'Koleksiyon kartı setleri', 'WAiNK scans': 'WAiNK taramaları', 'Underwater discoveries': 'Su altı keşifleri', Magazines: 'Dergiler', 'Meditation spots': 'Meditasyon noktaları', 'Cocaine flamingos': 'Kokain flamingoları', 'Unique playlists': 'Özel çalma listeleri', 'Discovered styles': 'Keşfedilen stiller', 'Unique races won': 'Kazanılan farklı yarışlar', 'Race challenge golds': 'Yarış mücadelelerinde altın', 'Shooting range golds': 'Atış poligonunda altın', 'Arcade games': 'Atari oyunları', 'Pool opponents': 'Bilardo rakipleri', 'Golf locations': 'Mini golf sahaları', 'Basketball hoops': 'Basketbol potaları', 'Drone time trials': 'Drone zaman denemeleri', Stunts: 'Akrobasi hareketleri', Challenges: 'Meydan okumalar', "Bret's target decks": 'Bret hedef desteleri', 'Vehicles discovered': 'Keşfedilen araçlar', 'Weapons discovered': 'Keşfedilen silahlar',
}

const tabs = ['story', 'completion', 'trophies', 'extras', 'kitty'] as const
type ProgressTab = (typeof tabs)[number]

function MissionBrief({ title, tr, summary }: { title: string; tr: boolean; summary: string }) {
  const fact = missionFacts[title as keyof typeof missionFacts]
  const talks = missionTalks[title as keyof typeof missionTalks]
  const narration = missionNarration[title as keyof typeof missionNarration]
  const narrationBlock = tr && narration?.length ? <div className="space-y-2">
    <p className="text-slate-300">Anlatım</p>
    {narration.map((scene) => <div key={scene.scene}>
      <p className="text-slate-300">{scene.scene}</p>
      <NarrationLines text={scene.text} />
    </div>)}
  </div> : null
  if (!fact) return <div className="space-y-2 pt-1"><p>{summary}</p>{narrationBlock}</div>
  const people = [
    fact.giver.length ? `${tr ? 'Veren' : 'Giver'}: ${fact.giver.join(', ')}` : '',
    fact.playable.length ? `${tr ? 'Oynanan' : 'Playable'}: ${fact.playable.join(', ')}` : '',
    fact.featuring.length ? `${tr ? 'Birlikte' : 'With'}: ${fact.featuring.join(', ')}` : '',
  ].filter(Boolean)
  return <div className="space-y-2 pt-2">
    <p>{summary}</p>
    {people.length ? <p>{people.join(' · ')}</p> : null}
    <ol className="list-decimal space-y-1 pl-4">
      {fact.steps.map((step) => <li key={step}>{tr ? missionStepTr(step) : step}</li>)}
    </ol>
    {narrationBlock}
    {talks?.length ? <div className="space-y-2">
      <p className="text-slate-300">{tr ? 'Konuşmalar' : 'Conversations'}</p>
      {talks.map((talk) => <div key={talk.q}>
        <p>{tr ? talk.qTr : talk.q}</p>
        <ul className="list-disc space-y-1 pl-4">
          {talk.options.map((option) => <li key={option.label}><span className="text-slate-200">{tr ? option.labelTr : option.label}.</span> {tr ? option.effectTr : option.effect}</li>)}
        </ul>
      </div>)}
    </div> : null}
  </div>
}

export function gta6GoalLabel(title: string, tr: boolean) {
  return tr ? titles[title] ?? title : title
}

export function Gta6ChecklistBoard() {
  const params = useSearchParams()
  const mission = params.get('mission') ?? ''
  const requested = params.get('tab')
  const initialTab: ProgressTab = tabs.includes(requested as ProgressTab) ? requested as ProgressTab : 'story'
  return <Checklist key={mission + initialTab} mission={mission} initialTab={initialTab} />
}

function Checklist({ mission, initialTab }: { mission: string; initialTab: ProgressTab }) {
  const { locale } = useI18n()
  const tr = locale === 'tr'
  const data = getCompanion('gta6')!
  const game = getGame('gta6')!
  const slice = useCompanionStore((state) => state.byGame.gta6)
  const completed = slice?.checklistDone ?? []
  const manual = new Set(completed)
  const found = new Set(slice?.found ?? [])
  const story = storyProgress(data.checklist, completed)
  const score = weightedCompletion(data.checklist, found, manual, game.markers)
  const [tab, setTab] = useState<ProgressTab>(initialTab)
  const [filter, setFilter] = useState<'all' | 'remaining' | 'done'>('all')
  const [query, setQuery] = useState(mission)
  const [openLocations, setOpenLocations] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const currentChapter = story.chapters.find((chapter) => chapter.items.some((item) => item.id === story.next?.id))?.id
  const label = (item: ChecklistItem) => gta6GoalLabel(item.title, tr)
  const matches = (item: ChecklistItem) => {
    const done = isChecklistComplete(item, found, manual, game.markers)
    return !(filter === 'remaining' && done) && !(filter === 'done' && !done) && `${label(item)} ${tr && item.detailTr ? item.detailTr : checklistDetail(locale, item.detail)}`.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale).trim())
  }
  const detail = (item: ChecklistItem) => (tr && item.detailTr ? item.detailTr : checklistDetail(locale, item.detail))
    .replace(/^Rehber ağırlığı %\d+\. /, '').replace(/\. Oyun içi %100 satırı tutunca işaretle\.$/, '.')
    .replace(/^Guide weight \d+%\. /, '').replace(/\. Tick when the in-game 100% line matches\.$/, '.')
  const renderRow = (item: ChecklistItem, index?: number) => {
    const done = isChecklistComplete(item, found, manual, game.markers)
    const mapId = item.mapId ?? item.markerId
    const pin = game.markers.find((marker) => marker.id === mapId)
    const layers = tab === 'completion' ? completionLayers[item.id.replace(/^gta6-/, '')] : undefined
    const locations = layers ? game.markers.filter(marker => layers.includes(marker.category)) : []
    const next = tab === 'story' && item.id === story.next?.id
    return (
      <li key={item.id} id={`check-${item.id}`} className={`rounded-xl border p-4 ${next ? 'border-emerald-400/40 bg-emerald-400/5' : 'border-white/10 bg-white/[0.02]'}`}>
        <div className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 size-5 shrink-0 accent-emerald-400" aria-label={`${label(item)} · ${tr ? 'tamamlandı' : 'completed'}`} checked={done} disabled={Boolean(item.collect)} onChange={() => useCompanionStore.getState().toggleChecklist('gta6', item.id, item.markerId)} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><h3 className={`text-sm font-semibold ${done ? 'text-slate-500' : 'text-slate-100'}`}>{index != null ? <span className="mr-2 font-mono text-xs text-slate-500">{String(index + 1).padStart(2, '0')}</span> : null}{label(item)}</h3>{item.storyOptional ? <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">{tr ? 'İSTEĞE BAĞLI' : 'OPTIONAL'}</span> : null}{item.missable ? <span className="rounded bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-300">{tr ? 'KAÇIRILABİLİR' : 'MISSABLE'}</span> : null}{next ? <span className="rounded bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-300">{tr ? 'SIRADAKİ' : 'NEXT'}</span> : null}</div>
            {item.pointOfNoReturn ? <p className="mt-2 text-xs text-amber-300">{tr ? 'Bölümde ilerlemeden önce bekleyen yan işleri kontrol et.' : 'Check pending side activities before advancing.'}</p> : null}{tab === 'story' || missionNarration[item.title as keyof typeof missionNarration] ? <details className="mt-1 text-xs leading-5 text-slate-400"><summary className="cursor-pointer">{tr ? 'Görev ayrıntısı' : 'Mission details'}</summary><MissionBrief title={item.title} tr={tr} summary={detail(item)} /></details> : <p className="mt-1 text-xs leading-5 text-slate-400">{detail(item)}</p>}
            {tab === 'completion' && item.share ? <p className="mt-1 text-xs text-emerald-300">{item.share}%</p> : null}
            {tab === 'completion' && mapCoverage[item.id] ? (() => {
              const coverage = mapCoverage[item.id]
              const have = game.markers.filter(marker => coverage.categories.includes(marker.category)).length
              const gap = coverage.total - have
              return <p className="mt-1 text-xs text-slate-500">{have === coverage.total
                ? (tr ? `Harita bu listeyle aynı: ${have} nokta.` : `The map matches this list: ${have} points.`)
                : have > coverage.total
                  ? (tr ? `Haritada ${have} kayıt var. %100 sayacı ${coverage.total} istiyor.` : `The map has ${have} records. The 100% counter asks for ${coverage.total}.`)
                  : (tr ? `Haritada ${have} nokta var. Oyundaki liste ${coverage.total}. Bu çekimde ${gap} konum eksik.` : `The map has ${have} points. The in-game list is ${coverage.total}. This snapshot is missing ${gap}.`)}</p>
            })() : null}
            {locations.length ? <div className="mt-2">
              <button type="button" className="text-xs text-sky-300" aria-expanded={openLocations === item.id}
                onClick={() => setOpenLocations(openLocations === item.id ? null : item.id)}>
                {tr ? 'İlgili harita noktaları' : 'Related map locations'} ({locations.length})
              </button>
              {openLocations === item.id ? <ul className="mt-2 max-h-52 space-y-1 overflow-auto text-xs">
                {locations.map(location => <li key={location.id}><Link className="text-sky-200 underline" href={'/gta6/map?pin=' + encodeURIComponent(location.id)}>{location.title}</Link></li>)}
              </ul> : null}
            </div> : null}
            {pin ? <Link href={`/gta6/map?pin=${pin.id}&x=${pin.x}&y=${pin.y}&z=15`} className="mt-2 inline-block text-xs text-sky-300">{tr ? 'Haritada göster' : 'View on map'} ↗</Link> : null}
          </div>
        </div>
      </li>
    )
  }
  const otherRows = data.checklist.filter((item) => tab === 'completion' ? item.requiredFor100 : !item.requiredFor100 && !item.id.startsWith('gta6-mission-') && !item.storyOptional).filter(matches)
  return (
    <ModuleFrame title={tr ? 'İlerlemen' : 'Your progress'} kicker="GTA VI">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={tr ? 'İlerleme görünümü' : 'Progress view'}>
        {([['story', tr ? 'Hikâye akışı' : 'Story order'], ['completion', tr ? 'Oyunu %100 tamamlama' : '100% completion'], ['trophies', tr ? 'Başarımlar' : 'Achievements'], ['extras', tr ? 'Yan işler' : 'Side activities'], ['kitty', 'Kitty Litter']] as const).map(([id, text]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={`min-h-11 rounded-lg px-4 text-sm ${tab === id ? 'bg-emerald-400 text-[#04140e]' : 'border border-white/10 text-slate-300'}`} onClick={() => { setTab(id); setFilter('all'); setQuery('') }}>{text}</button>)}
      </div>
      {tab === 'kitty' ? <KittyLitterGuide /> : tab === 'trophies' ? <Gta6AchievementList tr={tr} /> : <>
      {tab !== 'extras' ? <div className="rounded-xl border border-white/10 p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3"><h2 className="font-display text-xl">{tab === 'story' ? (tr ? 'Takip edilen hikâye görevleri' : 'Tracked story missions') : (tr ? 'Oyunun %100 kontrol listesi' : 'Game completion checklist')}</h2><span className="font-mono text-sm text-emerald-300">{tab === 'story' ? `${story.done} / ${story.total}` : `${score.percent.toFixed(0)}%`}</span></div>
        <div className="mt-3 h-1.5 overflow-hidden rounded bg-white/5"><div className="h-full bg-emerald-400" style={{ width: `${tab === 'story' ? story.percent : score.percent}%` }} /></div>
        {tab === 'story' ? <p className="mt-3 text-xs leading-5 text-slate-400">{tr ? 'Bölüm sırasıyla ilerle. Görev adları oyundaki biçimiyle korunur; ayrıntılar Türkçedir. Paralel açılan görevlerin sırası değişebilir.' : 'Follow the chapters. Mission names match the game; parallel missions may be played in a different order.'}</p> : <p className="mt-3 text-xs leading-5 text-slate-400">{tr ? 'Bu liste hikâye sırası değildir. Hedefi oyun içinde tamamladığında kutuyu işaretle; haritadaki bütün pinleri bulmak zorunlu değildir.' : 'This is not mission order. Tick a goal after meeting it in-game; finding every map pin is not required.'}</p>}
        {tab === 'completion' ? <a className="mt-2 inline-block text-xs text-emerald-300 underline" href="https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist" target="_blank" rel="noreferrer">{tr ? 'Hedeflerin kaynağı ↗' : 'Completion requirements source ↗'}</a> : null}
        {tab === 'story' && story.next ? <button type="button" className="mt-3 text-sm text-emerald-300" onClick={() => { if (currentChapter) setExpanded((state) => ({ ...state, [currentChapter]: true })); requestAnimationFrame(() => document.getElementById(`check-${story.next!.id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })) }}>{tr ? 'Sıradaki göreve git: ' : 'Go to next mission: '}{story.next.title} ↓</button> : null}
      </div> : null}
      <div className="flex flex-wrap gap-2"><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label={tr ? 'Görev veya hedef ara' : 'Search missions or goals'} placeholder={tr ? 'Görev veya hedef ara…' : 'Search missions or goals…'} className="h-11 min-w-40 flex-1 rounded-lg border border-white/10 bg-black/20 px-3 text-sm" />{(['all', 'remaining', 'done'] as const).map((id) => <button type="button" key={id} aria-pressed={filter === id} className={`rounded-lg border px-3 text-xs ${filter === id ? 'border-emerald-400 text-emerald-300' : 'border-white/10 text-slate-400'}`} onClick={() => setFilter(id)}>{id === 'all' ? (tr ? 'Tümü' : 'All') : id === 'remaining' ? (tr ? 'Kalanlar' : 'Remaining') : (tr ? 'Tamamlananlar' : 'Completed')}</button>)}</div>
      {tab === 'story' ? <div className="space-y-3">{story.chapters.map((chapter) => {
        const rows = chapter.items.filter(matches)
        const optionalRows = chapter.optionalItems.filter(matches)
        const open = query.trim() ? rows.length > 0 || optionalRows.length > 0 : expanded[chapter.id] ?? chapter.id === currentChapter
        const done = chapter.items.filter((item) => manual.has(item.id)).length
        return <section key={chapter.id} className="rounded-xl border border-white/10"><button type="button" aria-expanded={open} className="flex w-full items-center justify-between gap-3 p-4 text-left" onClick={() => setExpanded((state) => ({ ...state, [chapter.id]: !open }))}><span><span className="block text-sm font-semibold">{chapter.title[locale]}</span><span className="mt-1 block text-xs text-slate-400">{done} / {chapter.items.length} {tr ? 'tamamlandı' : 'completed'}{chapter.optionalItems.length ? ` · ${chapter.optionalItems.length} ${tr ? 'isteğe bağlı görev' : 'optional activities'}` : ''}</span></span><span className="text-slate-500">{open ? '−' : '+'}</span></button>{open ? <><ul className="space-y-2 border-t border-white/10 p-2">{rows.length ? rows.map((item) => renderRow(item, chapter.items.indexOf(item))) : <li className="p-3 text-sm text-slate-400">{tr ? 'Bu filtrede görev yok.' : 'No missions match this filter.'}</li>}</ul>{optionalRows.length ? <details open={query.trim() ? true : undefined} className="border-t border-white/10 p-3"><summary className="cursor-pointer text-sm text-slate-300">{tr ? 'İsteğe bağlı görevler' : 'Optional activities'} ({optionalRows.length})</summary><ul className="mt-3 space-y-2">{optionalRows.map(item => renderRow(item))}</ul></details> : null}</> : null}</section>
      })}<p className="text-xs text-slate-500">{tr ? 'Prolog ve 5 bölümün tamamı listelenir. Kısa hikâye adımları dahil 109 ana kayıt ve 26 isteğe bağlı görev vardır; isteğe bağlı görevler ana hikâye yüzdesine eklenmez.' : 'Includes the prologue and all 5 chapters: 109 main entries including short story steps, plus 26 optional activities. Optional activities do not count toward story progress.'}</p></div> : <ul className="space-y-2">{otherRows.length ? otherRows.map((item) => renderRow(item)) : <li className="p-4 text-sm text-slate-400">{tr ? 'Bu filtrede sonuç yok.' : 'No results match this filter.'}</li>}</ul>}
      </>}
    </ModuleFrame>
  )
}
