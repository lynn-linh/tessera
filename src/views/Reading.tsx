import { useMemo, useState } from 'react'
import type { Journal } from '../store'
import type { Shelf } from '../data/reading'
import { ARTICLES, SHELF_LABEL, article } from '../data/reading'
import { KIND_COLOR } from '../data/items'
import { Spot } from '../components/Art'
import { Dots, Icon, Label, Screen, Title, toTop } from '../components/ui'

/** What the person has been writing about lately, as topic words. */
function topics(j: Journal) {
  const recent = Object.entries(j.days).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 28).map(([, d]) => d)
  const t: Record<string, number> = { origins: 1 }
  const add = (k: string, n = 1) => { t[k] = (t[k] ?? 0) + n }
  for (const d of recent) {
    if ((d.coffee ?? 0) >= 2) add('coffee')
    if (Number(d.outdoors ?? 0) >= 1) add('outdoors')
    if (d.air === 'smoky' || d.air === 'hazy') add('air', 2)
    if (d.margin) add('words')
  }
  for (const w of Object.values(j.weeks).slice(-6)) for (const u of w.unusual ?? []) if (u !== 'nothing') add(u, 3)
  for (const c of j.chapters) { if (c.work) add('work', 2); for (const e of c.exposures ?? []) add(e, 3) }
  if (j.chapters.length) add('place', 2)
  return t
}

export function Reading({ j, openId, setOpenId }: { j: Journal; openId?: string; setOpenId: (id?: string) => void }) {
  const [q, setQ] = useState('')
  const [shelf, setShelf] = useState<Shelf | 'all'>('all')
  const t = useMemo(() => topics(j), [j])
  const list = useMemo(() => {
    const score = (a: typeof ARTICLES[number]) => a.topics.reduce((s, k) => s + (t[k] ?? 0), 0)
    return ARTICLES
      .filter(a => shelf === 'all' || a.shelf === shelf)
      .filter(a => !q.trim() || `${a.title} ${a.blurb} ${a.body.join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => score(b) - score(a))
  }, [q, shelf, t])

  const open = article(openId)
  if (open) return (
    <Screen>
      <button type="button" onClick={() => setOpenId(undefined)} className="-ml-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[15px] text-ink-soft hover:bg-sand hover:text-ink"><Icon name="left" className="size-4" /> Reading</button>
      <Label className="mt-6">{SHELF_LABEL[open.shelf]} · {open.mins} min</Label>
      <Title className="mt-1">{open.title}</Title>
      <p className="mt-3 text-[17px] text-ink-soft">{open.blurb}</p>
      {open.evidence && <p className="mt-3 flex items-center gap-2 text-[14.5px] text-go"><Dots n={open.evidence.dots} /> Evidence: {open.evidence.label}</p>}
      <div className="mt-7 space-y-5 font-serif text-[1.15rem] leading-[1.7]">
        {open.body.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className="mt-10 rounded-3xl bg-sand px-6 py-5">
        <p className="text-[14px] text-ink-soft">Sources</p>
        <ul className="mt-1.5 space-y-1 text-[15px]">
          {open.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-go underline underline-offset-2">{s.label}</a> <span className="text-ink-faint">on PubMed</span></li>)}
        </ul>
        <p className="mt-3 text-[14px] text-ink-soft">For the curious, not medical advice. Links seen across many people are not predictions for one person.</p>
      </div>
    </Screen>
  )

  return (
    <Screen>
      <div className="flex items-end justify-between gap-4">
        <div>
          <Label>For the curious</Label>
          <Title className="mt-1">Reading</Title>
        </div>
        <Spot name="reading" className="w-28 shrink-0" />
      </div>
      <label className="mt-6 flex items-center gap-3 rounded-2xl bg-sand px-4 py-3">
        <Icon name="search" className="size-5 text-ink-faint" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search" aria-label="Search the reading" className="w-full bg-transparent text-[16px] placeholder:text-ink-faint focus:outline-none" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['all', 'primer', 'evidence', 'essay'] as const).map(s => (
          <button key={s} type="button" aria-pressed={shelf === s} onClick={() => setShelf(s)}
            className={`rounded-full px-4 py-2 text-[15px] ${shelf === s ? 'bg-ink text-cream' : 'text-ink-soft hover:bg-sand hover:text-ink'}`}>
            {s === 'all' ? 'All' : s === 'primer' ? 'Primers' : s === 'essay' ? 'Essays' : SHELF_LABEL[s]}
          </button>
        ))}
      </div>
      <p className="mt-7 text-[14px] text-ink-soft">Picked for what you’ve been writing about</p>
      <ul className="mt-1 divide-y divide-line">
        {list.map(a => (
          <li key={a.id}>
            <button type="button" onClick={() => { setOpenId(a.id); toTop() }} className="-mx-4 flex w-[calc(100%+2rem)] gap-4 rounded-2xl px-4 py-4 text-left hover:bg-sand">
              <span className="mt-2 size-2.5 shrink-0 rounded-full" style={{ background: KIND_COLOR[a.kind] }} />
              <span className="flex-1">
                <span className="block font-serif text-[1.2rem] leading-snug font-medium">{a.title}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-ink-soft">{a.blurb}</span>
                <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-ink-faint">
                  <span>{SHELF_LABEL[a.shelf]} · {a.mins} min</span>
                  {a.evidence && <span className="flex items-center gap-1.5 text-go"><Dots n={a.evidence.dots} /> {a.evidence.label}</span>}
                </span>
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="py-4 text-[15px] text-ink-soft">Nothing matches “{q}”.</li>}
      </ul>
    </Screen>
  )
}
