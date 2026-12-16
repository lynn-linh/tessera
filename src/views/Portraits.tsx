import { useState } from 'react'
import type { Journal, Month, Portrait } from '../store'
import { fmt, monthKey, todayISO, uid } from '../store'
import { C4_SCALE, NATURE, OFTEN, REFLECTIONS } from '../data/items'
import { article } from '../data/reading'
import { buildPortrait, portraitKicker } from '../portrait'
import { PortraitArt, Spot } from '../components/Art'
import { Choices, H2, Icon, Label, Nudge, Primary, Quiet, Screen, TextInput, Tile, Title, toTop } from '../components/ui'

export function Portraits({ j, update, onRead, startMonthEnd }: {
  j: Journal; update: (fn: (j: Journal) => Journal) => void; onRead: (id: string) => void; startMonthEnd?: boolean
}) {
  const month = monthKey(todayISO())
  const [writing, setWriting] = useState(!!startMonthEnd)
  const sorted = [...j.portraits].sort((a, b) => (a.month < b.month ? 1 : -1))
  const [openId, setOpenId] = useState<string | undefined>(sorted[0]?.id)
  const p = sorted.find(x => x.id === openId) ?? sorted[0]
  const monthDone = !!j.months[month]?.done
  const monthName = fmt.month(month).split(' ')[0]

  const savePortrait = (np: Portrait) => update(x => ({ ...x, portraits: [...x.portraits.filter(y => y.id !== np.id), np] }))

  if (writing) return <MonthEnd j={j} month={month} update={update} onCancel={() => setWriting(false)}
    onDone={() => {
      const id = uid()
      update(x => ({ ...x, portraits: [...x.portraits.filter(y => y.month !== month), { ...buildPortrait(x, month), id }] }))
      setOpenId(id)
      setWriting(false)
      toTop()
    }} />

  return (
    <Screen>
      {!monthDone && <div className="mb-8"><Nudge tone="clay" label="Three minutes" title={`Write ${monthName}’s end, then a new portrait`} onClick={() => setWriting(true)} /></div>}

      {!p ? (
        <>
          <Spot name="done" className="w-44" />
          <Label className="mt-6">Portraits</Label>
          <Title className="mt-1">Your first portrait</Title>
          <p className="mt-4 text-[16.5px] leading-relaxed text-ink-soft">At the end of each month, the journal draws a short portrait from what you wrote: where you began, the days you logged, a line in your own words. It’s a portrait, not a score or a diagnosis, and you can rewrite it however you like.</p>
        </>
      ) : <PortraitCard key={p.id} p={p} onRead={onRead} onSave={savePortrait} onRedraw={() => {
        savePortrait({ ...buildPortrait(j, p.month, p.archetype), id: p.id, n: p.n })
      }} />}

      {sorted.length > 1 && (
        <section className="mt-12 border-t border-line pt-6">
          <H2>Earlier portraits</H2>
          <ul className="mt-2">
            {sorted.map(x => (
              <li key={x.id}>
                <button type="button" onClick={() => { setOpenId(x.id); toTop() }} className={`-mx-4 flex w-[calc(100%+2rem)] items-baseline justify-between rounded-2xl px-4 py-3 text-left hover:bg-sand ${x.id === p?.id ? 'bg-sand' : ''}`}>
                  <span className="font-serif text-[1.1rem]">{x.title}</span>
                  <span className="text-[14px] text-ink-soft">{portraitKicker(x).split(' · ')[1]}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Screen>
  )
}

function PortraitCard({ p, onRead, onSave, onRedraw }: { p: Portrait; onRead: (id: string) => void; onSave: (p: Portrait) => void; onRedraw: () => void }) {
  const [rewriting, setRewriting] = useState(false)
  const [draft, setDraft] = useState(p.words ?? p.text)
  const art = article(p.reading)
  return (
    <article>
      <PortraitArt art={p.art} />
      <Label className="mt-6">{portraitKicker(p)}</Label>
      <Title className="mt-1">{p.title}</Title>

      {rewriting ? (
        <div className="mt-4">
          <TextInput label="Rewrite the portrait in your own words" rows={6} value={draft} onChange={setDraft} />
          <div className="mt-4 flex items-center justify-between">
            <Quiet className="-ml-4" onClick={() => { setDraft(p.words ?? p.text); setRewriting(false) }}>Cancel</Quiet>
            <Primary onClick={() => { onSave({ ...p, words: draft.trim() || undefined, kept: true }); setRewriting(false) }}>Keep my words</Primary>
          </div>
        </div>
      ) : <p className="mt-4 font-serif text-[1.25rem] leading-[1.6] text-ink">{p.words ?? p.text}</p>}

      <p className="mt-8 text-[14px] text-ink-soft">Drawn from your pages</p>
      <ul className="mt-2 divide-y divide-line">
        {p.items.map((it, i) => (
          <li key={i} className="flex items-start gap-3 py-3">
            <span className="mt-1.5"><Tile kind={it.kind} size={11} /></span>
            <span className={`flex-1 text-[15.5px] ${it.quote ? 'font-serif italic' : ''}`}>{it.quote ? `“${it.text}”` : it.text}</span>
            <span className="shrink-0 text-[13.5px] text-ink-faint">{it.source}</span>
          </li>
        ))}
      </ul>

      {art && (
        <button type="button" onClick={() => onRead(art.id)} className="mt-5 flex w-full items-center gap-3 rounded-2xl bg-sand px-5 py-4 text-left text-[15.5px] hover:bg-sand-deep">
          <Icon name="reading" className="size-5 shrink-0 text-go" /> <span>For the curious: {art.title.charAt(0).toLowerCase() + art.title.slice(1)} <span className="text-ink-soft">· {art.mins} min</span></span>
        </button>
      )}

      {!rewriting && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Primary onClick={() => onSave({ ...p, kept: true })}>{p.kept ? 'Kept' : 'Keep it'}</Primary>
          <Quiet onClick={() => setRewriting(true)}>Rewrite in my words</Quiet>
          {!p.kept && <Quiet onClick={onRedraw}>Draw another</Quiet>}
        </div>
      )}
      <p className="mt-5 text-[14px] text-ink-faint">Built only from what you wrote. A portrait, not a score or a diagnosis.</p>
    </article>
  )
}

function MonthEnd({ j, month, update, onCancel, onDone }: {
  j: Journal; month: string; update: (fn: (j: Journal) => Journal) => void; onCancel: () => void; onDone: () => void
}) {
  const m = j.months[month] ?? {}
  const prompt = m.prompt ?? REFLECTIONS[Number(month.slice(5)) % REFLECTIONS.length]
  const set = (patch: Partial<Month>) => update(x => ({ ...x, months: { ...x.months, [month]: { ...x.months[month], prompt, ...patch } } }))
  return (
    <Screen>
      <div className="flex items-start justify-between">
        <div>
          <Label>Once a month</Label>
          <Title className="mt-1">{fmt.month(month).split(' ')[0]}’s end</Title>
        </div>
        <button type="button" onClick={onCancel} aria-label="Close" className="rounded-full p-2 text-ink-soft hover:bg-sand hover:text-ink"><Icon name="close" className="size-5" /></button>
      </div>

      <div className="mt-4 divide-y divide-line">
        <section className="py-6">
          <H2>How easy is it to buy fresh fruit and vegetables near where you live?</H2>
          <div className="mt-4 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Ease of buying fresh produce">
            {C4_SCALE.map((l, i) => (
              <button key={l} type="button" role="radio" aria-checked={m.C4 === i + 1} onClick={() => set({ C4: m.C4 === i + 1 ? undefined : i + 1 })}
                className={`rounded-2xl px-1 py-3 text-center text-[13.5px] leading-tight ${m.C4 === i + 1 ? 'bg-go text-white' : 'bg-sand hover:bg-sand-deep'}`}>
                {l}
              </button>
            ))}
          </div>
        </section>
        <section className="py-6">
          <H2>In the last 12 months, how often did you worry your food would run out before you had money to buy more?</H2>
          <p className="mt-1 text-[14.5px] text-ink-soft">Always skippable.</p>
          <div className="mt-3"><Choices options={OFTEN} value={m.C5} onChange={v => set({ C5: (v as string) || undefined })} /></div>
        </section>
        <section className="py-6">
          <H2>Over your lifetime, did you have access to open, natural areas?</H2>
          <p className="mt-1 text-[14.5px] text-ink-soft">For example, parks, nature preserves or other recreational areas: places that would appear green if you looked at them on a map.</p>
          <div className="mt-3"><Choices multi options={NATURE} value={m.A4} onChange={v => set({ A4: v as string[] })} /></div>
        </section>
        <section className="py-6">
          <H2>{prompt}</H2>
          <div className="mt-3"><TextInput label={prompt} rows={3} value={m.reflection} placeholder="In your own words" onChange={s => set({ reflection: s })} /></div>
        </section>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Quiet className="-ml-4" onClick={onCancel}>Later</Quiet>
        <Primary onClick={() => { set({ done: true }); onDone() }}>Draw my portrait</Primary>
      </div>
    </Screen>
  )
}
