import { useState } from 'react'
import type { Journal, Parents } from '../store'
import { todayISO, units } from '../store'
import { ORIGINS, inUnits, label, type OriginPage } from '../data/items'
import { Spot } from '../components/Art'
import { Choices, Icon, Primary, Quiet, TextInput, Tile, toTop } from '../components/ui'

export function answered(j: Journal, p: OriginPage) {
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
  const back = () => (i === 0 ? onClose() : go(i - 1))

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[36rem] flex-col px-6 pt-5 pb-8 sm:pt-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={back} aria-label={i === 0 ? 'Close' : 'Previous question'} className="-ml-2 rounded-full p-2 text-ink-soft hover:bg-sand hover:text-ink"><Icon name="left" className="size-5" /></button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={i + 1} aria-label="Where you began">
          <div className="h-full rounded-full bg-go transition-[width]" style={{ width: `${((i + 1) / total) * 100}%` }} />
        </div>
        <span className="text-[14px] text-ink-soft tabular-nums">{i + 1} of {total}</span>
      </div>

      {(p.type === 'name' || p.type === 'end') && <Spot name={p.type === 'name' ? 'origins' : 'done'} className="mx-auto mt-8 w-44" />}

      <p className={`${p.type === 'name' || p.type === 'end' ? 'mt-6' : 'mt-10'} text-[15px] text-ink-soft`}>{p.kicker}</p>
      <h1 className="mt-2 font-serif text-[clamp(1.75rem,7vw,2.2rem)] leading-[1.15] font-medium tracking-[-0.01em]">
        {inUnits(p.prompt, units(j) === 'km')}
      </h1>
      {'distance' in p && p.distance && (
        <div className="mt-3 inline-flex self-start rounded-full bg-sand p-1 text-[14px]" role="group" aria-label="Distance units">
          {(['miles', 'km'] as const).map(u => (
            <button key={u} type="button" aria-pressed={units(j) === u} onClick={() => update(x => ({ ...x, units: u }))}
              className={`rounded-full px-4 py-1.5 ${units(j) === u ? 'bg-cream font-medium text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}>
              {u === 'miles' ? 'Miles' : 'Kilometres'}
            </button>
          ))}
        </div>
      )}
      {p.help && <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft">{p.help}</p>}

      <div className="mt-7">
        {p.type === 'name' && (
          <>
            <TextInput label="Your name" value={j.name} placeholder="Your first name or a nickname" onChange={s => update(x => ({ ...x, name: s }))} />
            <p className="mt-3 text-[15px] text-ink-soft">{p.note}</p>
            <p className="mt-6 text-[15.5px] leading-relaxed text-ink-soft">The next few questions are about where you began. They’re asked once. After that, the journal is a page a day.</p>
          </>
        )}
        {(p.type === 'single' || p.type === 'multi') && (
          <>
            <Choices list options={p.options} multi={p.type === 'multi'} value={j.origins[p.id] as string | string[] | undefined} onChange={v => set(p.id, v)} />
            {p.words && (
              <div className="mt-6">
                <p className="mb-2 text-[15px] text-ink-soft">In your own words (optional)</p>
                <TextInput label="In your own words" value={j.origins[`${p.id}_words`] as string | undefined} placeholder="a street, a view, a smell…" onChange={s => set(`${p.id}_words`, s)} />
              </div>
            )}
          </>
        )}
        {p.type === 'parents' && <ParentsPage value={(j.origins.G3 ?? {}) as Parents} onChange={v => set('G3', v)} />}
        {p.type === 'end' && <EndPage j={j} />}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-10">
        <Quiet onClick={back} className="-ml-4">Back</Quiet>
        <Primary onClick={next}>
          {i === total - 1 ? 'Start today’s page' : has || p.type === 'end' ? 'Continue' : 'Skip for now'}
        </Primary>
      </div>
    </div>
  )
}

function ParentsPage({ value, onChange }: { value: Parents; onChange: (v: Parents) => void }) {
  const row = (who: 'mother' | 'father', title: string) => {
    const unsure = who === 'mother' ? 'motherUnsure' : 'fatherUnsure'
    return (
      <div>
        <p className="mb-2 text-[15.5px] font-medium">{title}</p>
        <TextInput label={`${title}: place of birth`} value={value[who]} placeholder="a town, a region, a country"
          onChange={s => onChange({ ...value, [who]: s, [unsure]: false, pns: false })} />
        <label className="mt-2.5 flex items-center gap-2 text-[15px] text-ink-soft">
          <input type="checkbox" className="size-4 accent-[#5C7D63]" checked={!!value[unsure]} onChange={e => onChange({ ...value, [unsure]: e.target.checked, [who]: e.target.checked ? '' : value[who], pns: false })} />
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
      <p className="text-[16.5px] leading-relaxed text-ink-soft">You can change any of this later from Mosaic. From here on, the journal asks a little each day.</p>
      <ul className="mt-6 space-y-3">
        {ORIGINS.filter(p => p.type !== 'end' && p.type !== 'name').map(p => (
          <li key={p.id} className="flex items-start gap-3">
            <span className="mt-1"><Tile kind={answered(j, p) ? p.kind : undefined} empty={!answered(j, p)} /></span>
            <span className="flex-1 text-[15px] leading-snug">
              <span className="text-ink-soft">{p.kicker}</span><br />
              <span>{summaryLine(j, p) ?? '—'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
