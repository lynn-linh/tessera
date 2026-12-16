// Builds a monthly portrait only from what the person wrote. No scores, no risk.
import type { Journal, Portrait, PortraitItem } from './store'
import { fmt, monthKey, parse, toRoman, uid } from './store'
import { AREA, WORK_KIND, label } from './data/items'

type Facts = ReturnType<typeof facts>

function facts(j: Journal, month: string) {
  const year = month.slice(0, 4)
  const entries = Object.entries(j.days)
  const inMonth = entries.filter(([d]) => monthKey(d) === month)
  const inYear = entries.filter(([d]) => d.startsWith(year))
  const hours = (xs: typeof entries) => xs.reduce((s, [, d]) => s + (d.outdoors ? Number(d.outdoors) : 0), 0)
  const avg = (xs: typeof entries, f: 'coffee' | 'fruitveg') => {
    const v = xs.filter(([, d]) => d[f] !== undefined)
    return v.length ? v.reduce((s, [, d]) => s + (d[f] ?? 0), 0) / v.length : 0
  }
  const margins = inMonth.filter(([, d]) => d.margin?.trim()).sort((a, b) => a[0] < b[0] ? 1 : -1)
  const a1 = typeof j.origins.A1 === 'string' ? j.origins.A1 : undefined
  const a1words = typeof j.origins.A1_words === 'string' ? j.origins.A1_words.trim() : ''
  const b4 = typeof j.origins.B4 === 'string' ? j.origins.B4 : undefined
  const latest = [...j.chapters].sort((a, b) => b.from - a.from)[0]
  return {
    month, year,
    hoursMonth: Math.round(hours(inMonth)), hoursYear: Math.round(hours(inYear)),
    sweatMonth: inMonth.filter(([, d]) => d.sweat === 'yes').length,
    coffee: avg(inMonth, 'coffee'), fruitveg: avg(inMonth, 'fruitveg'),
    marginCount: margins.length, quote: margins[0],
    a1, a1words, b4, chapters: j.chapters.length, latest,
    work: latest?.work ?? b4,
  }
}

const RURAL = ['rural', 'village', 'uninhabited']

function grewUp(f: Facts): string {
  const w = f.a1words ? `, ${f.a1words.replace(/[.\s]+$/, '')}` : ''
  switch (f.a1) {
    case 'rural': case 'uninhabited': return `You grew up where the land opened wide${w}`
    case 'village': return `You grew up in a village${w}`
    case 'city': return `You grew up in the city${w}`
    case 'suburb': return `You grew up in a suburb${w}`
    case 'large_town': return `You grew up in a large town${w}`
    case 'small_town': return `You grew up in a small town${w}`
    default: return f.a1words ? `You began ${f.a1words}` : 'You began somewhere of your own'
  }
}

type Arch = { id: string; title: string; art: string; reading: string; score: (f: Facts) => number; line: (f: Facts) => string }

