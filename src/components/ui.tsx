import type { ReactNode } from 'react'

/** The journal scrolls inside its page, not the window. */
export function toTop() { document.getElementById('sheet')?.scrollTo(0, 0) }
import type { Kind, Opt } from '../data/items'
import { KIND_COLOR } from '../data/items'

export function Kicker({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-[13px] font-semibold uppercase tracking-[0.14em] text-kicker ${className}`}>{children}</p>
}

export function Title({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h1 className={`font-serif text-[clamp(1.95rem,8.6vw,2.4rem)] leading-[1.05] font-semibold tracking-[-0.01em] text-ink ${className}`}>{children}</h1>
}

export function H2({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-serif text-[1.35rem] leading-tight font-semibold text-ink ${className}`}>{children}</h2>
}

/** A selectable answer. Selected: deep green with a hard shadow. */
export function Chip({ on, onClick, children, full }: { on?: boolean; onClick: () => void; children: ReactNode; full?: boolean }) {
  return (
    <button type="button" aria-pressed={!!on} onClick={onClick}
      className={`min-h-12 rounded-md border px-4 py-2.5 text-left text-[15px] leading-snug ${full ? 'w-full' : ''} ${on
        ? 'border-ink bg-go font-medium text-white shadow-hard-sm'
        : 'border-edge bg-transparent text-ink hover:bg-sheet'}`}>
      {children}
    </button>
  )
}

export function Choices({ options, value, onChange, multi, grid }: {
  options: Opt[]; value: string | string[] | undefined; onChange: (v: string | string[]) => void; multi?: boolean; grid?: boolean
}) {
  const sel = multi ? (Array.isArray(value) ? value : []) : value
  const pick = (o: Opt) => {
    if (!multi) return onChange(sel === o.value ? '' : o.value)
    const cur = sel as string[]
    if (cur.includes(o.value)) return onChange(cur.filter(v => v !== o.value))
    if (o.exclusive) return onChange([o.value])
    const excl = options.filter(x => x.exclusive).map(x => x.value)
    onChange([...cur.filter(v => !excl.includes(v)), o.value])
  }
  return (
    <div className={grid ? 'grid grid-cols-2 gap-3' : 'flex flex-wrap gap-2.5'}>
      {options.map(o => (
        <Chip key={o.value} full={grid} on={multi ? (sel as string[]).includes(o.value) : sel === o.value} onClick={() => pick(o)}>{o.label}</Chip>
      ))}
    </div>
  )
}

export function Stepper({ value, onChange, max = 20, label }: { value?: number; onChange: (n: number) => void; max?: number; label: string }) {
  const v = value ?? 0
  const btn = 'grid size-12 place-items-center rounded-full border border-edge text-2xl leading-none text-ink hover:bg-sheet disabled:opacity-35'
  return (
    <div className="flex items-center gap-3">
      <button type="button" className={btn} aria-label={`Fewer: ${label}`} disabled={value !== undefined && v <= 0} onClick={() => onChange(Math.max(0, v - 1))}>−</button>
      <span className={`w-9 text-center font-serif text-3xl ${value === undefined ? 'text-edge' : 'text-ink'}`} aria-live="polite">{value ?? '–'}</span>
      <button type="button" className={btn} aria-label={`More: ${label}`} disabled={v >= max} onClick={() => onChange(Math.min(max, v + 1))}>+</button>
    </div>
  )
}

export function Primary({ children, onClick, disabled, className = '', type = 'button' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string; type?: 'button' | 'submit' }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`inline-flex min-h-13 items-center justify-center gap-2 rounded-lg border-2 border-ink bg-go px-5 py-3 text-[17px] font-semibold text-white shadow-hard active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:opacity-45 ${className}`}>
      {children}
    </button>
  )
}

export function Secondary({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick}
      className={`inline-flex min-h-13 items-center justify-center gap-2 rounded-lg border border-edge bg-sheet px-5 py-3 text-[17px] font-semibold text-ink hover:bg-white ${className}`}>
      {children}
    </button>
  )
}

/** Handwritten input on ruled lines. */
export function Hand({ value, onChange, placeholder, rows = 1, label }: { value?: string; onChange: (s: string) => void; placeholder?: string; rows?: number; label: string }) {
  const cls = 'w-full resize-none bg-transparent font-hand text-[1.7rem] text-pen placeholder:text-edge/70 focus:outline-none ruled'
  return rows > 1
    ? <textarea aria-label={label} rows={rows} value={value ?? ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} className={cls} />
    : <input aria-label={label} value={value ?? ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} className={`${cls} border-b border-rule`} />
}

