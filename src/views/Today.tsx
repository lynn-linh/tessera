import type { ReactNode } from 'react'
import type { Day, Journal } from '../store'
import { DAY_FIELDS, DAY_FIELD_KIND, addDays, daysBetween, fmt, isSet, isoWeek, monthKey, parse, setCount, todayISO, weekKey } from '../store'
import { AIR, OUTDOORS, SWEAT } from '../data/items'
import { ARTICLES, article } from '../data/reading'
import { Spot } from '../components/Art'
import { Choices, H2, Icon, Label, Nudge, Screen, Stepper, TextInput, Tile, Title } from '../components/ui'

export function DayTiles({ d, size = 12, cols = 3 }: { d?: Day; size?: number; cols?: number }) {
  return (
    <span className="inline-grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
      {DAY_FIELDS.map(f => <Tile key={f} size={size} kind={DAY_FIELD_KIND[f]} empty={!isSet(d, f)} />)}
    </span>
  )
}

function Row({ title, children, aside }: { title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="py-5">
      {aside ? <div className="flex items-center justify-between gap-4"><H2>{title}</H2>{aside}</div> : <H2>{title}</H2>}
      {children}
    </section>
  )
}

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

  const lastMonday = isoWeek(addDays(today, -7)).monday
  const weekDue = date === today && !j.weeks[weekKey(lastMonday)] && (j.begun ? daysBetween(j.begun, lastMonday) >= -6 : false)
  const monthDue = date === today && parse(today).getDate() >= 25 && !j.months[monthKey(today)]?.done

  return (
    <Screen>
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1 text-ink-soft">
            <button type="button" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))} className="-ml-1.5 rounded-full p-1 hover:bg-sand hover:text-ink"><Icon name="left" className="size-4" /></button>
            <Label>{fmt.weekday(date)}, {fmt.long(date)}</Label>
            {date < today && <button type="button" aria-label="Next day" onClick={() => setDate(addDays(date, 1))} className="rounded-full p-1 hover:bg-sand hover:text-ink"><Icon name="right" className="size-4" /></button>}
          </div>
          <Title className="mt-1 whitespace-nowrap">{date === today ? 'Today' : fmt.weekday(date)}</Title>
          <p className="mt-2 flex items-center gap-2 text-[14.5px] whitespace-nowrap text-ink-soft">
            <DayTiles d={d} size={9} cols={6} /> {n} of 6 · day {page}
            {date !== today && <button type="button" onClick={() => setDate(today)} className="text-go underline underline-offset-2">back to today</button>}
          </p>
        </div>
        <Spot name="today" className="-mr-2 w-28 shrink-0" />
      </div>

      {(weekDue || monthDue) && (
        <div className="mt-6 space-y-2">
          {weekDue && <Nudge label="Two minutes" title="Last week’s spread is ready" onClick={() => onWeek(lastMonday)} />}
          {monthDue && <Nudge tone="clay" label="Three minutes" title="Month’s end, then a new portrait" onClick={onMonth} />}
        </div>
      )}

      <div className="mt-4 divide-y divide-line">
        <Row title="Coffee or tea" aside={<Stepper label="cups of coffee or tea" value={d?.coffee} max={12} onChange={v => set({ coffee: v })} />} />
        <Row title="Fruit and vegetables" aside={<Stepper label="servings of fruit and vegetables" value={d?.fruitveg} max={15} onChange={v => set({ fruitveg: v })} />} />
        <Row title="Time outdoors"><div className="mt-3"><Choices options={OUTDOORS} value={d?.outdoors} onChange={v => set({ outdoors: (v as string) || undefined })} /></div></Row>
        <Row title="Broke a sweat?"><div className="mt-3"><Choices options={SWEAT} value={d?.sweat} onChange={v => set({ sweat: (v as string) || undefined })} /></div></Row>
        <Row title="The air today"><div className="mt-3"><Choices options={AIR} value={d?.air} onChange={v => set({ air: (v as string) || undefined })} /></div></Row>
        <Row title="A line about today">
          <p className="mt-1 text-[14.5px] text-ink-soft">In your own words. Optional.</p>
          <div className="mt-3"><TextInput label="A line about today, in your own words" rows={2} value={d?.margin} placeholder="Walked the lake loop before work…" onChange={s => set({ margin: s })} /></div>
        </Row>
      </div>

      <button type="button" onClick={() => onRead(art.id)} className="mt-6 flex w-full items-center gap-4 rounded-3xl bg-sand p-5 text-left hover:bg-sand-deep">
        <Spot name="reading" className="w-16 shrink-0" />
        <span>
          <span className="block text-[14px] text-ink-soft">For the curious · {art.mins} min</span>
          <span className="mt-0.5 block font-serif text-[1.15rem] leading-snug font-medium">{art.title}</span>
        </span>
      </button>
    </Screen>
  )
}
