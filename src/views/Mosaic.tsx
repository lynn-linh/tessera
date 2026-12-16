import type { ReactNode } from 'react'
import { useState } from 'react'
import type { Chapter, Journal } from '../store'
import { addDays, birthYear, isoWeek, todayISO, uid, weekTile } from '../store'
import type { Kind } from '../data/items'
import { AREA, CHAPTER_EXPOSURES, KIND_LABEL, WATER, WORK_KIND, YES_NO, label } from '../data/items'
import { Choices, H2, Hand, Icon, Kicker, Page, Primary, Secondary, Tile, Title } from '../components/ui'

function hash(s: string) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) }

function chapterKinds(c: { area?: string; water?: string; work?: string; note?: string; trip?: string; exposures?: string[] }): Kind[] {
  const k: Kind[] = ['place']
  if (c.water) k.push('water')
  if (c.work) k.push('work')
  if (c.exposures?.some(e => !['none', 'unsure', 'pns'].includes(e))) k.push('work')
  if (c.note || c.trip) k.push('words')
  k.push('habits')
  return [...new Set(k)]
}
function chapterTiles(id: string, years: number, kinds: Kind[]) {
  const h = hash(id)
  return Array.from({ length: Math.max(1, Math.min(years, 30)) }, (_, i) => kinds[(h + i) % kinds.length])
}

function areaShort(v?: string) {
  const l = label(AREA, v)
  return l && v !== 'pns' && v !== 'unsure' ? l.replace(/^A /, 'a ').replace(/^./, c => c.toUpperCase()) : undefined
}
function waterShort(v?: string) {
  if (!v || v === 'pns' || v === 'unsure') return
  return v === 'municipal' ? 'city water' : v === 'private_well' ? 'a private well' : label(WATER, v)?.toLowerCase()
}