export function Tile({ kind, size = 14, faint, empty, ring, title }: { kind?: Kind; size?: number; faint?: number; empty?: boolean; ring?: boolean; title?: string }) {
  return (
    <span title={title} className={`inline-block shrink-0 rounded-[3px] ${empty ? 'border border-rule bg-sheet' : ''} ${ring ? 'outline-2 outline-offset-1 outline-kicker' : ''}`}
      style={{ width: size, height: size, background: empty ? undefined : kind ? KIND_COLOR[kind] : undefined, opacity: faint }} />
  )
}

export function Dots({ n }: { n: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      {[1, 2, 3].map(i => <span key={i} className={`size-2.5 rounded-full border border-go ${i <= n ? 'bg-go' : ''}`} />)}
    </span>
  )
}

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
export function Icon({ name, className = 'size-6' }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    today: <><path d="M14.5 4.5l5 5L9 20H4v-5z" {...P} /><path d="M12.5 6.5l5 5" {...P} /></>,
    week: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" {...P} /><path d="M3.5 10h17M8 3v4M16 3v4" {...P} /></>,
    mosaic: <><rect x="4" y="4" width="7" height="7" rx="1.2" {...P} /><rect x="13" y="4" width="7" height="7" rx="1.2" {...P} /><rect x="4" y="13" width="7" height="7" rx="1.2" {...P} /><rect x="13" y="13" width="7" height="7" rx="1.2" {...P} /></>,
    portraits: <><rect x="4" y="3.5" width="16" height="17" rx="2" {...P} /><circle cx="12" cy="10" r="3" {...P} /><path d="M7.5 18c1-2.5 2.6-3.5 4.5-3.5s3.5 1 4.5 3.5" {...P} /></>,
    reading: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" {...P} /><path d="M12 6.5v13" {...P} /></>,
    cup: <><path d="M5 9h10v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" {...P} /><path d="M15 10.5h1.5a2 2 0 0 1 0 4H15" {...P} /><path d="M8 4.5c0 1 1 1.3 1 2.3M11.5 4.5c0 1 1 1.3 1 2.3" {...P} /></>,
    leaf: <><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" {...P} /><path d="M5 19l7-7" {...P} /></>,
    search: <><circle cx="11" cy="11" r="6" {...P} /><path d="M20 20l-4.5-4.5" {...P} /></>,
    plus: <path d="M12 5v14M5 12h14" {...P} />,
    left: <path d="M15 5l-7 7 7 7" {...P} />,
    right: <path d="M9 5l7 7-7 7" {...P} />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" {...P} />,
    close: <path d="M6 6l12 12M18 6L6 18" {...P} />,
  }
  return <svg viewBox="0 0 24 24" className={className} aria-hidden>{paths[name]}</svg>
}

export const TABS = [
  { id: 'today', label: 'Today' }, { id: 'week', label: 'Week' }, { id: 'mosaic', label: 'Mosaic' },
  { id: 'portraits', label: 'Portraits' }, { id: 'reading', label: 'Reading' },
] as const
export type TabId = typeof TABS[number]['id']

export function TabBar({ tab, onTab }: { tab: TabId; onTab: (t: TabId) => void }) {
  return (
    <nav className="z-10 grid shrink-0 grid-cols-5 border-t-2 border-cover-deep bg-bark pb-[env(safe-area-inset-bottom)]" aria-label="Journal sections">
      {TABS.map(t => (
        <button key={t.id} type="button" onClick={() => onTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
          className={`flex flex-col items-center gap-1 border-t-[3px] pt-3 pb-3 text-[13px] ${tab === t.id ? 'border-kicker bg-bark-deep font-semibold text-white' : 'border-transparent text-cream/85 hover:text-white'}`}>
          <Icon name={t.id} className="size-6" />
          {t.label}
        </button>
      ))}
    </nav>
  )
}

/** The journal page: paper with a red margin rule on the left. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex-1">
      <div className="pointer-events-none absolute inset-y-0 left-6 w-px bg-margin sm:left-10" aria-hidden />
      <div className="relative px-6 pt-8 pb-14 pl-11 sm:px-12 sm:pt-11 sm:pl-18">{children}</div>
    </div>
  )
}
