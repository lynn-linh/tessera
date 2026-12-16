import type { Journal, Week as W } from '../store'
import { addDays, fmt, isoWeek, parse, todayISO, weekDays, weekKey, weekSummary } from '../store'
import { NICOTINE, ORGANIC, UNUSUAL } from '../data/items'
import { Spot } from '../components/Art'
import { Choices, H2, Icon, Label, Screen, Stepper, Title } from '../components/ui'
import { DayTiles } from './Today'

function insight(j: Journal, monday: string) {
  const s = weekSummary(j, monday)
  if (s.written === 0) return 'Nothing written this week yet. Each daily page adds tiles here.'
  let back = 1
  for (; back <= 26; back++) {
    const prev = addDays(monday, -7 * back)
    if (j.begun && prev < addDays(j.begun, -6)) break
    if (weekSummary(j, prev).outdoors >= s.outdoors) break
  }
  if (back >= 5 && s.outdoors > 0) {
    const since = addDays(monday, -7 * back)
    const reachedStart = j.begun && since < addDays(j.begun, -6)
    return reachedStart ? 'Your most outdoor week since you began.' : `Your most outdoor week since ${parse(since).toLocaleDateString('en-GB', { month: 'long' })}.`
  }
  if (s.margins >= 4) return `You wrote a line on ${s.margins} days.`
  if (s.sweat >= 4) return `${s.sweat} days with a sweat. A good week for it.`
  return `${s.written} of 7 days written.`
}

export function Week({ j, update, monday, setMonday, onDay }: {
  j: Journal; update: (fn: (j: Journal) => Journal) => void; monday: string; setMonday: (m: string) => void; onDay: (d: string) => void
}) {
  const today = todayISO()
  const { week } = isoWeek(monday)
  const key = weekKey(monday)
  const w = j.weeks[key]
  const set = (patch: Partial<W>) => update(x => ({ ...x, weeks: { ...x.weeks, [key]: { ...x.weeks[key], ...patch } } }))
  const days = weekDays(monday)
  const s = weekSummary(j, monday)
  const sunday = days[6]
  const range = parse(monday).getMonth() === parse(sunday).getMonth()
    ? `${parse(monday).getDate()}–${fmt.short(sunday)}` : `${fmt.short(monday)} – ${fmt.short(sunday)}`
  const thisMonday = isoWeek(today).monday

  return (
    <Screen>
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1 text-ink-soft">
            <button type="button" aria-label="Previous week" onClick={() => setMonday(addDays(monday, -7))} className="-ml-1.5 rounded-full p-1 hover:bg-sand hover:text-ink"><Icon name="left" className="size-4" /></button>
            <Label className="whitespace-nowrap">Week {week} · {range}</Label>
            <button type="button" aria-label="Next week" disabled={monday >= thisMonday} onClick={() => setMonday(addDays(monday, 7))} className="rounded-full p-1 hover:bg-sand hover:text-ink disabled:opacity-30"><Icon name="right" className="size-4" /></button>
          </div>
          <Title className="mt-1">The week</Title>
        </div>
        <Spot name="week" className="w-28 shrink-0" />
      </div>

      <div className="mt-7 grid grid-cols-7 gap-1 text-center">
        {days.map(d => (
          <button key={d} type="button" disabled={d > today} onClick={() => onDay(d)} className="flex flex-col items-center gap-2 rounded-2xl py-2 hover:bg-sand disabled:opacity-40" aria-label={`Open ${fmt.weekday(d)} ${fmt.long(d)}`}>
            <span className="text-[13px] text-ink-soft">{fmt.weekday(d).slice(0, 3)}</span>
            <DayTiles d={j.days[d]} size={13} cols={2} />
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-3xl bg-sand px-6 py-5">
        <div className="grid grid-cols-3 gap-2">
          <Stat n={String(s.sweat)} l="sweat days" />
          <Stat n={`${Math.round(s.outdoors * 10) / 10}h`} l="outdoors" />
          <Stat n={s.cupsAvg === undefined ? '–' : String(Math.round(s.cupsAvg * 10) / 10)} l="cups a day" />
        </div>
        <p className="mt-4 text-[15.5px] text-ink-soft">{insight(j, monday)}</p>
      </div>
      <p className="mt-2 px-1 text-[13.5px] text-ink-faint">Counted from your daily pages.</p>

      <div className="mt-4 divide-y divide-line">
        <section className="flex items-center justify-between gap-4 py-5">
          <H2>Alcoholic drinks this week</H2>
          <Stepper label="alcoholic drinks this week" value={w?.alcohol} max={40} onChange={v => set({ alcohol: v })} />
        </section>
        <section className="py-5">
          <H2>Organic food you bought</H2>
          <div className="mt-3"><Choices options={ORGANIC} value={w?.organic} onChange={v => set({ organic: (v as string) || undefined })} /></div>
        </section>
        <section className="py-5">
          <H2>This past week, did you do any of the following?</H2>
          <p className="mt-1 text-[14.5px] text-ink-soft">If you’re not sure, your best guess is OK.</p>
          <div className="mt-3"><Choices multi options={NICOTINE} value={w?.nicotine} onChange={v => set({ nicotine: v as string[] })} /></div>
        </section>
        <section className="py-5">
          <H2>Did you recently encounter any of the following?</H2>
          <p className="mt-1 text-[14.5px] text-ink-soft">Pick any that fit.</p>
          <div className="mt-3"><Choices multi options={UNUSUAL} value={w?.unusual} onChange={v => set({ unusual: v as string[] })} /></div>
        </section>
      </div>
    </Screen>
  )
}

function Stat({ n, l }: { n: string; l: string }) {
  return <div><p className="font-serif text-[1.9rem] leading-none font-medium">{n}</p><p className="mt-1.5 text-[14px] text-ink-soft">{l}</p></div>
}
