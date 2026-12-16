import { useState } from 'react'
import type { Journal, Parents } from '../store'
import { todayISO, units } from '../store'
import { ORIGINS, inUnits, label, type OriginPage } from '../data/items'
import { Choices, Hand, Icon, Primary, Secondary, Tile, Kicker, toTop } from '../components/ui'

function answered(j: Journal, p: OriginPage) {
  if (p.type === 'name') return !!j.name?.trim()
  if (p.type === 'end') return true
  const v = j.origins[p.id]
  if (p.type === 'parents') { const g = v as Parents | undefined; return !!g && (!!g.mother || !!g.father || !!g.motherUnsure || !!g.fatherUnsure || !!g.pns) }
  return Array.isArray(v) ? v.length > 0 : !!v
}

export function summaryLine(j: Journal, p: OriginPage): string | undefined {
  const v = j.origins[p.id]
  if (p.type === 'parents') {
    const g = v as Parents | undefined
    if (!g) return
    if (g.pns) return 'Prefer not to say'
    return [g.mother || (g.motherUnsure ? 'not sure' : ''), g.father || (g.fatherUnsure ? 'not sure' : '')].filter(Boolean).join(' · ')
  }
  if (p.type !== 'single' && p.type !== 'multi') return
  const vals = Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []
  return vals.map(x => label(p.options, x)).filter(Boolean).join(', ') || undefined
}

export function Origins({ j, update, onDone, onClose, start = 0 }: {
  j: Journal; update: (fn: (j: Journal) => Journal) => void; onDone: () => void; onClose: () => void; start?: number
}) {
  const [i, setI] = useState(start)
  const p = ORIGINS[i]
  const total = ORIGINS.length
  const set = (id: string, v: unknown) => update(x => ({ ...x, origins: { ...x.origins, [id]: v as never } }))
  const go = (n: number) => { setI(n); toTop() }
  const next = () => {
    if (i < total - 1) return go(i + 1)
    update(x => ({ ...x, originsDone: true, begun: x.begun ?? todayISO() }))
    onDone()
  }
  const has = answered(j, p)

  return (
    <div className="relative flex min-h-full flex-col bg-paper">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#d8ccb8] to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 left-9 w-px bg-margin sm:left-12" aria-hidden />
      <div className="relative flex flex-1 flex-col px-6 pt-6 pb-8 pl-14 sm:px-12 sm:pt-10 sm:pl-20">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => (i === 0 ? onClose() : go(i - 1))} aria-label={i === 0 ? 'Close the journal' : 'Previous page'} className="-ml-2 p-2 text-ink-soft hover:text-ink"><Icon name="left" /></button>
          <Kicker className="text-[12px]! tracking-[0.12em]!">Chapter 0 · Origins</Kicker>
          <span className="text-[14px] whitespace-nowrap text-ink-soft">page {i + 1} of {total}</span>
        </div>

        <div className="mt-4 flex gap-[7px]" aria-hidden>
          {ORIGINS.map((q, k) => (
            <button key={q.id} type="button" tabIndex={-1} onClick={() => go(k)} className="flex-1">
              <span className={`block aspect-square w-full rounded-[3px] ${k === i ? 'outline-2 outline-offset-1 outline-kicker' : ''} ${answered(j, q) && q.type !== 'end' ? '' : 'border border-rule'}`}
                style={{ background: answered(j, q) && q.type !== 'end' ? `var(--color-t-${q.kind})` : undefined }} />
            </button>
          ))}
        </div>

        <p className="mt-8 font-serif text-[1.15rem] text-ink-soft italic">{p.kicker}</p>
        <h1 className="mt-2 font-serif text-[clamp(1.9rem,8.4vw,2.35rem)] leading-[1.12] font-semibold tracking-[-0.01em]">
          {inUnits(p.prompt, units(j) === 'km')}
        </h1>
        {p.help && <p className="mt-2 text-[15px] text-ink-soft">{p.help}</p>}
        {'distance' in p && p.distance && (
          <div className="mt-4 inline-flex self-start rounded-full border border-edge p-1 text-[14px]" role="group" aria-label="Distance units">
            {(['miles', 'km'] as const).map(u => (
              <button key={u} type="button" aria-pressed={units(j) === u} onClick={() => update(x => ({ ...x, units: u }))}
                className={`rounded-full px-4 py-1.5 font-medium ${units(j) === u ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'}`}>
                {u === 'miles' ? 'Miles' : 'Kilometres'}
              </button>
            ))}
          </div>
        )}

        <div className="mt-7">
          {p.type === 'name' && (
            <>
              <Hand label="Your name" value={j.name} placeholder="Your name" onChange={s => update(x => ({ ...x, name: s }))} />
              <p className="mt-4 text-[15px] text-ink-soft">{p.note}</p>
              <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">The next eleven pages ask about where you began. They’re asked once. Then the journal becomes a page a day: about thirty seconds.</p>
            </>
          )}
          {(p.type === 'single' || p.type === 'multi') && (
            <>
              <Choices grid options={p.options} multi={p.type === 'multi'} value={j.origins[p.id] as string | string[] | undefined} onChange={v => set(p.id, v)} />
              {p.words && (
                <div className="mt-7">
                  <p className="text-[15px] text-ink-soft">In your own words (optional)</p>
                  <Hand label="In your own words" value={j.origins[`${p.id}_words`] as string | undefined} placeholder="a street, a view, a smell…" onChange={s => set(`${p.id}_words`, s)} />
                </div>
              )}
            </>
          )}
          {p.type === 'parents' && <ParentsPage value={(j.origins.G3 ?? {}) as Parents} onChange={v => set('G3', v)} />}
          {p.type === 'end' && <EndPage j={j} />}
        </div>


        <div className="mt-auto flex gap-4 pt-10">
          <Secondary className="flex-1" onClick={() => (i === 0 ? onClose() : go(i - 1))}>Back</Secondary>
          <Primary className="flex-[1.8] whitespace-nowrap" onClick={next}>
            {i === total - 1 ? 'Turn to today' : has || p.type === 'end' ? 'Next page' : 'Skip for now'} <Icon name="arrow" className="size-5" />
          </Primary>
        </div>
      </div>
    </div>
  )
}