export function Mosaic({ j, update, onRevise, onErase }: { j: Journal; update: (fn: (j: Journal) => Journal) => void; onRevise: () => void; onErase: () => void }) {
  const [editing, setEditing] = useState<Chapter | 'new' | null>(null)
  const today = todayISO()
  const year = Number(today.slice(0, 4))

  // the year, one tile per week
  const firstMonday = isoWeek(`${year}-01-04`).monday
  const weeks: string[] = []
  // one tile per week that starts in this year (52, or 53 in a long year trimmed to its Mondays)
  for (let m = firstMonday < `${year}-01-01` ? addDays(firstMonday, 7) : firstMonday; m.startsWith(String(year)); m = addDays(m, 7)) weeks.push(m)
  const thisMonday = isoWeek(today).monday
  const tiles = weeks.map(m => ({ m, t: m <= thisMonday ? weekTile(j, m) : null }))
  const laid = tiles.filter(x => x.t).length

  if (editing) return <ChapterForm j={j} initial={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)}
    onSave={c => update(x => ({ ...x, chapters: [...x.chapters.filter(y => y.id !== c.id), c].sort((a, b) => a.from - b.from) }))}
    onDelete={id => update(x => ({ ...x, chapters: x.chapters.filter(y => y.id !== id) }))} />

  const by = birthYear(j)
  const chapters = [...j.chapters].sort((a, b) => a.from - b.from)
  const ch0End = chapters[0]?.from
  const o = j.origins
  const ch0Bits = [areaShort(o.A1 as string), typeof o.A1_words === 'string' && o.A1_words ? o.A1_words.split(/[,.]/)[0] : undefined, waterShort(o.C1 as string)].filter(Boolean)

  const download = () => {
    const blob = new Blob([JSON.stringify(j, null, 2)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `tessera-journal-${today}.json`; a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <Page>
      <Kicker>Your mosaic</Kicker>
      <Title className="mt-1">A life, tile by tile</Title>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        {(Object.keys(KIND_LABEL) as Kind[]).map(k => <span key={k} className="inline-flex items-center gap-2 text-[15px] text-ink-soft"><Tile kind={k} size={16} />{KIND_LABEL[k]}</span>)}
      </div>

      <div className="mt-8 flex items-baseline justify-between">
        <H2>{year}, week by week</H2>
        <span className="text-[15px] text-ink-soft">{laid} of {weeks.length} laid</span>
      </div>
      <div className="mt-3 grid gap-[6px] rounded-md bg-[#EDE3D2] p-3" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
        {tiles.map(({ m, t }) => (
          <span key={m} title={`Week of ${m}`} className={`aspect-square rounded-[4px] ${m === thisMonday ? 'outline-2 outline-offset-1 outline-kicker/70' : ''} ${!t ? 'border border-rule bg-sheet' : ''}`}
            style={t ? { background: `var(--color-t-${t.kind})`, opacity: 0.45 + 0.55 * t.strength } : undefined} />
        ))}
      </div>

      <div className="mt-10 flex items-baseline justify-between">
        <H2 className="text-[1.6rem]">Chapters</H2>
        <span className="text-[15px] text-ink-soft">one tile a year</span>
      </div>
      <ol className="relative mt-4">
        <span className="absolute top-3 bottom-3 left-[9px] w-[3px] bg-[#D8C7A4]" aria-hidden />
        <ChapterRow title="Chapter 0 · Growing up" years={by ? `${by}s–${ch0End ?? ''}` : ch0End ? `–${ch0End}` : ''}
          sub={ch0Bits.join(' · ') || 'Where you began'} tiles={chapterTiles('ch0', by && ch0End ? ch0End - by - 5 : 18, chapterKinds({ water: o.C1 as string, note: o.A1_words as string }))}
          onClick={onRevise} />
        {chapters.map(c => {
          const bits = [areaShort(c.area), c.note, waterShort(c.water), c.trip].filter(Boolean)
          return <ChapterRow key={c.id} title={c.title} years={`${c.from}–${c.to ?? ''}`} sub={bits.join(' · ')}
            tiles={chapterTiles(c.id, (c.to ?? year) - c.from || 1, chapterKinds(c))} onClick={() => setEditing(c)} />
        })}
      </ol>

      <button type="button" onClick={() => setEditing('new')} className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border-[1.5px] border-dashed border-edge py-4 text-[17px] font-semibold hover:bg-sheet">
        <Icon name="plus" className="size-5" /> Start a new chapter
      </button>
      <p className="mt-2 text-center text-[14px] text-ink-soft">Moved home, a new water source, new work, a trip somewhere new.</p>

      <div className="mt-12 space-y-2 border-t border-rule pt-5 text-[15px]">
        <p className="text-ink-soft">This journal is kept only in this browser. Nothing is sent anywhere.</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <button type="button" onClick={download} className="text-kicker underline underline-offset-2">Download your journal (JSON)</button>
          <button type="button" onClick={() => { if (confirm('Erase this journal from this device? This can’t be undone.')) onErase() }} className="text-ink-soft underline underline-offset-2">Erase this journal</button>
        </div>
      </div>
    </Page>
  )
}

function ChapterRow({ title, years, sub, tiles, onClick }: { title: string; years: string; sub: string; tiles: Kind[]; onClick: () => void }) {
  return (
    <li className="relative pb-7 pl-10">
      <span className="absolute top-1.5 left-0 size-[21px] rounded-full border-[3px] border-kicker bg-paper" aria-hidden />
      <button type="button" onClick={onClick} className="w-full text-left">
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-serif text-[1.35rem] font-semibold">{title}</span>
          <span className="shrink-0 text-[15px] text-ink-soft">{years}</span>
        </span>
        {sub && <span className="mt-0.5 block text-[16px] text-ink-soft">{sub}</span>}
        <span className="mt-2.5 flex flex-wrap gap-[6px]">{tiles.map((k, i) => <Tile key={i} kind={k} size={18} />)}</span>
      </button>
    </li>
  )
}

function ChapterForm({ j, initial, onSave, onDelete, onClose }: {
  j: Journal; initial?: Chapter; onSave: (c: Chapter) => void; onDelete: (id: string) => void; onClose: () => void
}) {
  const year = Number(todayISO().slice(0, 4))
  const [c, setC] = useState<Chapter>(initial ?? { id: uid(), title: '', from: year })
  const set = (p: Partial<Chapter>) => setC(x => ({ ...x, ...p }))
  const by = birthYear(j) ?? 1930
  const years = Array.from({ length: year - by + 1 }, (_, i) => year - i)
  const sel = 'mt-2 w-full rounded-md border border-edge bg-sheet px-3 py-3 text-[16px]'

  return (
    <Page>
      <div className="flex items-center justify-between">
        <Kicker>As life changes</Kicker>
        <button type="button" onClick={onClose} aria-label="Close" className="p-1 text-ink-soft hover:text-ink"><Icon name="close" /></button>
      </div>
      <Title className="mt-1">{initial ? 'Revise a chapter' : 'A new chapter'}</Title>
      <p className="mt-2 text-[15px] text-ink-soft">Every part is optional. Fill in what changed.</p>

      <section className="mt-6">
        <H2>What would you call it?</H2>
        <Hand label="Chapter name" value={c.title} placeholder="College town, The move north…" onChange={s => set({ title: s })} />
      </section>
      <section className="mt-6 grid grid-cols-2 gap-4">
        <label className="text-[15px] font-medium">From
          <select className={sel} value={c.from} onChange={e => set({ from: Number(e.target.value) })}>{years.map(y => <option key={y}>{y}</option>)}</select>
        </label>
        <label className="text-[15px] font-medium">Until
          <select className={sel} value={c.to ?? ''} onChange={e => set({ to: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">Still going</option>{years.filter(y => y >= c.from).map(y => <option key={y}>{y}</option>)}
          </select>
        </label>
      </section>

      <Block title="Where did you live?" code="A2"><Choices options={AREA} value={c.area} onChange={v => set({ area: (v as string) || undefined })} /></Block>
      <Block title="Where did your drinking water mostly come from?" code="C2"><Choices options={WATER} value={c.water} onChange={v => set({ water: (v as string) || undefined })} /></Block>
      <Block title="What kind of work did you do?" code="B4"><Choices options={WORK_KIND} value={c.work} onChange={v => set({ work: (v as string) || undefined })} /></Block>
      <Block title="At work, did you use any of these?" code="B1–B3" help="Pick any that fit.">
        <Choices multi options={CHAPTER_EXPOSURES} value={c.exposures} onChange={v => set({ exposures: v as string[] })} />
      </Block>
      <Block title="Were you ever told your home’s water was unsafe to drink, such as a boil notice or contamination warning?" code="C3">
        <Choices options={YES_NO} value={c.warning} onChange={v => set({ warning: (v as string) || undefined })} />
      </Block>
      <Block title="A trip somewhere new?"><Hand label="A trip somewhere new" value={c.trip} placeholder="where, and for how long" onChange={s => set({ trip: s })} /></Block>
      <Block title="Anything else, in your own words"><Hand label="Chapter note" rows={2} value={c.note} placeholder="a line about this chapter" onChange={s => set({ note: s })} /></Block>

      <div className="mt-8 flex gap-4">
        <Secondary className="flex-1" onClick={onClose}>Cancel</Secondary>
        <Primary className="flex-[1.6]" onClick={() => { onSave({ ...c, title: c.title.trim() || `Chapter from ${c.from}` }); onClose() }}>Save chapter</Primary>
      </div>
      {initial && <button type="button" onClick={() => { if (confirm('Remove this chapter?')) { onDelete(c.id); onClose() } }} className="mt-5 text-[15px] text-ink-soft underline underline-offset-2">Remove this chapter</button>}
    </Page>
  )
}

function Block({ title, code, help, children }: { title: string; code?: string; help?: string; children: ReactNode }) {
  return (
    <section className="mt-7 border-t border-rule pt-5">
      <H2>{title}</H2>
      {help && <p className="mt-1 text-[15px] text-ink-soft">{help}</p>}
      <div className="mt-3">{children}</div>
      {code && <span className="sr-only">Mosaic item {code}</span>}
    </section>
  )
}
