import type { ReactNode } from 'react'
import type { Day, Journal } from '../store'
import { DAY_FIELDS, DAY_FIELD_KIND, addDays, daysBetween, fmt, isSet, isoWeek, monthKey, parse, setCount, todayISO, weekKey } from '../store'
import { AIR, OUTDOORS, SWEAT } from '../data/items'
import { ARTICLES, SHELF_LABEL, article } from '../data/reading'
import { Choices, H2, Hand, Icon, Kicker, Page, Stepper, Tile } from '../components/ui'

export function DayTiles({ d, size = 14, cols = 3 }: { d?: Day; size?: number; cols?: number }) {
  return (
    <span className="inline-grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
      {DAY_FIELDS.map(f => <Tile key={f} size={size} kind={DAY_FIELD_KIND[f]} empty={!isSet(d, f)} />)}
    </span>
  )
}

function Row({ title, children, aside }: { title: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-b border-rule py-5">
      {aside ? (
        <div className="flex items-center justify-between gap-4"><div><H2>{title}</H2></div>{aside}</div>
      ) : <H2>{title}</H2>}
      {children}
    </section>
  )
}

/** Picks a reading-room piece that matches today's page. */
function suggestion(d: Day | undefined, seen: number) {
  const ids = [
    (d?.coffee ?? 0) >= 2 && 'coffee',
    d?.outdoors && Number(d.outdoors) >= 1 && 'greenspace',
    (d?.air === 'smoky' || d?.air === 'hazy') && 'greenspace',
    'exposome', 'embodiment',
  ].filter(Boolean) as string[]
  return article(ids[seen % ids.length]) ?? ARTICLES[0]
}

export function Today({ j, update, date, setDate, onRead, onWeek, onMonth }: {
  j: Journal; update: (fn: (j: Journal) => Journal) => void; date: string; setDate: (d: string) => void
  onRead: (id: string) => void; onWeek: (monday: string) => void; onMonth: () => void
}) {
  const today = todayISO()
  const d = j.days[date]
  const set = (patch: Partial<Day>) => update(x => ({ ...x, days: { ...x.days, [date]: { ...x.days[date], ...patch } } }))
  const page = j.begun ? Math.max(1, daysBetween(j.begun, date) + 1) : 1
  const n = setCount(d)
  const art = suggestion(d, parse(date).getDate())

  // Gentle nudges: last week's spread, and month's end in the last week of the month.
  const lastMonday = isoWeek(addDays(today, -7)).monday
  const weekDue = date === today && !j.weeks[weekKey(lastMonday)] && (j.begun ? daysBetween(j.begun, lastMonday) >= -6 : false)
  const monthDue = date === today && parse(today).getDate() >= 25 && !j.months[monthKey(today)]?.done

  return (
    <Page>
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))} className="-ml-1.5 text-ink-soft hover:text-ink"><Icon name="left" className="size-4" /></button>
            <Kicker>{fmt.weekday(date)} · page {page}</Kicker>
            {date < today && <button type="button" aria-label="Next day" onClick={() => setDate(addDays(date, 1))} className="text-ink-soft hover:text-ink"><Icon name="right" className="size-4" /></button>}
          </div>
          <h1 className="mt-1 font-serif text-[clamp(2rem,9.5vw,2.5rem)] leading-tight font-semibold tracking-[-0.01em] whitespace-nowrap">{fmt.long(date)}</h1>
          {date !== today && <button type="button" onClick={() => setDate(today)} className="text-[14px] text-kicker underline underline-offset-2">Back to today</button>}
        </div>
        <div className="text-center">
          <span className="inline-block rounded-md border border-rule bg-sheet p-1.5"><DayTiles d={d} /></span>
          <p className="mt-1 text-[13px] text-ink-soft">{n} of 6 set</p>
        </div>
      </div>

      {weekDue && (
        <button type="button" onClick={() => onWeek(lastMonday)} className="mt-5 flex w-full items-center justify-between rounded-md border border-go bg-go-tint px-4 py-3 text-left">
          <span><span className="block text-[13px] font-semibold tracking-[0.12em] text-go uppercase">Weekly · 2 min</span><span className="font-serif text-[1.1rem] font-semibold">Last week’s spread is ready</span></span>
          <Icon name="arrow" className="size-5 text-go" />
        </button>
      )}
      {monthDue && (
        <button type="button" onClick={onMonth} className="mt-3 flex w-full items-center justify-between rounded-md border border-kicker/50 bg-[#F6E3D8] px-4 py-3 text-left">
          <span><span className="block text-[13px] font-semibold tracking-[0.12em] text-kicker uppercase">Monthly · 3 min</span><span className="font-serif text-[1.1rem] font-semibold">Month’s end, then a new portrait</span></span>
          <Icon name="arrow" className="size-5 text-kicker" />
        </button>
      )}

      <Row title="Coffee or tea" aside={<Stepper label="cups of coffee or tea" value={d?.coffee} max={12} onChange={v => set({ coffee: v })} />}>
        <div className="mt-1 flex gap-1 text-[#C0643F]">{Array.from({ length: Math.min(d?.coffee ?? 0, 8) }).map((_, k) => <Icon key={k} name="cup" className="size-5" />)}</div>
      </Row>
      <Row title={<>Fruit and<br />vegetables</>} aside={<Stepper label="servings of fruit and vegetables" value={d?.fruitveg} max={15} onChange={v => set({ fruitveg: v })} />}>
        <div className="mt-1 flex gap-1 text-go">{Array.from({ length: Math.min(d?.fruitveg ?? 0, 10) }).map((_, k) => <Icon key={k} name="leaf" className="size-5" />)}</div>
      </Row>
      <Row title="Time outdoors"><div className="mt-3"><Choices options={OUTDOORS} value={d?.outdoors} onChange={v => set({ outdoors: (v as string) || undefined })} /></div></Row>
      <Row title="Broke a sweat?"><div className="mt-3"><Choices options={SWEAT} value={d?.sweat} onChange={v => set({ sweat: (v as string) || undefined })} /></div></Row>
      <Row title="The air today"><div className="mt-3"><Choices options={AIR} value={d?.air} onChange={v => set({ air: (v as string) || undefined })} /></div></Row>
      <section className="pt-5">
        <H2>In the margin</H2>
        <div className="mt-1"><Hand label="One line in the margin, in your own words" rows={2} value={d?.margin} placeholder="one line, in your own words" onChange={s => set({ margin: s })} /></div>
      </section>

      <button type="button" onClick={() => onRead(art.id)} className="mt-6 flex w-full gap-3 rounded-md border border-rule bg-sheet p-4 text-left shadow-[0_2px_0_rgba(0,0,0,.05)] hover:bg-white">
        <Icon name="reading" className="mt-0.5 size-6 shrink-0 text-kicker" />
        <span>
          <span className="block text-[12.5px] font-semibold tracking-[0.13em] text-kicker uppercase">From the reading room · {art.mins} min</span>
          <span className="mt-1 block font-serif text-[1.2rem] leading-snug font-semibold">{art.title}</span>
          <span className="mt-1 block text-[15px] leading-relaxed text-ink-soft">{art.blurb}</span>
          <span className="sr-only">{SHELF_LABEL[art.shelf]}</span>
        </span>
      </button>
    </Page>
  )
}