function ParentsPage({ value, onChange }: { value: Parents; onChange: (v: Parents) => void }) {
  const row = (who: 'mother' | 'father', title: string) => {
    const unsure = who === 'mother' ? 'motherUnsure' : 'fatherUnsure'
    return (
      <div className="mt-2">
        <p className="text-[15px] font-medium text-ink">{title}</p>
        <Hand label={`${title}: place of birth`} value={value[who]} placeholder="a town, a region, a country"
          onChange={s => onChange({ ...value, [who]: s, [unsure]: false, pns: false })} />
        <label className="mt-3 flex items-center gap-2 text-[15px] text-ink-soft">
          <input type="checkbox" className="size-4 accent-[#4A6650]" checked={!!value[unsure]} onChange={e => onChange({ ...value, [unsure]: e.target.checked, [who]: e.target.checked ? '' : value[who], pns: false })} />
          Not sure
        </label>
      </div>
    )
  }
  return (
    <div className="space-y-6">
      {row('mother', 'Mother')}
      {row('father', 'Father')}
      <Choices options={[{ value: 'pns', label: 'Prefer not to say' }]} value={value.pns ? 'pns' : ''} onChange={v => onChange(v ? { pns: true } : {})} />
    </div>
  )
}

function EndPage({ j }: { j: Journal }) {
  return (
    <div>
      <p className="text-[17px] leading-relaxed text-ink-soft">You can revise any of it from <em>Your mosaic</em>. From here on, the journal asks a little each day.</p>
      <ul className="mt-6 divide-y divide-rule border-y border-rule">
        {ORIGINS.filter(p => p.type !== 'end' && p.type !== 'name').map(p => (
          <li key={p.id} className="flex items-start gap-3 py-3">
            <span className="mt-1"><Tile kind={answered(j, p) ? p.kind : undefined} empty={!answered(j, p)} /></span>
            <span className="flex-1 text-[15px]">
              <span className="text-ink-soft">{p.kicker}</span><br />
              <span className="text-ink">{summaryLine(j, p) ?? '—'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
