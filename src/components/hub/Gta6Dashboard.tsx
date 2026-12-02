'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getGame } from '@/config/games'
import { getCompanion } from '@/config/companion'
import { ModuleFrame } from '@/components/layout/CompanionShell'
import { gta6GoalLabel } from '@/components/hub/Gta6ChecklistBoard'
import { useCompanionStore } from '@/store/useCompanionStore'
import { storyProgress } from '@/lib/storyProgress'
import { weightedCompletion } from '@/lib/checklist'
import { useI18n } from '@/i18n/provider'

export function Gta6Dashboard() {
  const { locale } = useI18n()
  const tr = locale === 'tr'
  const slice = useCompanionStore((state) => state.byGame.gta6)
  const data = getCompanion('gta6')!
  const game = getGame('gta6')!
  const completed = slice?.checklistDone ?? []
  const found = new Set(slice?.found ?? [])
  const story = storyProgress(data.checklist, completed)
  const score = weightedCompletion(data.checklist, found, new Set(completed), game.markers)
  const goals = data.checklist.filter((item) => item.requiredFor100)
  const widest = Math.max(...goals.map((item) => item.share ?? 0), 1)

  return (
    <ModuleFrame title="GTA VI" kicker="LEONIDA">
      <div className="stat-card mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-300">{tr ? 'Oyunu %100 tamamlama' : '100% completion'}</p>
          <p className="mt-2 font-display text-5xl font-semibold">{score.percent.toFixed(0)}<span className="text-2xl text-slate-500">%</span></p>
        </div>
        <div className="min-w-48 flex-1">
          <div className="h-1.5 overflow-hidden rounded bg-white/5"><div className="h-full bg-emerald-400" style={{ width: `${score.percent}%` }} /></div>
          {story.next ? <p className="mt-3 text-sm text-slate-300"><span className="text-slate-400">{tr ? 'Sıradaki görev: ' : 'Next mission: '}</span><Link className="underline" href={'/gta6/checklist?mission=' + encodeURIComponent(story.next.title)}>{story.next.title}</Link></p> : null}
        </div>
        <Link href="/gta6/checklist?tab=completion" className="inline-flex items-center gap-1 text-sm text-emerald-300">{tr ? 'Tam liste' : 'Full list'} <ArrowUpRight className="size-4" /></Link>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {goals.map((item) => (
          <li key={item.id}>
            <Link href="/gta6/checklist?tab=completion" className="stat-card flex h-full items-center gap-4">
              <p className="w-16 shrink-0 font-display text-3xl font-semibold tabular-nums">{item.share ?? 0}<span className="text-base text-slate-500">%</span></p>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-medium">{gta6GoalLabel(item.title, tr)}</h2>
                <div className="mt-2 h-1 overflow-hidden rounded bg-white/5">
                  <div className="h-full bg-emerald-400" style={{ width: `${((item.share ?? 0) / widest) * 100}%` }} />
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </ModuleFrame>
  )
}