const ARCHETYPES: Arch[] = [
  { id: 'wayfarer', title: 'The Wayfarer', art: 'hills', reading: 'greenspace',
    score: f => f.hoursMonth / 14 + (RURAL.includes(f.a1 ?? '') ? 1 : 0),
    line: () => 'and you still go looking for that air.' },
  { id: 'builder', title: 'The Builder', art: 'city', reading: 'work',
    score: f => (f.work === 'physical' ? 2.4 : 0) + f.sweatMonth / 12,
    line: () => 'and you’ve built a working life with your hands.' },
  { id: 'scribe', title: 'The Scribe', art: 'page', reading: 'embodiment',
    score: f => f.marginCount / 7,
    line: () => 'and you keep the margins full: the days are written down.' },
  { id: 'gardener', title: 'The Gardener', art: 'garden', reading: 'exposome',
    score: f => (f.fruitveg >= 4 ? f.fruitveg - 1.8 : 0),
    line: () => 'and your plate has been green and full.' },
  { id: 'regular', title: 'The Early Riser', art: 'cup', reading: 'coffee',
    score: f => (f.coffee >= 2.5 ? f.coffee - 0.9 : 0),
    line: () => 'and the day starts with a cup, then another.' },
  { id: 'cartographer', title: 'The Cartographer', art: 'map', reading: 'exposome',
    score: f => (f.chapters >= 3 ? f.chapters * 0.55 : 0),
    line: f => `and you’ve drawn the map of your life in ${f.chapters} chapters so far.` },
  { id: 'carer', title: 'The Carer', art: 'home', reading: 'embodiment',
    score: f => (f.work === 'care' ? 2.2 : 0),
    line: () => 'and much of your working life has gone to looking after others.' },
  { id: 'hearth', title: 'The Hearth-Keeper', art: 'home', reading: 'exposome',
    score: f => (f.work === 'home' ? 2.2 : 0),
    line: () => 'and you’ve kept a home running, which is work too.' },
  { id: 'diarist', title: 'The Diarist', art: 'page', reading: 'exposome',
    score: () => 0.5,
    line: () => 'and this month you kept the pages going.' },
]

export function buildPortrait(j: Journal, month: string, avoid?: string): Portrait {
  const f = facts(j, month)
  const ranked = [...ARCHETYPES].sort((a, b) => b.score(f) - a.score(f))
  const a = ranked.find(x => x.id !== avoid) ?? ranked[0]

  let text = `${grewUp(f)}, ${a.line(f)}`
  const tail: string[] = []
  if (f.hoursMonth > 0) tail.push(`spent about ${f.hoursMonth} hours outdoors`)
  if (f.sweatMonth > 0) tail.push(`broke a sweat on ${f.sweatMonth} days`)
  if (f.marginCount > 0) tail.push(`wrote in the margin ${f.marginCount === 1 ? 'once' : `on ${f.marginCount} days`}`)
  if (tail.length) text += ` This month you ${tail.length > 1 ? tail.slice(0, -1).join(', ') + ' and ' + tail.at(-1) : tail[0]}.`

  const items: PortraitItem[] = []
  const a1 = label(AREA, f.a1)
  if (a1 && f.a1 !== 'pns') items.push({ kind: 'place', text: `Grew up: ${a1.replace(/^A /, 'a ').toLowerCase()}${f.a1words ? `, ${f.a1words.split(/[,.]/)[0]}` : ''}`, source: 'Chapter 0' })
  if (f.hoursYear > 0) items.push({ kind: 'place', text: `${f.hoursYear} hours outdoors in ${f.year}`, source: 'Daily pages' })
  if (f.work && f.work !== 'pns') items.push({ kind: 'work', text: `Work: ${label(WORK_KIND, f.work)?.toLowerCase()}`, source: f.latest?.work ? 'Chapters' : 'Chapter 0' })
  if (f.coffee >= 1) items.push({ kind: 'habits', text: `About ${Math.round(f.coffee)} cup${Math.round(f.coffee) === 1 ? '' : 's'} of coffee or tea a day`, source: 'Daily pages' })
  if (f.chapters > 0) items.push({ kind: 'work', text: `${f.chapters} chapter${f.chapters === 1 ? '' : 's'} after Chapter 0`, source: 'Chapters' })
  const refl = j.months[month]?.reflection?.trim()
  if (refl) items.push({ kind: 'words', text: refl, source: 'Month’s end', quote: true })
  if (f.quote) items.push({ kind: 'words', text: f.quote[1].margin!.trim(), source: fmt.short(f.quote[0]), quote: true })

  const n = j.portraits.filter(p => p.month !== month).length + 1
  return { id: uid(), month, n, archetype: a.id, title: a.title, art: a.art, text, items: [...items.filter(i => !i.quote).slice(0, 4), ...items.filter(i => i.quote)], reading: a.reading }
}

export function portraitKicker(p: Portrait) {
  return `Portrait ${toRoman(p.n)} · ${parse(p.month + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`
}
