import { useState } from 'react'
import type { Journal, Month, Portrait } from '../store'
import { fmt, monthKey, todayISO, uid } from '../store'
import { C4_SCALE, NATURE, OFTEN, REFLECTIONS } from '../data/items'
import { article } from '../data/reading'
import { buildPortrait, portraitKicker } from '../portrait'
import { PortraitArt } from '../components/Art'
import { Choices, H2, Hand, Icon, Kicker, Page, Primary, Secondary, Tile, Title } from '../components/ui'

export function Portraits({ j, update, onRead, startMonthEnd }: {
  j: Journal; update: (fn: (j: Journal) => Journal) => void; onRead: (id: string) => void; startMonthEnd?: boolean
}) {
  const month = monthKey(todayISO())
  const [writing, setWriting] = useState(!!startMonthEnd)
  const sorted = [...j.portraits].sort((a, b) => (a.month < b.month ? 1 : -1))
  const [openId, setOpenId] = useState<string | undefined>(sorted[0]?.id)
  const p = sorted.find(x => x.id === openId) ?? sorted[0]
  const monthDone = !!j.months[month]?.done

  const savePortrait = (np: Portrait) => update(x => ({ ...x, portraits: [...x.portraits.filter(y => y.id !== np.id), np] }))

  if (writing) return <MonthEnd j={j} month={month} update={update} onCancel={() => setWriting(false)}
    onDone={() => {
      const id = uid()
      update(x => ({ ...x, portraits: [...x.portraits.filter(y => y.month !== month), { ...buildPortrait(x, month), id }] }))
      setOpenId(id)
      setWriting(false)
    }} />

  return (
    <Page>
      {!monthDone && (
        <button type="button" onClick={() => setWriting(true)} className="mb-7 flex w-full items-center justify-between rounded-md border border-kicker/50 bg-[#F6E3D8] px-4 py-3 text-left">
          <span><span className="block text-[13px] font-semibold tracking-[0.12em] text-kicker uppercase">Monthly · 3 min</span>
            <span className="font-serif text-[1.15rem] font-semibold">Write {fmt.month(month).split(' ')[0]}’s end, then a new portrait</span></span>
          <Icon name="arrow" className="size-5 text-kicker" />
        </button>
      )}

      {!p ? (
        <>
          <Kicker>Portraits</Kicker>
          <Title className="mt-1">Your first portrait</Title>
          <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">At the end of each month, the journal draws a short portrait from what you wrote: where you began, the days you logged, a line from your margins. It’s a portrait, not a score or a diagnosis, and you can rewrite it in your own words.</p>
        </>
      ) : <PortraitCard key={p.id} p={p} onRead={onRead} onSave={savePortrait} onRedraw={() => {
        const np = { ...buildPortrait(j, p.month, p.archetype), id: p.id, n: p.n }
        savePortrait(np)
      }} />}

      {sorted.length > 1 && (
        <section className="mt-12 border-t border-rule pt-5">
          <H2>Earlier portraits</H2>
          <ul className="mt-3 divide-y divide-rule">
            {sorted.map(x => (
              <li key={x.id}>
                <button type="button" onClick={() => { setOpenId(x.id); window.scrollTo(0, 0) }} className={`flex w-full items-baseline justify-between py-3 text-left ${x.id === p?.id ? 'font-semibold' : ''}`}>
                  <span className="font-serif text-[1.1rem] italic">{x.title}</span>
                  <span className="text-[14px] text-ink-soft">{portraitKicker(x).split(' · ')[1]}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  )
}

function PortraitCard({ p, onRead, onSave, onRedraw }: { p: Portrait; onRead: (id: string) => void; onSave: (p: Portrait) => void; onRedraw: () => void }) {
  const [rewriting, setRewriting] = useState(false)
  const [draft, setDraft] = useState(p.words ?? p.text)
  const art = article(p.reading)
  return (
    <article>
      <Kicker>{portraitKicker(p)}</Kicker>
      <div className="mt-3"><PortraitArt art={p.art} /></div>
      <h1 className="mt-6 font-serif text-[clamp(2.3rem,11vw,2.9rem)] leading-none font-semibold tracking-[-0.01em] italic">{p.title}</h1>

      {rewriting ? (
        <div className="mt-4">
          <Hand label="Rewrite the portrait in your words" rows={6} value={draft} onChange={setDraft} />
          <div className="mt-4 flex gap-3">
            <Secondary className="flex-1" onClick={() => { setDraft(p.words ?? p.text); setRewriting(false) }}>Cancel</Secondary>
            <Primary className="flex-[1.4]" onClick={() => { onSave({ ...p, words: draft.trim() || undefined, kept: true }); setRewriting(false) }}>Keep my words</Primary>
          </div>
        </div>
      ) : p.words
        ? <p className="mt-4 font-hand text-[1.75rem] leading-snug text-pen">{p.words}</p>
        : <p className="mt-4 font-serif text-[1.3rem] leading-[1.55]">{p.text}</p>}

      <p className="mt-7 text-[13px] font-semibold tracking-[0.13em] text-ink-soft uppercase">Drawn from your pages</p>
      <ul className="mt-2 divide-y divide-rule border-b border-rule">
        {p.items.map((it, i) => (
          <li key={i} className="flex items-start gap-3 py-3">
            <span className="mt-1"><Tile kind={it.kind} size={15} /></span>
            <span className={`flex-1 ${it.quote ? 'font-hand text-[1.4rem] leading-tight text-pen' : 'text-[16px]'}`}>{it.quote ? `“${it.text}”` : it.text}</span>
            <span className="shrink-0 text-[14px] text-ink-soft">{it.source}</span>
          </li>
        ))}
      </ul>

      {art && (
        <button type="button" onClick={() => onRead(art.id)} className="mt-5 flex w-full items-center gap-3 rounded-md bg-go-tint px-4 py-3.5 text-left text-[16px] hover:brightness-[.98]">
          <Icon name="reading" className="size-6 shrink-0 text-go" /> For the curious: {art.title.charAt(0).toLowerCase() + art.title.slice(1)} · {art.mins} min
        </button>
      )}

      {!rewriting && (
        <div className="mt-6 flex gap-3">
          <Primary className="flex-1" onClick={() => onSave({ ...p, kept: true })}>{p.kept ? 'Kept ✓' : 'Keep it'}</Primary>
          <Secondary className="flex-[1.3]" onClick={() => setRewriting(true)}>Rewrite in my words</Secondary>
        </div>
      )}
      {!p.kept && !rewriting && <button type="button" onClick={onRedraw} className="mt-4 text-[15px] text-ink-soft underline underline-offset-2">Doesn’t fit? Draw another</button>}
      <p className="mt-5 font-serif text-[1.02rem] text-ink-soft italic">Built only from what you wrote. A portrait, not a score or a diagnosis.</p>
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
    <Page>
      <div className="flex items-center justify-between">
        <Kicker>Monthly · 3 min</Kicker>
        <button type="button" onClick={onCancel} aria-label="Close" className="p-1 text-ink-soft hover:text-ink"><Icon name="close" /></button>
      </div>
      <Title className="mt-1">{fmt.month(month).split(' ')[0]}’s end</Title>

      <section className="mt-7">
        <H2>How easy is it to buy fresh fruit and vegetables near where you live?</H2>
        <div className="mt-4 flex justify-between gap-1" role="radiogroup" aria-label="Ease of buying fresh produce">
          {C4_SCALE.map((l, i) => (
            <button key={l} type="button" role="radio" aria-checked={m.C4 === i + 1} onClick={() => set({ C4: m.C4 === i + 1 ? undefined : i + 1 })} className="flex flex-1 flex-col items-center gap-2">
              <span className={`size-9 rounded-full border-2 ${m.C4 === i + 1 ? 'border-ink bg-go shadow-hard-sm' : 'border-edge'}`} />
              <span className="text-center text-[13px] leading-tight text-ink-soft">{l}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="mt-7 border-t border-rule pt-5">
        <H2>In the last 12 months, how often did you worry your food would run out before you had money to buy more?</H2>
        <p className="mt-1 text-[15px] text-ink-soft">Always skippable.</p>
        <div className="mt-3"><Choices options={OFTEN} value={m.C5} onChange={v => set({ C5: (v as string) || undefined })} /></div>
      </section>
      <section className="mt-7 border-t border-rule pt-5">
        <H2>Over your lifetime, did you have access to open, natural areas?</H2>
        <p className="mt-1 text-[15px] text-ink-soft">For example, parks, nature preserves or other recreational areas: places that would appear green if you looked at them on a map.</p>
        <div className="mt-3"><Choices multi options={NATURE} value={m.A4} onChange={v => set({ A4: v as string[] })} /></div>
      </section>
      <section className="mt-7 border-t border-rule pt-5">
        <H2>{prompt}</H2>
        <Hand label={prompt} rows={3} value={m.reflection} placeholder="in your own words" onChange={s => set({ reflection: s })} />
      </section>

      <div className="mt-9 flex gap-4">
        <Secondary className="flex-1" onClick={onCancel}>Later</Secondary>
        <Primary className="flex-[1.6]" onClick={() => { set({ done: true }); onDone() }}>Draw my portrait</Primary>
      </div>
    </Page>
  )
}
