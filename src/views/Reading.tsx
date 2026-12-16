import { useMemo, useState } from 'react'
import type { Journal } from '../store'
import type { Shelf } from '../data/reading'
import { ARTICLES, SHELF_LABEL, article } from '../data/reading'
import { KIND_COLOR } from '../data/items'
import { Dots, Icon, Kicker, Page, Title } from '../components/ui'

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
    <Page>
      <button type="button" onClick={() => setOpenId(undefined)} className="-ml-1 inline-flex items-center gap-1 text-[15px] text-ink-soft hover:text-ink"><Icon name="left" className="size-4" /> The reading room</button>
      <Kicker className="mt-5">{SHELF_LABEL[open.shelf]} · {open.mins} min</Kicker>
      <Title className="mt-1">{open.title}</Title>
      <p className="mt-3 font-serif text-[1.15rem] text-ink-soft italic">{open.blurb}</p>
      {open.evidence && <p className="mt-3 flex items-center gap-2 text-[15px] text-go"><Dots n={open.evidence.dots} /> Evidence: {open.evidence.label}</p>}
      <div className="mt-6 space-y-4 font-serif text-[1.15rem] leading-[1.65]">
        {open.body.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className="mt-8 border-t border-rule pt-4">
        <p className="text-[13px] font-semibold tracking-[0.13em] text-ink-soft uppercase">Sources</p>
        <ul className="mt-2 space-y-1 text-[15px]">
          {open.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="text-kicker underline underline-offset-2">{s.label}</a> <span className="text-ink-soft">(PubMed)</span></li>)}
        </ul>
        <p className="mt-4 text-[14px] text-ink-soft italic">For the curious, not medical advice. Links in populations are not predictions for one person.</p>
      </div>
    </Page>
  )

  return (
    <Page>
      <Kicker>The reading room</Kicker>
      <Title className="mt-1">For the curious</Title>
      <label className="mt-5 flex items-center gap-3 rounded-lg border border-edge bg-sheet px-4 py-3.5">
        <Icon name="search" className="size-5 text-ink-soft" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search the shelves" aria-label="Search the shelves" className="w-full bg-transparent text-[17px] placeholder:text-ink-soft/80 focus:outline-none" />
      </label>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {(['all', 'primer', 'evidence', 'essay'] as const).map(s => (
          <button key={s} type="button" aria-pressed={shelf === s} onClick={() => setShelf(s)}
            className={`rounded-full border px-5 py-2.5 text-[16px] font-medium ${shelf === s ? 'border-ink bg-ink text-white' : 'border-edge hover:bg-sheet'}`}>
            {s === 'all' ? 'All' : s === 'primer' ? 'Primers' : s === 'essay' ? 'Essays' : SHELF_LABEL[s]}
          </button>
        ))}
      </div>
      <p className="mt-6 font-serif text-[1.1rem] text-ink-soft italic">Picked for what you’ve been writing about</p>
      <ul className="mt-3 space-y-3.5">
        {list.map(a => (
          <li key={a.id}>
            <button type="button" onClick={() => { setOpenId(a.id); window.scrollTo(0, 0) }} className="flex w-full overflow-hidden rounded-md border border-rule bg-sheet text-left hover:bg-white">
              <span className="w-2 shrink-0" style={{ background: KIND_COLOR[a.kind] }} />
              <span className="flex-1 px-4 py-3.5">
                <span className="flex justify-between text-[13px] font-semibold tracking-[0.1em] text-ink-soft uppercase"><span>{SHELF_LABEL[a.shelf]}</span><span className="tracking-normal normal-case">{a.mins} min</span></span>
                <span className="mt-1 block font-serif text-[1.25rem] leading-snug font-semibold">{a.title}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-ink-soft">{a.blurb}</span>
                {a.evidence && <span className="mt-2 flex items-center gap-2 text-[14px] text-go"><Dots n={a.evidence.dots} /> Evidence: {a.evidence.label}</span>}
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="text-[15px] text-ink-soft">Nothing on these shelves matches “{q}”.</li>}
      </ul>
    </Page>
  )
}
