import { gta6Characters } from '@/config/games/gta6/characters'

export type NarrationLine = { who?: string; line: string }

const extras = ['Joey', 'Mattia', 'Monty', 'Abe', 'Bozo', 'Juice', 'Lucky', 'Andrew', 'Liz', 'Kevin', 'Elonzo', 'Rafa', 'Woody', 'EJ', 'Steve', 'Merle']
const names = new Set<string>(extras)
for (const person of gta6Characters) {
  names.add(person.name)
  if (person.name.startsWith('Dr. ')) names.add(person.name.slice(4))
  for (const part of person.name.replace(/^Dr\.\s+/, '').split(/\s+/)) {
    if (part.replace(/[.’']/g, '').length > 1) names.add(part)
  }
}

function splitSentences(text: string) {
  return (text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? []).map((part) => part.trim()).filter(Boolean)
}

function isSpeechTail(sentence: string) {
  return /^(diye\s+\S+|der|dedi|söyler|bağırır|bağırılır)\.?$/i.test(sentence)
}

function knownName(token: string) {
  const cleaned = token.replace(/:$/, '')
  if (names.has(cleaned)) return cleaned
  if (cleaned.startsWith('Dr. ') && names.has(cleaned.slice(4))) return cleaned
}

function cueFrom(sentence: string) {
  const cleaned = sentence.replace(/[.!?:]+$/, '').trim()
  const direct = knownName(cleaned)
  if (direct && cleaned === direct) return { who: direct, rest: '' }
  const words = cleaned.split(/\s+/)
  const last = knownName(words.at(-1) ?? '')
  if (last && words.length > 1 && !/[’']/.test(words.at(-1) ?? '')) return { who: last, rest: words.slice(0, -1).join(' ') }
  const cue = cleaned.match(/^(.*?)(?:^|\s)([A-ZÇĞİÖŞÜ][\p{L}’'.-]+)\s+(sorar|bağırır|söyler|der|dedi|seslenir)$/u)
  if (cue && names.has(cue[2])) return { who: cue[2], rest: cue[1].trim() }
}

function isSpoken(after: string) {
  if (/^\s*(diye\b|der\b|dedi\b)/.test(after)) return true
  if (/^\s*[a-zçğıöşü]/.test(after)) return false
  return true
}

export function narrationLines(text: string): NarrationLine[] {
  const lines: NarrationLine[] = []
  const marks = [...text.matchAll(/“([^”]+)”/g)].filter((mark) => isSpoken(text.slice(mark.index + mark[0].length)))
  let cursor = 0
  const pushNarrative = (chunk: string) => {
    for (const sentence of splitSentences(chunk)) {
      if (sentence && !isSpeechTail(sentence)) lines.push({ line: sentence })
    }
  }
  for (const mark of marks) {
    const before = text.slice(cursor, mark.index)
    const sentences = splitSentences(before)
    const tail = sentences.pop() ?? ''
    const cue = cueFrom(tail)
    pushNarrative(sentences.join(' '))
    let lead = ''
    if (cue) {
      const rest = cue.rest.trim()
      if (rest && !/^(sonra|ayrılırken alayla)$/i.test(rest)) pushNarrative(/[.!?]$/.test(rest) ? rest : `${rest}.`)
    } else if (tail.trim()) {
      const short = tail.trim()
      if (!/[.!?]$/.test(short) && short.split(/\s+/).length <= 3) lead = short
      else pushNarrative(short)
    }
    const spoken = mark[1].trim()
    if (spoken) lines.push(cue?.who ? { who: cue.who, line: spoken } : { line: lead ? `${lead} ${spoken}` : spoken })
    cursor = mark.index + mark[0].length
  }
  pushNarrative(text.slice(cursor))
  return lines
}
