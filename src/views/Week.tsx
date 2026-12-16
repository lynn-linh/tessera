import type { Journal, Week as W } from '../store'
import { addDays, fmt, isoWeek, parse, todayISO, weekDays, weekKey, weekSummary } from '../store'
import { ORGANIC, UNUSUAL, VAPE } from '../data/items'
import { Choices, H2, Icon, Kicker, Page, Stepper, Title } from '../components/ui'
import { DayTiles } from './Today'

function insight(j: Journal, monday: string) {
  const s = weekSummary(j, monday)
  if (s.written === 0) return 'Nothing written this week yet. A tile appears for every daily page.'
  let back = 1
  for (; back <= 26; back++) {
    const prev = addDays(monday, -7 * back)
    if (j.begun && prev < addDays(j.begun, -6)) break
    if (weekSummary(j, prev).outdoors >= s.outdoors) break
  }
  if (back >= 5 && s.outdoors > 0) {
    const since = addDays(monday, -7 * back)
    const reachedStart = j.begun && since < addDays(j.begun, -6)
    return reachedStart ? 'Your most outdoor week since you began the journal.' : `Your most outdoor week since ${parse(since).toLocaleDateString('en-GB', { month: 'long' })}.`
  }
  if (s.margins >= 4) return `You wrote in the margin on ${s.margins} days.`
  if (s.sweat >= 4) return `${s.sweat} sweat days: a strong week.`
  return `${s.written} of 7 daily pages written.`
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
    ? `${parse(monday).getDate()}–${fmt.long(sunday)}` : `${fmt.short(monday)} – ${fmt.short(sunday)}`
  const thisMonday = isoWeek(today).monday

  return (
    <Page>
      <div className="flex items-center justify-between">
        <Kicker>Week {week} · {range}</Kicker>
        <span className="flex">
          <button type="button" aria-label="Previous week" onClick={() => setMonday(addDays(monday, -7))} className="p-1 text-ink-soft hover:text-ink"><Icon name="left" className="size-5" /></button>
          <button type="button" aria-label="Next week" disabled={monday >= thisMonday} onClick={() => setMonday(addDays(monday, 7))} className="p-1 text-ink-soft hover:text-ink disabled:opacity-30"><Icon name="right" className="size-5" /></button>
        </span>
      </div>
      <Title className="mt-1">The weekly spread</Title>

      <div className="mt-6 grid grid-cols-7 gap-1 text-center">
        {days.map(d => (
          <button key={d} type="button" disabled={d > today} onClick={() => onDay(d)} className="flex flex-col items-center gap-2 rounded py-1 hover:bg-sheet disabled:opacity-40" aria-label={`Open ${fmt.weekday(d)} ${fmt.long(d)}`}>
            <span className="text-[15px] font-medium text-ink-soft">{fmt.weekday(d)[0]}</span>
            <DayTiles d={j.days[d]} size={15} cols={2} />
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-md bg-go-tint px-5 py-4">
        <p className="text-[13px] font-semibold tracking-[0.13em] text-go uppercase">From your daily pages</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <Stat n={String(s.sweat)} l="sweat days" />
          <Stat n={`${Math.round(s.outdoors * 10) / 10} h`} l="outdoors" />
          <Stat n={s.cupsAvg === undefined ? '–' : String(Math.round(s.cupsAvg * 10) / 10)} l="cups a day" />
        </div>
        <p className="mt-3 font-serif text-[1.1rem] italic">{insight(j, monday)}</p>
      </div>

      <section className="flex items-center justify-between gap-4 border-b border-rule py-5">
        <H2>Alcoholic drinks<br />this week</H2>
        <Stepper label="alcoholic drinks this week" value={w?.alcohol} max={40} onChange={v => set({ alcohol: v })} />
      </section>
      <section className="border-b border-rule py-5">
        <H2>Organic food you bought</H2>
        <div className="mt-3"><Choices options={ORGANIC} value={w?.organic} onChange={v => set({ organic: (v as string) || undefined })} /></div>
      </section>
      <section className="border-b border-rule py-5">
        <H2>Did you vape this week?</H2>
        <div className="mt-3"><Choices options={VAPE} value={w?.vape} onChange={v => set({ vape: (v as string) || undefined })} /></div>
      </section>
      <section className="py-5">
        <H2>Anything unusual you breathed or handled?</H2>
        <p className="mt-1 text-[15px] text-ink-soft">Pick any that fit</p>
        <div className="mt-3"><Choices multi options={UNUSUAL} value={w?.unusual} onChange={v => set({ unusual: v as string[] })} /></div>
      </section>
      <p className="text-[14px] text-ink-soft italic">Sweat days are counted from your daily pages, not asked again.</p>
    </Page>
  )
}

function Stat({ n, l }: { n: string; l: string }) {
  return <div><p className="font-serif text-[1.8rem] leading-none font-semibold">{n}</p><p className="mt-1 text-[15px] text-ink-soft">{l}</p></div>
}
