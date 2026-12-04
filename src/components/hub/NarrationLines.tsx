import { narrationLines } from '@/lib/narrationLines'

export function NarrationLines({ text }: { text: string }) {
  return <ul className="space-y-1">
    {narrationLines(text).map((line, index) => <li key={`${line.who ?? ''}-${index}`} className="flex gap-2">
      <span className="shrink-0 text-slate-500" aria-hidden="true">-</span>
      <span>{line.who ? <><span className="text-slate-200">{line.who}:</span> {line.line}</> : line.line}</span>
    </li>)}
  </ul>
}
