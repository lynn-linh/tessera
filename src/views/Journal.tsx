// The finished journal: everything so far, written up as one notebook.
// This is the only place the notebook look (paper, margin rule, handwriting) appears.
import type { ReactNode } from 'react'
import type { Journal as J, Parents } from '../store'
import { fmt, isoWeek, todayISO, weekTile } from '../store'
import { ORIGINS } from '../data/items'
import { Icon, Tile } from '../components/ui'
import { answered, summaryLine } from './Origins'
import { areaShort, chapterKinds, chapterTiles, waterShort, yearWeeks } from './Mosaic'

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="mt-14 break-inside-avoid-page">
      <p className="font-serif text-[15px] text-[#A0482A] italic">{n}</p>
      <h2 className="mt-1 font-serif text-[1.9rem] leading-tight font-medium">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  )
}
const Hand = ({ children, className = '' }: { children: ReactNode; className?: string }) => <span className={`font-hand text-[1.55rem] leading-tight text-pen ${className}`}>{children}</span>

export function JournalBook({ j, onBack }: { j: J; onBack: () => void }) {
  const today = todayISO()
  const year = Number(today.slice(0, 4))
  const days = Object.entries(j.days).filter(([d]) => d.startsWith(String(year)))
  const written = days.filter(([, d]) => Object.values(d).some(v => v !== undefined && v !== '')).length
  const hours = Math.round(days.reduce((s, [, d]) => s + (d.outdoors ? Number(d.outdoors) : 0), 0))
  const sweat = days.filter(([, d]) => d.sweat === 'yes').length
  const avg = (f: 'coffee' | 'fruitveg') => { const v = days.filter(([, d]) => d[f] !== undefined); return v.length ? (v.reduce((s, [, d]) => s + (d[f] ?? 0), 0) / v.length).toFixed(1) : '–' }
  const margins = Object.entries(j.days).filter(([, d]) => d.margin?.trim()).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 12)
  const reflections = Object.entries(j.months).filter(([, m]) => m.reflection?.trim()).sort((a, b) => (a[0] < b[0] ? 1 : -1))
  const portraits = [...j.portraits].sort((a, b) => (a.month < b.month ? -1 : 1))
  const chapters = [...j.chapters].sort((a, b) => a.from - b.from)
  const weeks = yearWeeks(year)
  const thisMonday = isoWeek(today).monday
  const g3 = j.origins.G3 as Parents | undefined
  const a1w = typeof j.origins.A1_words === 'string' ? j.origins.A1_words : ''

  return (
    <div className="min-h-dvh bg-[#E9DFCF] py-0 sm:py-10 print:bg-white print:py-0">
      <div className="no-print mx-auto flex max-w-[46rem] items-center justify-between px-5 py-4 sm:px-0 sm:pt-0">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-[15px] text-ink-soft hover:bg-cream/60 hover:text-ink"><Icon name="left" className="size-4" /> Back to Mosaic</button>
        <button type="button" onClick={() => print()} className="rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-cream hover:bg-ink/90">Print or save as PDF</button>
      </div>

      <article className="relative mx-auto max-w-[46rem] bg-paper px-8 pt-14 pb-20 shadow-[0_12px_40px_rgba(70,50,30,.16)] sm:rounded-[6px] sm:px-16 print:shadow-none">
        <div className="pointer-events-none absolute inset-y-0 left-5 w-px bg-margin sm:left-10" aria-hidden />

        <header className="text-center">
          <img src="./favicon.svg" alt="" className="mx-auto size-14" />
          <p className="mt-6 font-serif text-[15px] text-ink-soft italic">The journal of</p>
          <h1 className="mt-1"><Hand className="text-[3.2rem]">{j.name || 'someone'}</Hand></h1>
          <p className="mt-3 text-[15px] text-ink-soft">begun {j.begun ? fmt.full(j.begun) : fmt.full(today)} · written up {fmt.full(today)}</p>
        </header>

        <Section n="I" title="Where you began">
          <dl className="space-y-3.5">
            {ORIGINS.filter(p => p.type !== 'end' && p.type !== 'name' && p.type !== 'parents' && answered(j, p)).map(p => (
              <div key={p.id} className="grid grid-cols-[1fr_1.3fr] gap-4 border-b border-rule pb-3">
                <dt className="font-serif text-[16px] text-ink-soft italic">{p.kicker}</dt>
                <dd className="text-[16px]">{summaryLine(j, p)}</dd>
              </div>
            ))}
          </dl>
          {a1w && <p className="mt-5"><Hand>“{a1w}”</Hand></p>}
          {g3 && !g3.pns && (g3.mother || g3.father) && (
            <p className="mt-5 text-[16px]">Your parents were born in <Hand>{[g3.mother, g3.father].filter(Boolean).join(' and ')}</Hand>.</p>
          )}
        </Section>

        <Section n="II" title="Chapters">
          {chapters.length === 0 && <p className="text-ink-soft">No chapters yet.</p>}
          <ol className="space-y-7">
            {chapters.map(c => (
              <li key={c.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-[1.35rem] font-medium">{c.title}</h3>
                  <span className="text-[15px] text-ink-soft tabular-nums">{c.from}–{c.to ?? 'now'}</span>
                </div>
                <p className="mt-1 text-[16px] text-ink-soft">{[areaShort(c.area), waterShort(c.water)].filter(Boolean).join(' · ')}</p>
                {(c.note || c.trip) && <p className="mt-1"><Hand>{[c.note, c.trip].filter(Boolean).join('. ')}</Hand></p>}
                <div className="mt-2 flex flex-wrap gap-1">{chapterTiles(c.id, (c.to ?? year) - c.from || 1, chapterKinds(c)).map((k, i) => <Tile key={i} kind={k} size={11} />)}</div>
              </li>
            ))}
          </ol>
        </Section>

        <Section n="III" title={`${year}, in days`}>
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
            {[[written, 'days written'], [`${hours}h`, 'outdoors'], [sweat, 'days with a sweat'], [avg('coffee'), 'cups of coffee or tea a day'], [avg('fruitveg'), 'fruit and veg a day'], [j.portraits.filter(p => p.month.startsWith(String(year))).length, 'portraits']].map(([n, l]) => (
              <div key={l as string}><p className="font-serif text-[2rem] leading-none font-medium">{n}</p><p className="mt-1.5 text-[14.5px] text-ink-soft">{l}</p></div>
            ))}
          </div>
          <div className="mt-7 grid gap-[4px]" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
            {weeks.map(m => { const t = m <= thisMonday ? weekTile(j, m) : null; return <span key={m} className="aspect-square rounded-[3px]" style={{ background: t ? `var(--color-t-${t.kind})` : '#E4D8C4', opacity: t ? 0.5 + 0.5 * t.strength : 1 }} /> })}
          </div>
        </Section>

        {margins.length > 0 && (
          <Section n="IV" title="In the margins">
            <ul className="space-y-3">
              {margins.map(([d, day]) => (
                <li key={d} className="ruled flex items-baseline gap-4">
                  <span className="w-16 shrink-0 text-[13.5px] text-ink-soft">{fmt.short(d)}</span>
                  <Hand>{day.margin}</Hand>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {(portraits.length > 0 || reflections.length > 0) && (
          <Section n="V" title="Portraits">
            <div className="space-y-9">
              {portraits.map(p => (
                <div key={p.id}>
                  <p className="text-[14px] text-ink-soft">{fmt.month(p.month)}</p>
                  <h3 className="font-serif text-[1.45rem] font-medium italic">{p.title}</h3>
                  {p.words ? <p className="mt-2"><Hand>{p.words}</Hand></p> : <p className="mt-2 font-serif text-[1.08rem] leading-relaxed">{p.text}</p>}
                  {j.months[p.month]?.reflection && <p className="mt-3 text-[15px] text-ink-soft">{j.months[p.month].prompt} <Hand className="block">{j.months[p.month].reflection}</Hand></p>}
                </div>
              ))}
            </div>
          </Section>
        )}

        <p className="mt-16 text-center font-serif text-[14.5px] text-ink-soft italic">Built only from what you wrote. A record, not a score or a diagnosis.</p>
      </article>
    </div>
  )
}
