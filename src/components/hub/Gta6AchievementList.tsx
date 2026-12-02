'use client'

import { gta6Achievements, type TrophyGrade } from '@/config/games/gta6/achievements'
import { useCompanionStore } from '@/store/useCompanionStore'

const grades: Record<TrophyGrade, [string, string]> = {
  platinum: ['Platin', 'Platinum'],
  gold: ['Altın', 'Gold'],
  silver: ['Gümüş', 'Silver'],
  bronze: ['Bronz', 'Bronze'],
}

export function Gta6AchievementList({ tr }: { tr: boolean }) {
  const completed = useCompanionStore(state => state.byGame.gta6?.checklistDone)
  const done = new Set(completed ?? [])
  const scored = gta6Achievements.filter(item => done.has('gta6-trophy-' + item.id))
  const points = scored.reduce((sum, item) => sum + item.score, 0)
  return <>
    <div className="rounded-xl border border-white/10 p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl">{tr ? 'Başarımlar ve kupalar' : 'Achievements and trophies'}</h2>
        <span className="font-mono text-sm text-emerald-300">{scored.length} / {gta6Achievements.length} · {points} G</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded bg-white/5"><div className="h-full bg-emerald-400" style={{ width: `${scored.length / gta6Achievements.length * 100}%` }} /></div>
      <p className="mt-3 text-xs leading-5 text-slate-400">{tr
        ? '55 kupa, tek kişilik. Platin dışındakiler 1.000 G eder. Hile, kayıt ve kupa takibini kapatır. Gizli olanlar hikâye anına bağlıdır; adları oyundaki gibidir.'
        : '55 single-player trophies. Everything except the platinum is worth 1,000 Gamerscore. Cheats turn off saving and trophy tracking. Hidden ones are tied to story moments; names match the game.'}</p>
      <a className="mt-2 inline-block text-xs text-emerald-300 underline" href="https://www.gtabase.com/articles/gta-6/gta-6-achievements-trophies-list-ps5-xbox-series" target="_blank" rel="noreferrer">{tr ? 'Kupa kaynağı ↗' : 'Trophy source ↗'}</a>
    </div>
    <ul className="space-y-2">
      {gta6Achievements.map(item => {
        const id = 'gta6-trophy-' + item.id
        const checked = done.has(id)
        return <li key={item.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <div className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 shrink-0 accent-emerald-400" aria-label={item.name} checked={checked} onChange={() => useCompanionStore.getState().toggleChecklist('gta6', id)} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={`text-sm font-semibold ${checked ? 'text-slate-500' : 'text-slate-100'}`}>{item.name}</h3>
                <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">{tr ? grades[item.grade][0] : grades[item.grade][1]} · {item.score} G</span>
                {item.hidden ? <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">{tr ? 'GİZLİ' : 'HIDDEN'}</span> : null}
                {item.missable ? <span className="rounded bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-300">{tr ? 'OLASI KAÇIRILABİLİR' : 'POSSIBLY MISSABLE'}</span> : null}
              </div>
              <p className="mt-1 text-xs leading-5 text-slate-400">{tr ? item.tr : item.en}</p>
            </div>
          </div>
        </li>
      })}
    </ul>
  </>
}
